import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROGRESS_KEY,
  activeRecord,
  createEmptyProgress,
  createProgressStore,
  deleteRecord,
  getRecord,
  parseProgress,
  setRecord,
  summarizeChapter,
} from '../src/core/progress.js';

function fakeStorage() {
  const data = new Map();
  return {
    data,
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    },
    removeItem(key) {
      data.delete(key);
    },
  };
}

function record(id, overrides = {}) {
  return {
    id,
    revision: 'rev-1',
    seed: 'seed-1',
    status: 'correct',
    selected: ['B'],
    answer: null,
    ...overrides,
  };
}

const questions = [
  { id: 'q1', revision: 'rev-1' },
  { id: 'q2', revision: 'rev-1' },
  { id: 'q3', revision: 'rev-1' },
];

test('进度可以写入、读取并统计有效作答', () => {
  const progress = createEmptyProgress();
  setRecord(progress, 'chapter-1', record('q1'));
  setRecord(progress, 'chapter-1', record('q2', { status: 'incorrect', selected: ['A'] }));
  setRecord(progress, 'chapter-1', record('q3', { status: 'ungraded', selected: [], answer: '简答' }));
  assert.deepEqual(summarizeChapter(progress, 'chapter-1', questions), { total: 3, answered: 3, correct: 1 });
  assert.equal(getRecord(progress, 'chapter-1', 'q2').status, 'incorrect');

  const storage = fakeStorage();
  const store = createProgressStore(storage);
  assert.equal(store.save(progress), true);
  assert.ok(storage.data.has(PROGRESS_KEY));
  assert.deepEqual(store.load(), progress);
});

test('同一道题再次保存会覆盖旧记录，删除最后一题会移除章节', () => {
  const progress = createEmptyProgress();
  setRecord(progress, 'chapter-1', record('q1'));
  setRecord(progress, 'chapter-1', record('q1', { status: 'incorrect', selected: ['A'] }));
  assert.equal(getRecord(progress, 'chapter-1', 'q1').status, 'incorrect');
  assert.equal(deleteRecord(progress, 'chapter-1', 'q1'), true);
  assert.equal(deleteRecord(progress, 'chapter-1', 'q1'), false);
  assert.equal(progress.chapters['chapter-1'], undefined);
});

test('修订号失效的旧记录不计入进度，也不会作为当前作答恢复', () => {
  const progress = createEmptyProgress();
  setRecord(progress, 'chapter-1', record('q1', { revision: 'old-rev' }));
  setRecord(progress, 'chapter-1', record('q2', { revision: 'old-rev' }));
  assert.equal(activeRecord(progress, 'chapter-1', questions[0]), null);
  assert.deepEqual(summarizeChapter(progress, 'chapter-1', questions), { total: 3, answered: 0, correct: 0 });
});

test('损坏的存储、未知版本和非法记录会被安全忽略', () => {
  assert.deepEqual(parseProgress('{not-json'), createEmptyProgress());
  assert.deepEqual(parseProgress(JSON.stringify({ version: 99, chapters: {} })), createEmptyProgress());
  assert.deepEqual(parseProgress('null'), createEmptyProgress());
  const raw = JSON.stringify({
    version: 1,
    chapters: {
      '__proto__': { questions: [record('polluted')] },
      'chapter-1': {
        questions: [
          record('q1', { status: 'hacked' }),
          record('q2'),
          record('q2', { status: 'incorrect' }),
          { ...record('q3'), selected: 'not-array' },
        ],
      },
      'chapter-2': { questions: 'not-array' },
    },
  });
  const parsed = parseProgress(raw);
  assert.deepEqual(Object.keys(parsed.chapters), ['chapter-1']);
  assert.equal(parsed.chapters['chapter-1'].questions.length, 1);
  assert.equal(parsed.chapters['chapter-1'].questions[0].id, 'q2');
  assert.equal({}.polluted, undefined);
});

test('本地存储不可用时不会抛出异常，而是返回失败或空进度', () => {
  const throwingStorage = {
    getItem() {
      throw new Error('denied');
    },
    setItem() {
      throw new Error('denied');
    },
    removeItem() {
      throw new Error('denied');
    },
  };
  const store = createProgressStore(throwingStorage);
  assert.deepEqual(store.load(), createEmptyProgress());
  assert.equal(store.save(createEmptyProgress()), false);
  assert.equal(store.clear(), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRng } from '../src/core/random.js';
import {
  EXAM_RULES,
  RANDOM_RULES,
  buildRandomHash,
  classifyItem,
  drawExam,
  drawRandom,
  getModulePools,
  normalizeRandomRequest,
  sampleBySlots,
  summarizeSelection,
} from '../src/core/modes.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bank = JSON.parse(await readFile(path.join(root, 'dist', 'data', 'bank.json'), 'utf8'));
const questionById = new Map(bank.questions.map((question) => [question.id, question]));
const itemIds = (items) => items.map((item) => item.id);

test('考试规则固定为 47 个槽位：40 个选择题 + 7 道大题，每题 2 分满分 80', () => {
  assert.deepEqual(EXAM_RULES, {
    totalSlots: 47,
    choiceSlots: 40,
    essayCount: 7,
    pointsPerChoice: 2,
    maxScore: 80,
  });
  assert.deepEqual(RANDOM_RULES, { defaultSlots: 5, maxSlots: 50 });
});

test('模块池按题型完整覆盖当前题库，并与题库统计一致', () => {
  const pools = getModulePools(bank);
  assert.equal(pools.choice.length + pools.essay.length, bank.items.length);
  const choiceSlots = bank.stats.byType.single + bank.stats.byType.multiple + bank.stats.byType.true_false;
  assert.equal(pools.choice.reduce((sum, item) => sum + item.slots, 0), choiceSlots);
  assert.equal(pools.essay.length, bank.stats.byType.essay);
  assert.ok(choiceSlots >= 123, '选择题槽位不应少于原书迁移时的 123');
  assert.ok(pools.essay.length >= 37, '简答大题不应少于原书迁移时的 37');
  for (const item of pools.choice) {
    assert.equal(classifyItem(item, questionById), 'choice');
  }
  for (const item of pools.essay) {
    assert.equal(classifyItem(item, questionById), 'essay');
  }
  const summary = summarizeSelection([...pools.choice, ...pools.essay], questionById);
  assert.equal(summary.slots, bank.stats.slots);
  assert.equal(summary.materialGroups, bank.stats.materials);
  assert.ok(summary.slots >= 160);
  assert.ok(summary.materialGroups >= 5);
});

test('考试抽题恰好占 47 个槽位，前 40 个是选择题槽位、后 7 道是大题', () => {
  const drawn = drawExam(bank, 'exam-test-seed');
  assert.equal(drawn.items.reduce((sum, item) => sum + item.slots, 0), 47);
  assert.equal(drawn.summary.choiceSlots, 40);
  assert.equal(drawn.summary.essayCount, 7);
  assert.equal(drawn.summary.slots, 47);
  let cursor = 0;
  for (const item of drawn.choiceItems) {
    cursor += item.slots;
    for (const questionId of item.questionIds) {
      assert.notEqual(questionById.get(questionId).type, 'essay');
    }
  }
  assert.equal(cursor, 40);
  assert.equal(drawn.items.length, drawn.choiceItems.length + 7);
  assert.deepEqual(itemIds(drawn.items), [...itemIds(drawn.choiceItems), ...itemIds(drawn.essayItems)]);
  for (const item of drawn.essayItems) {
    assert.ok(item.questionIds.every((questionId) => questionById.get(questionId).type === 'essay'));
  }
  assert.equal(new Set(drawn.items.map((item) => item.id)).size, drawn.items.length);
  for (const itemId of itemIds(drawn.items)) {
    assert.ok(bank.items.some((item) => item.id === itemId));
  }
});

test('相同种子的试卷与随机掉落可复现，不同种子不同', () => {
  assert.deepEqual(itemIds(drawExam(bank, 'same').items), itemIds(drawExam(bank, 'same').items));
  assert.notDeepEqual(itemIds(drawExam(bank, 'a').items), itemIds(drawExam(bank, 'b').items));
  const first = drawRandom(bank, { seed: 'same-random' });
  const second = drawRandom(bank, { seed: 'same-random' });
  assert.deepEqual(itemIds(first.items), itemIds(second.items));
  assert.deepEqual(first.summary, second.summary);
  assert.notDeepEqual(itemIds(first.items), itemIds(drawRandom(bank, { seed: 'other-random' }).items));
});

test('随机掉落留空默认抽 5 个槽位，类型不限', () => {
  const defaultRequest = normalizeRandomRequest('', '');
  assert.deepEqual(defaultRequest, { unrestrictedTotal: 5, choiceSlots: null, essayCount: null });
  assert.deepEqual(normalizeRandomRequest(null, undefined), defaultRequest);
  for (const seed of ['default-a', 'default-b', 'default-c', 'default-d', 'default-e']) {
    const drawn = drawRandom(bank, { seed });
    assert.equal(drawn.summary.slots, 5);
    assert.equal(drawn.request.unrestrictedTotal, 5);
    assert.equal(drawn.request.choiceSlots, null);
    assert.equal(drawn.request.essayCount, null);
    assert.equal(drawn.items.reduce((sum, item) => sum + item.slots, 0), 5);
    for (const item of drawn.items) {
      assert.ok(bank.items.some((candidate) => candidate.id === item.id));
    }
  }
});

test('随机掉落可选填写选择题槽位和大题数量，未填的一项按 0 计', () => {
  assert.deepEqual(normalizeRandomRequest('6', ''), { unrestrictedTotal: null, choiceSlots: 6, essayCount: 0 });
  assert.deepEqual(normalizeRandomRequest('', '3'), { unrestrictedTotal: null, choiceSlots: 0, essayCount: 3 });
  assert.deepEqual(normalizeRandomRequest('5', '2'), { unrestrictedTotal: null, choiceSlots: 5, essayCount: 2 });
  const choiceOnly = drawRandom(bank, { seed: 'choice-only', choiceSlots: 6, essayCount: null });
  assert.equal(choiceOnly.summary.choiceSlots, 6);
  assert.equal(choiceOnly.summary.essayCount, 0);
  const essayOnly = drawRandom(bank, { seed: 'essay-only', choiceSlots: null, essayCount: 4 });
  assert.equal(essayOnly.summary.choiceSlots, 0);
  assert.equal(essayOnly.summary.essayCount, 4);
  assert.equal(essayOnly.items.length, 4);
  const both = drawRandom(bank, { seed: 'both', choiceSlots: 9, essayCount: 2 });
  assert.equal(both.summary.slots, 11);
  assert.equal(both.summary.choiceSlots, 9);
  assert.equal(both.summary.essayCount, 2);
  assert.equal(both.items[0].questionIds.some((id) => questionById.get(id).type === 'essay'), false);
  assert.ok(both.essayItems.every((item) => item.questionIds.every((id) => questionById.get(id).type === 'essay')));
});

test('材料题按整组抽取，槽位总数精确且不超过单次 50 槽上限', () => {
  for (const target of [1, 2, 3, 4, 5, 8, 12, 20, 39, 50]) {
    const drawn = drawRandom(bank, { seed: `slots-${target}`, choiceSlots: target, essayCount: 0 });
    assert.equal(drawn.summary.slots, target);
    assert.equal(drawn.summary.choiceSlots, target);
    assert.equal(drawn.summary.essayCount, 0);
    assert.equal(drawn.items.reduce((sum, item) => sum + item.slots, 0), target);
    for (const item of drawn.items) {
      assert.ok(item.questionIds.length === item.slots);
    }
  }
  const essayPoolSize = getModulePools(bank).essay.length;
  const allEssays = drawRandom(bank, { seed: 'all-essays', choiceSlots: null, essayCount: essayPoolSize });
  assert.equal(allEssays.summary.slots, essayPoolSize);
  assert.equal(allEssays.summary.essayCount, essayPoolSize);
  const impossible = sampleBySlots(
    [{ id: 'a', slots: 2 }, { id: 'b', slots: 3 }],
    4,
    createRng('nope'),
  );
  assert.equal(impossible, null);
});

test('随机掉落输入校验拒绝非法、全零与超上限请求', () => {
  assert.match(normalizeRandomRequest('0', '0').error, /至少抽取 1/);
  assert.match(normalizeRandomRequest('30', '21').error, /最多抽取 50/);
  assert.match(normalizeRandomRequest('51', '').error, /最多抽取 50/);
  assert.match(normalizeRandomRequest('-1', '').error, /非负整数|大于等于 0/);
  assert.match(normalizeRandomRequest('1.5', '').error, /整数/);
  assert.match(normalizeRandomRequest('abc', '').error, /整数/);
  assert.match(normalizeRandomRequest('', '1e3').error, /整数/);
  assert.throws(
    () => drawRandom(bank, { seed: 'too-many-choice', choiceSlots: 124, essayCount: 0 }),
    /单次最多抽取 50 题/,
  );
  const essayOnlyBank = { ...bank, items: bank.items.filter((item) => item.kind !== 'material' && !item.questionIds.some((id) => questionById.get(id).type !== 'essay')) };
  assert.throws(
    () => drawRandom(essayOnlyBank, { seed: 'no-choice-pool', choiceSlots: 3, essayCount: 0 }),
    /题库目前有 0 道选择题/,
  );
  const tooManyEssays = getModulePools(bank).essay.length + 1;
  assert.throws(
    () => drawRandom(bank, { seed: 'too-many-essay', choiceSlots: 0, essayCount: tooManyEssays }),
    /题库目前只有 \d+ 道大题/,
  );
  assert.throws(
    () => drawRandom(bank, { seed: 'over-cap', choiceSlots: 30, essayCount: 21 }),
    /单次最多抽取 50 题/,
  );
});

test('随机掉落地址只记录已填的请求字段', () => {
  assert.equal(buildRandomHash('seed1'), '#/random?seed=seed1');
  assert.equal(buildRandomHash('seed2', 6, null), '#/random?seed=seed2&choice=6');
  assert.equal(buildRandomHash('seed3', 0, 4), '#/random?seed=seed3&choice=0&essay=4');
  assert.equal(buildRandomHash('seed4', 9, 2), '#/random?seed=seed4&choice=9&essay=2');
});

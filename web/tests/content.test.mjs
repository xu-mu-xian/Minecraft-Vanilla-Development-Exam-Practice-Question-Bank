import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { instantiateQuestion } from '../src/core/engine.js';
import { generators } from '../.generated/generators.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bank = JSON.parse(await readFile(path.join(root, 'dist', 'data', 'bank.json'), 'utf8'));

test('构建产物包含章节、样例题与统计', () => {
  assert.equal(bank.schemaVersion, 1);
  assert.equal(bank.course.chapters.length, 3);
  assert.equal(bank.questions.length, 5);
  assert.equal(bank.stats.questions, 5);
  assert.deepEqual(bank.stats.byType, { single: 2, multiple: 1, true_false: 1, essay: 1 });
  assert.deepEqual(bank.questions.map((question) => question.id), [
    'sample-pack-mcmeta',
    'sample-pack-meta-required',
    'sample-pack-layout',
    'sample-pack-meta-info',
    'sample-loop-waits',
  ]);
});

test('样例题库覆盖静态、随机选项、数据生成和不计分简答', () => {
  const byId = new Map(bank.questions.map((question) => [question.id, question]));
  assert.equal(byId.get('sample-pack-mcmeta').shuffleOptions, true);
  assert.equal(byId.get('sample-pack-meta-required').shuffleOptions, false);
  assert.equal(byId.get('sample-pack-layout').type, 'multiple');
  assert.equal(byId.get('sample-pack-meta-info').type, 'essay');
  assert.equal(byId.get('sample-loop-waits').generator, 'loop-wait');
  assert.equal(byId.get('sample-loop-waits').options, undefined);
  for (const question of bank.questions) {
    assert.match(question.revision, /^[0-9a-f]{8}$/);
    assert.ok(question.analysis.length > 0);
    assert.equal(instantiateQuestion(question, { generators, seed: 'content-check' }).id, question.id);
  }
});

test('静态题的选项顺序只由 shuffleOptions 决定', () => {
  const byId = new Map(bank.questions.map((question) => [question.id, question]));
  const fixed = byId.get('sample-pack-meta-required');
  const first = instantiateQuestion(fixed, { generators, seed: 'one' }).options.map((option) => option.text);
  const second = instantiateQuestion(fixed, { generators, seed: 'two' }).options.map((option) => option.text);
  assert.deepEqual(first, second);

  const shuffled = byId.get('sample-pack-mcmeta');
  const orders = new Set();
  for (let index = 0; index < 30; index += 1) {
    orders.add(instantiateQuestion(shuffled, { generators, seed: `order-${index}` }).options.map((option) => option.text).join('|'));
  }
  assert.ok(orders.size > 1);
});

test('loop-wait 的题干、正确选项和解析随数据一起变化', () => {
  const question = bank.questions.find((item) => item.id === 'sample-loop-waits');
  const prompts = new Set();
  for (let index = 0; index < 40; index += 1) {
    const instance = instantiateQuestion(question, { generators, seed: `loop-${index}` });
    prompts.add(instance.prompt);
    const match = instance.prompt.match(/等待 (\d+) 游戏刻.*?到第 (\d+) 次输出结束/s);
    assert.ok(match, '题干应该包含可识别的数据');
    const interval = Number(match[1]);
    const runs = Number(match[2]);
    const answer = interval * (runs - 1);
    const correct = instance.options.filter((option) => option.correct);
    assert.equal(correct.length, 1);
    assert.equal(correct[0].text, String(answer));
    assert.equal(answer % 5, 0);
    assert.ok(instance.prompt.includes(String(interval)));
    assert.ok(instance.prompt.includes(String(runs)));
    assert.ok(instance.analysis.includes(String(answer)));
    assert.equal(new Set(instance.options.map((option) => option.text)).size, instance.options.length);
  }
  assert.ok(prompts.size > 1, '不同种子应该产生不同的题干数据');
});

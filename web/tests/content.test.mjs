import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { instantiateQuestion } from '../src/core/engine.js';
import { generators } from '../.generated/generators.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bank = JSON.parse(await readFile(path.join(root, 'dist', 'data', 'bank.json'), 'utf8'));
const intro = bank.questions.filter((question) => question.chapter === 'introduction');
const byId = new Map(intro.map((question) => [question.id, question]));
const single = intro.filter((question) => question.type === 'single');
const essay = intro.filter((question) => question.type === 'essay');

// 这些题目的选项顺序参与题意，或在解析中被按 A/B/C/D 引用，因此关闭选项随机。
const FIXED_ORDER_IDS = [
  'intro-001', 'intro-016', 'intro-023', 'intro-030', 'intro-039', 'intro-041', 'intro-045',
  'intro-046', 'intro-047', 'intro-053', 'intro-054', 'intro-055', 'intro-060',
];

test('按原书划分出 19 个章节，绪论已迁移 74 题', () => {
  assert.equal(bank.schemaVersion, 1);
  assert.deepEqual(bank.stats, {
    chapters: 19,
    questions: 74,
    byType: { single: 61, multiple: 0, true_false: 0, essay: 13 },
  });
  assert.deepEqual(bank.course.chapters.map((chapter) => chapter.id), [
    'introduction', 'coordinates', 'uuid-and-selectors', 'nbt-format',
    'text-components-and-chat-types', 'world-save-format', 'scoreboard', 'execute',
    'textures', 'models', 'fonts', 'sounds', 'functions', 'predicates', 'advancements',
    'recipes', 'enchantments', 'misc-content-formats', 'world-generation',
  ]);
  assert.equal(bank.course.chapters[0].title, '绪论');
  assert.equal(intro.length, 74);
  assert.deepEqual(intro.map((question) => question.id), Array.from({ length: 74 }, (_, index) => `intro-${String(index + 1).padStart(3, '0')}`));
  assert.ok(bank.questions.every((question) => question.chapter === 'introduction'));
  assert.deepEqual(Object.keys(bank.stats.byType), ['single', 'multiple', 'true_false', 'essay']);
  assert.deepEqual({ single: single.length, essay: essay.length, other: intro.length - single.length - essay.length }, { single: 61, essay: 13, other: 0 });
});

test('绪论题目均未启用数据随机，题干、解析与原书录入内容保持固定', () => {
  for (const question of intro) {
    assert.equal(question.generator, null, `${question.id} 不应绑定数据生成器`);
    assert.match(question.revision, /^[0-9a-f]{8}$/);
    assert.ok(question.prompt.trim().length > 0, `${question.id} 的题干不应为空`);
    assert.ok(question.analysis.trim().length > 0, `${question.id} 的解析不应为空`);
    assert.ok(question.source.endsWith(`${question.id}.md`));

    const first = instantiateQuestion(question, { generators, seed: 'content-a' });
    const second = instantiateQuestion(question, { generators, seed: 'content-b' });
    assert.equal(first.prompt, question.prompt);
    assert.equal(second.prompt, first.prompt);
    assert.equal(second.analysis, first.analysis);
    assert.equal(second.reference, first.reference);
  }
  for (const question of single) {
    assert.equal(question.options.length, 4, `${question.id} 应为四个选项`);
    assert.equal(question.options.filter((option) => option.correct).length, 1, `${question.id} 应恰有一个正确选项`);
    assert.equal(new Set(question.options.map((option) => option.text)).size, 4, `${question.id} 的选项内容不应重复`);
    assert.equal(question.reference, undefined);
  }
  for (const question of essay) {
    assert.equal(question.options, undefined);
    assert.equal(question.shuffleOptions, false);
    assert.ok(question.reference.trim().length > 0, `${question.id} 应有参考答案`);
    assert.match(question.analysis, /不计分/);
  }
});

test('只有顺序有语义的题目固定选项，其余静态单选题随种子重排', () => {
  for (const question of single) {
    const expected = !FIXED_ORDER_IDS.includes(question.id);
    assert.equal(question.shuffleOptions, expected, `${question.id} 的选项随机设置不符合预期`);
  }
  assert.equal(single.filter((question) => question.shuffleOptions).length, 48);

  const fixed = byId.get('intro-001');
  const fixedExpected = fixed.options.map((option) => option.text);
  for (const seed of ['order-a', 'order-b', 'order-c']) {
    const instance = instantiateQuestion(fixed, { generators, seed });
    assert.deepEqual(instance.options.map((option) => option.text), fixedExpected);
  }

  for (const id of ['intro-002', 'intro-019', 'intro-042', 'intro-061']) {
    const question = byId.get(id);
    const expectedOrder = instantiateQuestion(question, { generators, seed: 'order-a' }).options.map((option) => option.text);
    const correct = question.options.find((option) => option.correct).text;
    const orders = new Set();
    for (let index = 0; index < 40; index += 1) {
      const instance = instantiateQuestion(question, { generators, seed: `order-${index}` });
      const texts = instance.options.map((option) => option.text);
      assert.deepEqual([...texts].sort(), [...expectedOrder].sort(), `${id} 换种子不应改写选项内容`);
      const matched = instance.options.filter((option) => option.correct);
      assert.equal(matched.length, 1);
      assert.equal(matched[0].text, correct, `${id} 换顺序后正确项仍应指向同一内容`);
      orders.add(texts.join('|'));
    }
    assert.ok(orders.size > 1, `${id} 应确实发生选项重排`);
  }
});

test('迁移内容保留题干、选项、解析与参考答案的关键部分', () => {
  assert.equal(byId.get('intro-001').options[2].text, '`stone:minecraft`');
  assert.equal(byId.get('intro-001').options[2].correct, true);

  const q30 = byId.get('intro-030');
  assert.deepEqual(q30.options.map((option) => option.text), ['$[5,-1]$', '$[7,2]$', '$[10,9]$', '$[4,6]$']);
  assert.equal(q30.options[1].correct, true);
  assert.ok(q30.analysis.includes('$$\nd_\\infty(P,A)='), '相邻的展示公式应分成独立公式块');
  assert.equal(q30.analysis.includes('=6$$d_\\infty(P,B)'), false, '相邻公式之间不应发生分隔符粘连');

  const q62 = byId.get('intro-062');
  assert.ok(q62.reference.includes('data\\minecraft\\advancement\\story\\obtain_armor.json'));
  const q65 = byId.get('intro-065');
  assert.ok(q65.reference.includes('279251') && q65.reference.includes('139625.5'));
  const q74 = byId.get('intro-074');
  assert.ok(q74.reference.includes('\\begin{cases}') && q74.reference.includes('\\min(\\max(|10 - x|,|-21 - z|)'));
});

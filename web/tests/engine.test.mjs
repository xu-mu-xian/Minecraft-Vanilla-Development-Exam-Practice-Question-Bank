import test from 'node:test';
import assert from 'node:assert/strict';
import { instantiateQuestion } from '../src/core/engine.js';
import { renderMarkdown } from '../src/markdown.js';

function inspectOptions(instance) {
  return instance.options.map((option) => `${option.label}:${option.text}:${option.correct ? '1' : '0'}`);
}

function makeGeneratedSingle() {
  return {
    id: 'generated-single',
    title: '生成题',
    type: 'single',
    prompt: '当参数为 {{n}} 时，结果是 {{answer}}。',
    analysis: '把 {{n}} 代入公式即可得到 {{answer}}。',
    shuffleOptions: true,
    generator: 'double',
  };
}

const doubleGenerator = (rng) => {
  const n = rng.int(2, 20);
  const answer = n * 2;
  return {
    vars: { n, answer },
    options: [
      { text: '{{answer}}', correct: true },
      { text: '{{n}}', correct: false },
      { text: '{{n}} + 4', correct: false },
      { text: '{{n}} − 2', correct: false },
    ],
  };
};

const generated = makeGeneratedSingle();

test('同一道题、同一个种子产生完全相同的实例', () => {
  const generators = { double: doubleGenerator };
  const first = instantiateQuestion(generated, { generators, seed: 'stable-seed' });
  const second = instantiateQuestion(generated, { generators, seed: 'stable-seed' });
  assert.deepEqual(first, second);
  assert.equal(first.options.length, 4);
  assert.deepEqual(first.options.map((option) => option.label), ['A', 'B', 'C', 'D']);
});

test('开启选项随机后，选项顺序和正确答案标签一起变化', () => {
  const generators = { double: doubleGenerator };
  const orders = new Set();
  const correctLabels = new Set();
  for (let index = 0; index < 40; index += 1) {
    const instance = instantiateQuestion(generated, { generators, seed: `seed-${index}` });
    orders.add(inspectOptions(instance).join('|'));
    const correct = instance.options.filter((option) => option.correct);
    assert.equal(correct.length, 1);
    const n = Number(instance.prompt.match(/参数为 (\d+)/)[1]);
    const answer = Number(instance.prompt.match(/结果是 (\d+)/)[1]);
    assert.equal(answer, n * 2);
    assert.equal(correct[0].text, String(answer));
    assert.ok(instance.analysis.includes('代入公式即可得到'));
    correctLabels.add(correct[0].label);
  }
  assert.ok(orders.size > 1, '多个种子应该能打乱选项顺序');
  assert.ok(correctLabels.size > 1, '正确答案的标签应该随选项顺序移动');
});

test('关闭选项随机后，选项顺序保持题库中的顺序', () => {
  const question = {
    id: 'fixed-order',
    type: 'single',
    prompt: '题干',
    analysis: '解析',
    shuffleOptions: false,
    options: [
      { text: '甲', correct: false },
      { text: '乙', correct: true },
      { text: '丙', correct: false },
    ],
  };
  const first = instantiateQuestion(question, { seed: 'a' });
  const second = instantiateQuestion(question, { seed: 'b' });
  assert.deepEqual(first.options.map((option) => [option.label, option.text, option.correct]), [
    ['A', '甲', false],
    ['B', '乙', true],
    ['C', '丙', false],
  ]);
  assert.deepEqual(first.options, second.options);
});

test('只给生成器种子相同的输入，数据变化时答案和选项同步变化', () => {
  const generators = { double: doubleGenerator };
  const answers = new Set();
  for (let index = 0; index < 20; index += 1) {
    const instance = instantiateQuestion(generated, { generators, seed: `data-${index}` });
    const n = Number(instance.prompt.match(/参数为 (\d+)/)[1]);
    answers.add(n);
    assert.equal(instance.prompt, `当参数为 ${n} 时，结果是 ${n * 2}。`);
    assert.equal(instance.analysis, `把 ${n} 代入公式即可得到 ${n * 2}。`);
    assert.equal(instance.options.find((option) => option.correct).text, String(n * 2));
  }
  assert.ok(answers.size > 1, '生成器应当随种子产生不同的数据');
});

test('多选题允许多个正确项，生成器值按原始 Markdown 传递并由渲染器安全处理', () => {
  const instance = instantiateQuestion({
    id: 'multi',
    type: 'multiple',
    prompt: '选择全部正确项',
    analysis: '解析',
    shuffleOptions: true,
    generator: 'multi-gen',
  }, {
    generators: {
      'multi-gen': () => ({
        vars: { value: '<script>alert(1)</script>' },
        options: [
          { text: '{{value}}', correct: true },
          { text: '安全文本', correct: true },
          { text: '错误项', correct: false },
        ],
      }),
    },
    seed: 'multi-seed',
  });
  assert.equal(instance.options.filter((option) => option.correct).length, 2);
  const rawOption = instance.options.find((option) => option.text === '<script>alert(1)</script>');
  assert.ok(rawOption, '实例化阶段应保留原始 Markdown 文本，由渲染层统一处理');
  const rendered = renderMarkdown(rawOption.text);
  assert.ok(rendered.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!rendered.includes('<script>'));
});

test('简答题可以没有选项，并返回参考答案', () => {
  const instance = instantiateQuestion({
    id: 'essay',
    type: 'essay',
    prompt: '写出你的理解',
    analysis: '解析文本',
    reference: '参考答案：{{term}}',
    generator: 'essay-gen',
  }, {
    generators: {
      'essay-gen': (rng) => ({
        vars: { term: rng.pick(['A', 'B']) },
        options: undefined,
      }),
    },
    seed: 'essay-seed',
  });
  assert.equal(instance.options.length, 0);
  assert.ok(['参考答案：A', '参考答案：B'].includes(instance.reference));
  assert.equal(instance.prompt, '写出你的理解');
  assert.throws(() => instantiateQuestion({
    id: 'essay-with-options',
    type: 'essay',
    prompt: 'x',
    analysis: 'y',
    reference: 'z',
    options: [{ text: 'a', correct: true }],
  }, { seed: 's' }), /简答题/);
});

test('无效的生成器、占位符和选项会给出明确错误', () => {
  const base = {
    id: 'bad',
    type: 'single',
    prompt: '题干 {{x}}',
    analysis: '解析',
    shuffleOptions: true,
    generator: 'missing',
  };
  assert.throws(() => instantiateQuestion(base, { seed: 's' }), /不存在的生成器/);
  assert.throws(() => instantiateQuestion({ ...base, generator: 'g' }, {
    generators: { g: () => ({ vars: {}, options: [{ text: 'a', correct: true }, { text: 'b', correct: false }] }) },
    seed: 's',
  }), /未定义的变量/);
  assert.throws(() => instantiateQuestion({ ...base, generator: 'g' }, {
    generators: {
      g: () => ({
        vars: { x: 1 },
        options: [{ text: '同', correct: true }, { text: '同', correct: false }],
      }),
    },
    seed: 's',
  }), /选项文本出现了重复/);
  assert.throws(() => instantiateQuestion({ ...base, generator: 'g' }, {
    generators: {
      g: () => ({
        vars: { x: 1 },
        options: [{ text: 'a', correct: false }, { text: 'b', correct: false }],
      }),
    },
    seed: 's',
  }), /恰好有 1 个正确选项/);
  assert.throws(() => instantiateQuestion({ ...base, generator: 'g' }, {
    generators: { g: () => ({ vars: { x: Number.POSITIVE_INFINITY } }) },
    seed: 's',
  }), /有限数字/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENGINE_VERSION,
  createRng,
  escapeHtml,
  hashString,
  interpolateHtml,
  interpolateMarkdown,
} from '../src/core/random.js';
import { renderMarkdown } from '../src/markdown.js';

test('相同种子产生完全相同的随机序列，不同种子通常不同', () => {
  const draw = (seed) => {
    const rng = createRng(seed);
    return [rng.next(), rng.int(1, 100), rng.pick(['a', 'b', 'c']), rng.shuffle([1, 2, 3, 4, 5])];
  };
  assert.deepEqual(draw('seed-one'), draw('seed-one'));
  assert.notDeepEqual(draw('seed-one'), draw('seed-two'));
  assert.equal(ENGINE_VERSION, '1');
});

test('整数随机覆盖闭区间，拒绝非法范围', () => {
  const rng = createRng('range');
  const seen = new Set();
  for (let index = 0; index < 2000; index += 1) {
    const value = rng.int(3, 7);
    assert.ok(Number.isInteger(value));
    assert.ok(value >= 3 && value <= 7);
    seen.add(value);
  }
  assert.deepEqual([...seen].sort(), [3, 4, 5, 6, 7]);
  assert.equal(rng.int(9, 9), 9);
  assert.throws(() => rng.int(5, 3), /min <= max/);
  assert.throws(() => rng.int(1.5, 3), /整数范围/);
  assert.throws(() => rng.int(0, 2 ** 32), /范围过大/);
});

test('pick 与 shuffle 不修改输入数组', () => {
  const rng = createRng('shuffle');
  const source = [1, 2, 3, 4, 5, 6];
  const shuffled = rng.shuffle(source);
  assert.deepEqual(source, [1, 2, 3, 4, 5, 6]);
  assert.notEqual(shuffled, source);
  assert.deepEqual([...shuffled].sort((a, b) => a - b), source);
  assert.ok(source.includes(rng.pick(source)));
  assert.throws(() => rng.pick([]), /非空数组/);
  assert.throws(() => rng.shuffle('not-array'), /数组/);
});

test('哈希稳定且随输入变化', () => {
  assert.equal(hashString('mcvd'), hashString('mcvd'));
  assert.match(hashString('mcvd'), /^[0-9a-f]{8}$/);
  assert.notEqual(hashString('mcvd-a'), hashString('mcvd-b'));
});

test('HTML 转义工具保留，Markdown 插值原样传递尖括号并拒绝未定义或空值', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(
    interpolateMarkdown('<p>{{ value }} / {{label}}</p>', { value: `<b>${0}</b>`, label: 'ok' }),
    '<p><b>0</b> / ok</p>',
  );
  assert.equal(interpolateMarkdown('{{ flag }}', { flag: false }), 'false');
  assert.throws(() => interpolateMarkdown('{{missing}}', {}), /未定义的变量/);
  assert.throws(() => interpolateMarkdown('{{empty}}', { empty: '' }), /必须是非空/);
  assert.throws(() => interpolateMarkdown('{{bad}}', { bad: Number.NaN }), /必须是非空/);
  assert.equal(interpolateMarkdown('{{not-a-key}}', {}), '{{not-a-key}}');
  assert.equal(interpolateHtml, interpolateMarkdown);
});

test('代码围栏中的尖括号只转义一次，正文中的 HTML 标签仍不执行', () => {
  const source = interpolateMarkdown('语法：\n\n```text\n{{syntax}}\n```\n', {
    syntax: 'pardon <targets> [<reason>]',
  });
  assert.ok(source.includes('pardon <targets> [<reason>]'));
  const html = renderMarkdown(source);
  assert.ok(html.includes('pardon &lt;targets&gt; [&lt;reason&gt;]'));
  assert.ok(!html.includes('&amp;lt;'));
  assert.ok(!html.includes('<targets>'));

  const renderedText = renderMarkdown(interpolateMarkdown('{{value}}', {
    value: '<script>alert(1)</script>',
  }));
  assert.ok(renderedText.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!renderedText.includes('<script>'));
});

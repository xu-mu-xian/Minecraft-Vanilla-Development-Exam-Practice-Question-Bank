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
const coordinates = bank.questions.filter((question) => question.chapter === 'coordinates');
const uuidSelector = bank.questions.filter((question) => question.chapter === 'uuid-and-selectors');
const nbtFormat = bank.questions.filter((question) => question.chapter === 'nbt-format');
const textComponents = bank.questions.filter((question) => question.chapter === 'text-components-and-chat-types');
const worldSaveFormat = bank.questions.filter((question) => question.chapter === 'world-save-format');
const scoreboard = bank.questions.filter((question) => question.chapter === 'scoreboard');
const executeChapter = bank.questions.filter((question) => question.chapter === 'execute');
const migrated = [...intro, ...coordinates, ...uuidSelector, ...nbtFormat, ...textComponents, ...worldSaveFormat, ...scoreboard, ...executeChapter];
const byId = new Map(migrated.map((question) => [question.id, question]));
const single = migrated.filter((question) => question.type === 'single');
const essay = migrated.filter((question) => question.type === 'essay');

// 这些题目的选项顺序参与题意，或在解析中被按 A/B/C/D 引用，因此关闭选项随机。
const FIXED_ORDER_IDS = [
  'intro-001', 'intro-016', 'intro-023', 'intro-030', 'intro-039', 'intro-041', 'intro-045',
  'intro-046', 'intro-047', 'intro-053', 'intro-054', 'intro-055', 'intro-060',
  'coord-006', 'coord-010', 'coord-015', 'coord-017', 'coord-026',
  'nbt-002', 'text-002', 'text-004',
  'world-001', 'world-002', 'world-006',
  'exec-001',
];

test('按原书划分出 19 个章节，已完成前八章共 132 题的迁移', () => {
  assert.equal(bank.schemaVersion, 1);
  assert.deepEqual(bank.stats, {
    chapters: 19,
    questions: 132,
    byType: { single: 105, multiple: 0, true_false: 0, essay: 27 },
  });
  assert.deepEqual(bank.course.chapters.map((chapter) => chapter.id), [
    'introduction', 'coordinates', 'uuid-and-selectors', 'nbt-format',
    'text-components-and-chat-types', 'world-save-format', 'scoreboard', 'execute',
    'textures', 'models', 'fonts', 'sounds', 'functions', 'predicates', 'advancements',
    'recipes', 'enchantments', 'misc-content-formats', 'world-generation',
  ]);
  assert.equal(bank.course.chapters[0].title, '绪论');
  assert.equal(bank.course.chapters[1].title, '坐标');
  assert.equal(bank.course.chapters[2].title, 'UUID与目标选择器');
  assert.equal(bank.course.chapters[3].title, 'NBT格式');
  assert.equal(bank.course.chapters[4].title, '文本组件与聊天类型');
  assert.equal(bank.course.chapters[5].title, '存档格式');
  assert.equal(bank.course.chapters[6].title, '记分板');
  assert.equal(bank.course.chapters[7].title, '命令/execute');
  assert.equal(intro.length, 74);
  assert.deepEqual(intro.map((question) => question.id), Array.from({ length: 74 }, (_, index) => `intro-${String(index + 1).padStart(3, '0')}`));
  assert.equal(coordinates.length, 31);
  assert.deepEqual(coordinates.map((question) => question.id), Array.from({ length: 31 }, (_, index) => `coord-${String(index + 1).padStart(3, '0')}`));
  assert.deepEqual(uuidSelector.map((question) => question.id), ['uuid-001']);
  assert.deepEqual(nbtFormat.map((question) => question.id), ['nbt-001', 'nbt-002']);
  assert.deepEqual(textComponents.map((question) => question.id), ['text-001', 'text-002', 'text-003', 'text-004', 'text-005']);
  assert.deepEqual(worldSaveFormat.map((question) => question.id), Array.from({ length: 11 }, (_, index) => `world-${String(index + 1).padStart(3, '0')}`));
  assert.deepEqual(scoreboard.map((question) => question.id), ['score-001', 'score-002']);
  assert.deepEqual(executeChapter.map((question) => question.id), ['exec-001', 'exec-002', 'exec-003', 'exec-004', 'exec-005', 'exec-006']);
  assert.ok(bank.questions.every((question) => ['introduction', 'coordinates', 'uuid-and-selectors', 'nbt-format', 'text-components-and-chat-types', 'world-save-format', 'scoreboard', 'execute'].includes(question.chapter)));
  assert.deepEqual(Object.keys(bank.stats.byType), ['single', 'multiple', 'true_false', 'essay']);
  assert.deepEqual({ single: single.length, essay: essay.length, other: migrated.length - single.length - essay.length }, { single: 105, essay: 27, other: 0 });
});

test('已迁移题目均未启用数据随机，题干、解析与原书录入内容保持固定', () => {
  for (const question of migrated) {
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
  assert.equal(single.filter((question) => question.shuffleOptions).length, 80);

  for (const id of ['intro-001', 'coord-006', 'coord-010', 'coord-015', 'coord-017', 'coord-026', 'nbt-002', 'text-002', 'text-004', 'world-001', 'world-002', 'world-006']) {
    const fixed = byId.get(id);
    const fixedExpected = fixed.options.map((option) => option.text);
    for (const seed of ['order-a', 'order-b', 'order-c']) {
      const instance = instantiateQuestion(fixed, { generators, seed });
      assert.deepEqual(instance.options.map((option) => option.text), fixedExpected, `${id} 不应重排选项`);
    }
  }

  for (const id of ['intro-002', 'intro-019', 'intro-042', 'intro-061', 'coord-002', 'coord-019', 'coord-022', 'uuid-001', 'nbt-001', 'text-001', 'text-003', 'world-003', 'world-004', 'world-005', 'score-001', 'exec-002', 'exec-003']) {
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

  const qCoord1 = byId.get('coord-001');
  assert.equal(qCoord1.options[2].text, '`~3 ~-2 ~`');
  assert.equal(qCoord1.options[2].correct, true);
  assert.equal(byId.get('coord-006').options[2].correct, true);
  assert.ok(byId.get('coord-015').options[2].text.includes('可以设置重生时的朝向'));
  assert.equal(byId.get('coord-017').options[0].correct, true);
  assert.equal(byId.get('coord-026').options[3].correct, true);

  // 原答案册这两题给出的字母与解析结论并不一致；迁移严格按答案册字母录入并保留原解析，不擅自改答案。
  const qCoord19 = byId.get('coord-019');
  assert.equal(qCoord19.options[1].text, '`1`');
  assert.equal(qCoord19.options[1].correct, true);
  assert.ok(qCoord19.analysis.includes('故I说法错误'));
  assert.ok(qCoord19.analysis.includes('故II说法正确'));
  assert.ok(qCoord19.analysis.includes('III说法错误'));
  const qCoord22 = byId.get('coord-022');
  assert.equal(qCoord22.options[0].text, '[55；$-69$]');
  assert.equal(qCoord22.options[0].correct, true);
  assert.ok(qCoord22.analysis.includes('此结果会被强制修正为 $-90$'));

  const qCoord28 = byId.get('coord-028');
  assert.ok(qCoord28.reference.includes('not_red_concrete.json'));
  assert.ok(qCoord28.reference.includes('fill 0 0 0 31 0 31 air replace #pixel_party:not_red_concrete'));
  const qCoord29 = byId.get('coord-029');
  assert.equal(qCoord29.reference.split('\n').filter((line) => line.startsWith('fill ')).length, 13);
  assert.ok(qCoord29.reference.includes('fill ~15 ~1 ~15 ~15 ~18 ~15 sea_lantern'));
  const qCoord30 = byId.get('coord-030');
  assert.ok(qCoord30.reference.includes('execute summon marker at @s run function test:summon'));
  assert.ok(qCoord30.reference.includes('rotate @s ~30 ~'));
  const qCoord31 = byId.get('coord-031');
  assert.ok(qCoord31.reference.includes('clone ~ ~ ~ ~20 ~6 ~54 ~88 ~ ~'));
  assert.ok(qCoord31.reference.includes('648 < 65536'));

  const qUuid1 = byId.get('uuid-001');
  assert.equal(qUuid1.options.length, 4);
  assert.equal(qUuid1.options[1].text, '`@a[advancements={story/form_obsidian=true}]`');
  assert.equal(qUuid1.options[1].correct, true);
  assert.ok(qUuid1.analysis.includes('冰桶挑战'));
  assert.ok(qUuid1.analysis.includes('不一定正在物品栏中拥有黑曜石'));

  const qNbt1 = byId.get('nbt-001');
  assert.equal(qNbt1.options[0].text, '5');
  assert.equal(qNbt1.options[0].correct, true);
  assert.ok(qNbt1.prompt.includes('scores（list）'));
  assert.ok(qNbt1.prompt.includes('execute store result score <score> run data get storage minecraft:game scores[2][1]'));
  assert.ok(qNbt1.analysis.includes('第2个元素`[I;-67,5,-300,0]`'));

  const qNbt2 = byId.get('nbt-002');
  assert.equal(qNbt2.shuffleOptions, false, '第 2 题解析按字母 B 引用选项，应保持原顺序');
  assert.equal(qNbt2.options[1].text, '`#column1 row.2`');
  assert.equal(qNbt2.options[1].correct, true);
  assert.ok(qNbt2.analysis.includes('| `[row.2]` | -67 | 5 | -300 | 0 |'));
  assert.ok(qNbt2.analysis.includes('故B项符合要求'));

  const qText1 = byId.get('text-001');
  assert.equal(qText1.type, 'single');
  assert.equal(qText1.options[3].correct, true);
  assert.ok(qText1.options[0].text.includes('\\n') && qText1.options[0].text.includes('换行'));
  assert.ok(qText1.analysis.includes('`%1$s`'));
  const qText2 = byId.get('text-002');
  assert.equal(qText2.options[1].correct, true);
  assert.equal(qText2.options[1].text, '`§c1§r | §62§r | §e3§r | §a4`');
  assert.ok(qText2.prompt.includes('["",{"text":"1","color":"red"}'));
  assert.ok(qText2.analysis.includes('故A项错误') && qText2.analysis.includes('D项不符合要求'));
  const qText3 = byId.get('text-003');
  assert.equal(qText3.options[1].correct, true);
  assert.equal(qText3.options[1].text, '命令执行者说出所有实体的名字');
  assert.ok(qText3.analysis.includes('目标选择器可以被解析'));
  const qText4 = byId.get('text-004');
  assert.equal(qText4.options[3].correct, true);
  assert.ok(qText4.analysis.includes('`[@]* * *`'));
  assert.ok(qText4.analysis.includes('第一个 `*` 是命令 `/me` 返回内容的前缀'));
  const qText5 = byId.get('text-005');
  assert.equal(qText5.type, 'essay');
  assert.ok(qText5.prompt.includes('灰色且倾斜的文本'));
  assert.ok(qText5.prompt.includes('`[Mu_xian] Datapack is loaded.`'));
  assert.ok(qText5.reference.includes('`/say Datapack is loaded.`'));
  assert.ok(qText5.reference.includes('`/teammsg Datapack is loaded.`'));

  const qWorld1 = byId.get('world-001');
  assert.equal(qWorld1.shuffleOptions, false);
  assert.equal(qWorld1.options[1].correct, true);
  assert.ok(qWorld1.analysis.includes('/ride B mount A'));
  const qWorld2 = byId.get('world-002');
  assert.equal(qWorld2.options[0].text, '`xp add @s 9 points`');
  assert.equal(qWorld2.options[0].correct, true);
  assert.ok(qWorld2.analysis.includes('f(L)=') && qWorld2.analysis.includes('A项符合要求'));
  const qWorld3 = byId.get('world-003');
  assert.equal(qWorld3.options[2].text, '`0.3125f`');
  assert.equal(qWorld3.options[2].correct, true);
  assert.ok(qWorld3.prompt.includes('media/world-save-bookshelf-interaction.png'));
  assert.ok(qWorld3.analysis.includes('5像素') && qWorld3.analysis.includes('0.3125f'));
  const qWorld4 = byId.get('world-004');
  assert.equal(qWorld4.options[3].text, '`<存档名称>\\dimensions\\minecraft\\the_end\\entities\\r.0.0.mca`');
  assert.equal(qWorld4.options[3].correct, true);
  const qWorld5 = byId.get('world-005');
  assert.equal(qWorld5.options[2].correct, true);
  assert.ok(qWorld5.options.every((option) => option.text.includes('\\begin{pmatrix}')));
  assert.ok(qWorld5.analysis.includes('\\begin{pmatrix}x_0\\\\y_0\\\\z_0\\\\1\\end{pmatrix}'));
  assert.ok(qWorld5.analysis.includes('由此可得变换矩阵'));

  // 原答案册第 6 题答案键为 D，解析却写“C项的命令”。迁移按原答案键与解析保留，不擅自统一。
  const qWorld6 = byId.get('world-006');
  assert.equal(qWorld6.shuffleOptions, false);
  assert.equal(qWorld6.options[2].text, '`xp set @s 8 levels`');
  assert.equal(qWorld6.options[3].text, '`xp set @s 6 levels`');
  assert.equal(qWorld6.options[3].correct, true);
  assert.ok(qWorld6.analysis.includes('C项的命令'));

  const qWorld7 = byId.get('world-007');
  for (const command of ['/random value 0..9', '/enchant @s sharpness 5', '/recipe give @s minecraft:repeater', '/ride @s mount @n[type=cow]', '/weather thunder']) {
    assert.ok(qWorld7.reference.includes(command), `world-007 应包含 ${command}`);
  }
  const qWorld8 = byId.get('world-008');
  assert.ok(qWorld8.reference.includes('data modify storage io temp set from entity @s XpTotal'));
  assert.ok(qWorld8.analysis.includes('XpTotal'));
  const qWorld9 = byId.get('world-009');
  assert.ok(qWorld9.reference.includes('xp set @s 68 levels'));
  assert.ok(qWorld9.reference.includes('xp set @s 367 points'));
  assert.ok(qWorld9.analysis.includes('11978') && qWorld9.analysis.includes('367'));
  const qWorld10 = byId.get('world-010');
  assert.ok(qWorld10.prompt.includes('media/world-save-sign-password.png'));
  assert.ok(qWorld10.prompt.includes('绿色文本“密码正确”'));
  assert.ok(qWorld10.reference.includes('setblock -173 65 242 warped_wall_sign[facing=north]'));
  assert.ok(qWorld10.reference.includes('front_text{messages:["X294jM2d3Ps0"]}'));
  assert.ok(qWorld10.reference.includes('front_text.message[1] set value {text:"密码正确",color:"green"}'));
  assert.ok(qWorld10.analysis.includes('front_text{messages:["X294jM2d3Ps0"]}'));
  const qWorld11 = byId.get('world-011');
  assert.ok(qWorld11.prompt.includes('Description: Ticking entity'));
  assert.ok(qWorld11.prompt.includes('minecraft:wind_charge'));
  assert.ok(qWorld11.prompt.includes('Entity ID: 113'));
  assert.ok(qWorld11.reference.includes('删除这个实体并向Mojang报告漏洞'));

  const qScore1 = byId.get('score-001');
  assert.equal(qScore1.type, 'single');
  assert.ok(qScore1.prompt.includes('execute as @a if score @s defeat matches 11.. run <command>'));
  assert.equal(qScore1.options[2].text, '`scoreboard players display numberformat @s defeat fixed "\\u2690"`');
  assert.equal(qScore1.options[2].correct, true);
  assert.ok(qScore1.analysis.includes('玩家的数字格式') && qScore1.analysis.includes('`fixed`'));
  const qScore2 = byId.get('score-002');
  assert.equal(qScore2.type, 'essay');
  assert.ok(qScore2.prompt.includes('时 : 分 : 秒'));
  assert.ok(qScore2.prompt.includes('快捷栏上方标题。。'));
  assert.ok(qScore2.reference.includes('scoreboard objectives add time dummy'));
  assert.ok(qScore2.reference.includes('scoreboard players set #3600 constant 3600'));
  assert.ok(qScore2.reference.includes('scoreboard players operation #time hour /= #3600 constant'));
  assert.ok(qScore2.reference.includes('scoreboard players operation #time second %= #60 constant'));
  assert.ok(qScore2.reference.includes('tellraw @a [{score:{objective:"hour",name:"#time"}},":",{score:{objective:"minute",name:"#time"}},":",{score:{objective:"second",name:"#time"}}]'));
  assert.ok(qScore2.reference.includes('schedule function timer:main 1s replace'));

  const qExec1 = byId.get('exec-001');
  assert.equal(qExec1.shuffleOptions, false);
  assert.ok(qExec1.prompt.includes('if predicate disease:van_door_tip'));
  assert.ok(qExec1.prompt.includes('as @n[type=interaction,tag=van_door_interactable]'));
  assert.equal(qExec1.options[1].correct, true);
  assert.ok(qExec1.options[1].text.includes('tip.van_door'));
  assert.ok(qExec1.analysis.includes('同理，B项是正确的'));
  assert.ok(qExec1.analysis.includes('函数不存在会使 `run` 子命令执行失败'));
  const qExec2 = byId.get('exec-002');
  assert.ok(qExec2.prompt.includes('execute as @e[type=marker] as @e[type=marker] as @e[type=marker] run summon marker'));
  assert.equal(qExec2.options[1].text, '`10`');
  assert.equal(qExec2.options[1].correct, true);
  assert.ok(qExec2.analysis.includes('广度优先算法'));
  assert.ok(qExec2.analysis.includes('media/execute-markers.png'));
  assert.ok(qExec2.analysis.includes('可见一共有10个标记'));
  const qExec3 = byId.get('exec-003');
  assert.equal(qExec3.options[0].text, '`summon`');
  assert.equal(qExec3.options[0].correct, true);
  assert.ok(qExec3.analysis.includes('故不会产生新分支'));
  const qExec4 = byId.get('exec-004');
  assert.equal(qExec4.type, 'essay');
  assert.ok(qExec4.prompt.includes('所有拥有狗的玩家'));
  assert.ok(qExec4.prompt.includes('`[提示]` 为绿色'));
  assert.ok(qExec4.analysis.includes('先将命令执行者更改为所有的狼'));
  assert.ok(qExec4.reference.includes('execute as @e[type=wolf] on owner run tellraw @s ["",{text:"[提示]",color:"green"}," 你可以通过狗尾巴的角度判断它的生命值"]'));
  const qExec5 = byId.get('exec-005');
  assert.equal(qExec5.type, 'essay');
  assert.ok(qExec5.reference.includes('**方法一**'));
  assert.ok(qExec5.reference.includes('execute store result score #player_count var if entity @a'));
  assert.ok(qExec5.reference.includes('**方法二**'));
  assert.ok(qExec5.reference.includes('execute store result score #player_count var run list'));
  const qExec6 = byId.get('exec-006');
  assert.equal(qExec6.type, 'essay');
  assert.ok(qExec6.analysis.includes('A \\to C'));
  assert.ok(qExec6.analysis.includes('sort=furthest,limit=1'));
  assert.ok(qExec6.reference.includes('execute at @a[tag=swap] as @a[tag=swap,sort=furthest,limit=1] run tp ~ ~ ~'));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { instantiateQuestion } from '../src/core/engine.js';
import { renderMarkdown } from '../src/markdown.js';
import { generators } from '../.generated/generators.js';
import { JAVA_GAME_RULES } from '../content/generators/intro-006.js';
import { commands_by_permission as commands } from '../content/generators/_lib/command_table.js';
import { computeLoadLevels as computeIntro012Levels, GRID_SIZE as INTRO012_GRID_SIZE, CLUE_COUNT as INTRO012_CLUE_COUNT } from '../content/generators/intro-012.js';
import { SERVER_PROPERTIES } from '../content/generators/_lib/server_properties.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bank = JSON.parse(await readFile(path.join(root, 'dist', 'data', 'bank.json'), 'utf8'));
// 这组测试锁住原书迁移的 160 道基线题。以后手动新增的题目不在这里断言，
// 由构建校验和新题自己的实测负责；请不要删除或改动这些既有题目的 id。
const range = (prefix, start, end) => Array.from(
  { length: end - start + 1 },
  (_, index) => `${prefix}-${String(start + index).padStart(3, '0')}`,
);
const BASELINE_IDS = new Set([
  ...range('intro', 1, 74),
  ...range('coord', 1, 31),
  'uuid-001',
  ...range('nbt', 1, 2),
  ...range('text', 1, 5),
  ...range('world', 1, 11),
  ...range('score', 1, 2),
  ...range('exec', 1, 6),
  'tex-001',
  ...range('model', 1, 5),
  ...range('font', 1, 4),
  ...range('sound', 1, 2),
  ...range('func', 1, 3),
  ...range('adv', 1, 2),
  'recipe-001',
  'enchant-001',
  ...range('misc', 1, 5),
  ...range('worldgen', 1, 4),
]);
const migrated = bank.questions.filter((question) => BASELINE_IDS.has(question.id));
const intro = migrated.filter((question) => question.chapter === 'introduction');
const coordinates = migrated.filter((question) => question.chapter === 'coordinates');
const uuidSelector = migrated.filter((question) => question.chapter === 'uuid-and-selectors');
const nbtFormat = migrated.filter((question) => question.chapter === 'nbt-format');
const textComponents = migrated.filter((question) => question.chapter === 'text-components-and-chat-types');
const worldSaveFormat = migrated.filter((question) => question.chapter === 'world-save-format');
const scoreboard = migrated.filter((question) => question.chapter === 'scoreboard');
const executeChapter = migrated.filter((question) => question.chapter === 'execute');
const textures = migrated.filter((question) => question.chapter === 'textures');
const models = migrated.filter((question) => question.chapter === 'models');
const fonts = migrated.filter((question) => question.chapter === 'fonts');
const sounds = migrated.filter((question) => question.chapter === 'sounds');
const functions = migrated.filter((question) => question.chapter === 'functions');
const predicates = migrated.filter((question) => question.chapter === 'predicates');
const advancements = migrated.filter((question) => question.chapter === 'advancements');
const recipes = migrated.filter((question) => question.chapter === 'recipes');
const enchantments = migrated.filter((question) => question.chapter === 'enchantments');
const miscContentFormats = migrated.filter((question) => question.chapter === 'misc-content-formats');
const worldGeneration = migrated.filter((question) => question.chapter === 'world-generation');
const byId = new Map(migrated.map((question) => [question.id, question]));
const items = bank.items;
const materials = items.filter((item) => item.kind === 'material');
const materialById = new Map(materials.map((item) => [item.id, item]));
const single = migrated.filter((question) => question.type === 'single');
const essay = migrated.filter((question) => question.type === 'essay');
const RANDOMIZED_BASELINE_IDS = new Set(
  migrated.filter((question) => question.generator).map((question) => question.id),
);
const staticMigrated = migrated.filter((question) => !RANDOMIZED_BASELINE_IDS.has(question.id));
const staticSingle = single.filter((question) => !RANDOMIZED_BASELINE_IDS.has(question.id));

// 这些题目的选项顺序参与题意，或在解析中被按 A/B/C/D 引用，因此关闭选项随机。
const FIXED_ORDER_IDS = [
  'intro-001', 'intro-016', 'intro-023', 'intro-030', 'intro-039', 'intro-041', 'intro-045',
  'intro-046', 'intro-047', 'intro-053', 'intro-054', 'intro-055', 'intro-060',
  'coord-006', 'coord-010', 'coord-015', 'coord-017', 'coord-026',
  'nbt-002', 'text-002', 'text-004',
  'world-001', 'world-002', 'world-006',
  'exec-001', 'model-002', 'model-004', 'misc-003', 'worldgen-002', 'worldgen-003',
];

test('按原书划分出 19 个章节，已录入全部 160 道小题与 154 道大题（谓词章原书暂无题目）', () => {
  assert.equal(bank.schemaVersion, 2);
  assert.equal(bank.course.title, '徐木弦 Minecraft 原版技术性开发教程 ● 题库网站');
  assert.equal(bank.course.description, '本站为徐木弦 Minecraft 原版技术性开发教程配套网站，收录社区内与命令、数据包、资源包等原版开发有关的题目。');
  assert.deepEqual(Object.keys(bank.stats.byType), ['single', 'multiple', 'true_false', 'essay']);
  assert.equal(bank.stats.chapters, bank.course.chapters.length);
  assert.equal(bank.stats.questions, bank.questions.length);
  assert.equal(bank.stats.items, items.length);
  assert.equal(bank.stats.materials, materials.length);
  assert.equal(bank.stats.slots, items.reduce((sum, item) => sum + item.slots, 0));
  assert.deepEqual(bank.stats.byType, {
    single: bank.questions.filter((question) => question.type === 'single').length,
    multiple: bank.questions.filter((question) => question.type === 'multiple').length,
    true_false: bank.questions.filter((question) => question.type === 'true_false').length,
    essay: bank.questions.filter((question) => question.type === 'essay').length,
  });
  assert.ok(bank.stats.chapters >= 19, '章节数不应少于原书迁移时的 19 章');
  assert.ok(bank.stats.questions >= 160, '题目数不应少于原书迁移时的 160 题');
  assert.ok(bank.stats.items >= 154, '大题数不应少于原书迁移时的 154 道');
  assert.ok(bank.stats.slots >= 160, '计题总数不应少于原书迁移时的 160 题');
  assert.ok(materials.length >= 5, '材料题组数不应少于原书迁移时的 5 组');
  const baselineChapterIds = [
    'introduction', 'coordinates', 'uuid-and-selectors', 'nbt-format',
    'text-components-and-chat-types', 'world-save-format', 'scoreboard', 'execute',
    'textures', 'models', 'fonts', 'sounds', 'functions', 'predicates', 'advancements',
    'recipes', 'enchantments', 'misc-content-formats', 'world-generation',
  ];
  const baselineChapterTitles = [
    '绪论', '坐标', 'UUID与目标选择器', 'NBT格式', '文本组件与聊天类型',
    '存档格式', '记分板', '命令/execute', '纹理', '模型', '字体', '声音', '函数',
    '谓词', '进度', '配方', '魔咒', '杂项游戏内容定义格式', '自定义世界生成',
  ];
  assert.deepEqual(
    bank.course.chapters.slice(0, baselineChapterIds.length).map((chapter) => chapter.id),
    baselineChapterIds,
    '原书迁移的前 19 章顺序应保持不变；新章节请追加在后面',
  );
  assert.deepEqual(
    bank.course.chapters.slice(0, baselineChapterIds.length).map((chapter) => chapter.title),
    baselineChapterTitles,
  );
  assert.deepEqual(
    bank.course.chapters.slice(0, baselineChapterIds.length).map((chapter) => chapter.number),
    Array.from({ length: baselineChapterIds.length }, (_, index) => index + 1),
    '章节应带按原书顺序从 1 连续编号的 number 字段',
  );
  bank.course.chapters.forEach((chapter, index) => {
    assert.equal(chapter.number, index + 1, '全部章节（包括新增章节）应从 1 连续编号');
  });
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
  assert.deepEqual(textures.map((question) => question.id), ['tex-001']);
  assert.deepEqual(models.map((question) => question.id), ['model-001', 'model-002', 'model-003', 'model-004', 'model-005']);
  assert.deepEqual(fonts.map((question) => question.id), ['font-001', 'font-002', 'font-003', 'font-004']);
  assert.deepEqual(sounds.map((question) => question.id), ['sound-001', 'sound-002']);
  assert.deepEqual(functions.map((question) => question.id), ['func-001', 'func-002', 'func-003']);
  assert.deepEqual(predicates.map((question) => question.id), []);
  assert.deepEqual(advancements.map((question) => question.id), ['adv-001', 'adv-002']);
  assert.deepEqual(recipes.map((question) => question.id), ['recipe-001']);
  assert.deepEqual(enchantments.map((question) => question.id), ['enchant-001']);
  assert.deepEqual(miscContentFormats.map((question) => question.id), ['misc-001', 'misc-002', 'misc-003', 'misc-004', 'misc-005']);
  assert.deepEqual(worldGeneration.map((question) => question.id), ['worldgen-001', 'worldgen-002', 'worldgen-003', 'worldgen-004']);
  const chapterIds = bank.course.chapters.map((chapter) => chapter.id);
  assert.ok(bank.questions.every((question) => chapterIds.includes(question.chapter)));
  assert.ok(items.every((item) => chapterIds.includes(item.chapter)));
  assert.deepEqual(Object.keys(bank.stats.byType), ['single', 'multiple', 'true_false', 'essay']);
  assert.deepEqual({ single: single.length, essay: essay.length, other: migrated.length - single.length - essay.length }, { single: 123, essay: 37, other: 0 });
});

test('5 组共用材料的小题在同一道大题内，题目槽位等于所包含的小题数', () => {
  const baselineMaterialIds = [
    'intro-datapack-layout', 'intro-debug-screen', 'intro-player-loading', 'nbt-game-storage', 'font-unifont-glyph',
  ];
  assert.deepEqual(
    materials.filter((item) => baselineMaterialIds.includes(item.id)).map((item) => item.id),
    baselineMaterialIds,
  );
  const expected = new Map([
    ['intro-datapack-layout', ['intro-043', 'intro-044']],
    ['intro-debug-screen', ['intro-053', 'intro-054']],
    ['intro-player-loading', ['intro-057', 'intro-058']],
    ['nbt-game-storage', ['nbt-001', 'nbt-002']],
    ['font-unifont-glyph', ['font-001', 'font-002', 'font-003']],
  ]);
  const itemIds = new Set();
  const allById = new Map(bank.questions.map((question) => [question.id, question]));
  for (const item of items) {
    assert.ok(!itemIds.has(item.id), `大题 id 不应重复：${item.id}`);
    itemIds.add(item.id);
    assert.equal(item.questionIds.length, item.slots, `${item.id} 的 slots 必须等于所含小题数`);
    assert.ok(item.questionIds.length >= 1);
    for (const childId of item.questionIds) {
      const child = allById.get(childId);
      assert.ok(child, `${item.id} 引用了不存在的小题 ${childId}`);
      assert.equal(child.chapter, item.chapter);
      if (item.kind === 'material') {
        assert.equal(child.material, item.id, `${childId} 应反向标记材料 ${item.id}`);
        assert.notEqual(child.prompt, item.prompt, `${childId} 应只保留自己的设问，不重复共用材料`);
      } else {
        assert.equal(child.material, undefined);
      }
    }
  }
  assert.ok(items.filter((item) => item.kind === 'question').length >= 149);
  for (const [id, childIds] of expected) {
    const item = materialById.get(id);
    assert.ok(item, `缺少材料题 ${id}`);
    assert.deepEqual(
      item.questionIds.slice(0, childIds.length),
      childIds,
      `${id} 的既有小题应保持原顺序，新小题追加在后`,
    );
    assert.equal(item.slots, childIds.length);
    assert.ok(item.title && item.prompt.trim().length > 0);
    assert.equal(item.order, byId.get(childIds[0]).order);
  }
  assert.ok(items.filter((item) => item.chapter === 'introduction').length >= 71);
  assert.ok(items.filter((item) => item.chapter === 'nbt-format').length >= 1);
  assert.ok(items.filter((item) => item.chapter === 'fonts').length >= 2);
  assert.deepEqual(migrated.filter((question) => question.material).length, 11);
});

test('已迁移的静态题目保持固定内容，绑定生成器的题目使用数据随机', () => {
  for (const question of staticMigrated) {
    assert.equal(question.generator, null, `${question.id} 不应绑定数据生成器`);
    assert.ok(typeof question.author === 'string' && question.author.trim().length > 0, `${question.id} 应标注命题人`);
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
  for (const question of staticSingle) {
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

  const qIntro19 = byId.get('intro-019');
  assert.equal(qIntro19.generator, 'intro-019');
  assert.equal(qIntro19.type, 'single');
  assert.equal(qIntro19.shuffleOptions, true);
  assert.equal(qIntro19.options, undefined, '生成器题的选项应来自生成器返回值');
  assert.ok(qIntro19.prompt.includes('{{tps}}') && qIntro19.prompt.includes('{{seconds}}') && qIntro19.prompt.includes('{{tickSpeed}}'));
  assert.ok(qIntro19.analysis.includes('{{answer}}') && qIntro19.analysis.includes('{{perTick}}'));
});

test('intro-019 的题干数据、选项、答案与解析随种子变化，答案始终符合随机刻公式', () => {
  const question = byId.get('intro-019');
  const prompts = new Set();
  const answers = new Set();
  const correctLabels = new Set();
  const wrongValues = new Set();

  for (let index = 0; index < 30; index += 1) {
    const instance = instantiateQuestion(question, { generators, seed: `intro019-${index}` });
    const match = instance.prompt.match(
      /当 TPS 为 (\d+)、游戏规则 `random_tick_speed` 为 (\d+) 时，理想状态下一个区块 (\d+) 秒内由随机刻选中的方块总数为/,
    );
    assert.ok(match, `题干应包含随机的 TPS、random_tick_speed 与秒数：${instance.prompt}`);
    const tps = Number(match[1]);
    const tickSpeed = Number(match[2]);
    const seconds = Number(match[3]);
    const expected = tps * tickSpeed * seconds * 24;

    assert.equal(instance.options.length, 4);
    assert.equal(new Set(instance.options.map((option) => option.text)).size, 4, '四个选项数值应互不相同');
    const correct = instance.options.filter((option) => option.correct);
    assert.equal(correct.length, 1);
    assert.equal(Number(correct[0].text), expected, '正确选项应等于随机刻总数');
    assert.ok(instance.analysis.includes(String(expected)), '解析应代入本题答案');
    assert.ok(instance.analysis.includes(String(tps * seconds)), '解析应代入本题总刻数');
    assert.equal(instance.prompt.includes('{{'), false);
    assert.equal(instance.analysis.includes('{{'), false);

    prompts.add(instance.prompt);
    answers.add(correct[0].text);
    correctLabels.add(correct[0].label);
    for (const option of instance.options) {
      if (!option.correct) wrongValues.add(option.text);
    }
  }

  assert.ok(prompts.size > 1, '题干数据应随种子变化');
  assert.ok(answers.size > 1, '正确答案应随数据变化');
  assert.ok(correctLabels.size > 1, '正确选项的位置应随选项随机而移动');
  assert.ok(wrongValues.size > 3, '干扰项应从候选中随机抽取，而不是固定三种');
});

test('intro-002 的题干方向、命令选项与解析随种子变化，且恰好一真三假', () => {
  const question = byId.get('intro-002');
  const commandFamilies = [
    'gamemode', 'gamerule', 'time', 'xp',
    'help', 'datapack', 'publish', 'tick', 'difficulty', 'defaultgamemode', 'spectate',
  ];
  const directions = new Set();
  const optionSignatures = new Set();
  const correctLabels = new Set();
  const correctTexts = new Set();
  const seenFamilies = new Set();
  const validFamilies = new Set();
  const invalidFamilies = new Set();

  for (let index = 0; index < 400; index += 1) {
    const instance = instantiateQuestion(question, { generators, seed: `intro002-${index}` });
    const direction = instance.prompt.match(/\*\*(有语法错误|无语法错误)\*\*/);
    assert.ok(direction, `题干应带有随机的“有语法错误/无语法错误”方向：${instance.prompt}`);
    const askInvalid = direction[1] === '有语法错误';
    directions.add(direction[1]);

    assert.equal(instance.options.length, 4);
    assert.equal(new Set(instance.options.map((option) => option.text)).size, 4, '四个命令选项应互不相同');
    const optionFamilies = instance.options.map((option) => option.text.slice(1, -1).split(' ')[0]);
    assert.equal(new Set(optionFamilies).size, 4, '四个选项应来自四个不同的命令族');
    const correct = instance.options.filter((option) => option.correct);
    assert.equal(correct.length, 1, '应当恰好只有一个正确选项');
    assert.equal(instance.prompt.includes('{{'), false);
    assert.equal(instance.analysis.includes('{{'), false);

    const explanationLines = instance.analysis.split('\n').filter((line) => line.startsWith('- '));
    assert.equal(explanationLines.length, 4, '解析应逐条说明四个命令选项');
    const parsed = explanationLines.map((line) => {
      const match = line.match(/^- (.+?)：(语法正确|语法错误)。/);
      assert.ok(match, `无法解析解析行：${line}`);
      return { text: match[1], isValid: match[2] === '语法正确' };
    });
    for (const option of instance.options) {
      const explained = parsed.find((entry) => entry.text === option.text);
      assert.ok(explained, `解析应解释选项 ${option.text}`);
      assert.equal(
        explained.isValid,
        option.correct !== askInvalid,
        `选项 ${option.text} 的语法判断与题干方向、答案应一致`,
      );
    }
    for (const entry of parsed) {
      const family = entry.text.slice(1, -1).split(' ')[0];
      seenFamilies.add(family);
      (entry.isValid ? validFamilies : invalidFamilies).add(family);
    }
    assert.equal(parsed.filter((entry) => !entry.isValid).length, askInvalid ? 1 : 3, '错误命令的数量应符合题干方向');
    assert.ok(instance.analysis.includes(`题干要求选出${askInvalid ? '有' : '没有'}语法错误的命令。`));

    optionSignatures.add(instance.options.map((option) => option.text).join('|'));
    correctLabels.add(correct[0].label);
    correctTexts.add(correct[0].text);
  }

  assert.deepEqual([...directions].sort(), ['无语法错误', '有语法错误'].sort(), '题干应出现两个方向');
  assert.ok(optionSignatures.size > 10, '四个命令选项的组合应随种子变化');
  assert.ok(correctLabels.size > 1, '正确选项的位置应随选项重排而变化');
  assert.ok(correctTexts.size > 5, '正确选项的命令也应从多个合法候选中随机产生');
  assert.deepEqual([...seenFamilies].sort(), [...commandFamilies].sort(), '11 个命令族都应在随机池中出现');
  assert.deepEqual([...validFamilies].sort(), [...commandFamilies].sort(), '每个命令族都应有合法候选项');
  assert.deepEqual([...invalidFamilies].sort(), [...commandFamilies].sort(), '每个命令族都应有语法错误候选项');
});

test('intro-006 随机覆盖全部 59 条 Java 游戏规则，值类型与选项、解析一致', () => {
  const question = byId.get('intro-006');
  assert.equal(question.generator, 'intro-006');
  assert.equal(question.type, 'single');
  assert.equal(question.options, undefined, '生成器题的选项应来自生成器返回值');
  assert.ok(question.prompt.includes('{{ruleId}}') && question.prompt.includes('{{ruleName}}'));
  assert.ok(question.analysis.includes('{{explanation}}'));

  const rules = new Map(JAVA_GAME_RULES.map((rule) => [rule.id, rule]));
  assert.equal(JAVA_GAME_RULES.length, 59, 'Java 版游戏规则表应有 59 条');
  assert.equal(rules.size, 59, '游戏规则 id 不应重复');
  assert.equal([...rules.values()].filter((rule) => rule.kind === 'boolean').length, 47);
  assert.equal([...rules.values()].filter((rule) => rule.kind === 'integer').length, 12);

  const seen = new Set();
  const answers = new Set();
  const booleanAnswers = new Set();
  const correctLabels = new Set();
  const distractorValues = new Set();

  for (let index = 0; index < 1000; index += 1) {
    const instance = instantiateQuestion(question, { generators, seed: `intro006-${index}` });
    const match = instance.prompt.match(/^在 Java 版中，游戏规则 `([a-z_]+)`（(.+?)）接受的值可以是$/);
    assert.ok(match, `题干格式不正确：${instance.prompt}`);
    const rule = rules.get(match[1]);
    assert.ok(rule, `题干出现了表外的游戏规则：${match[1]}`);
    assert.equal(match[2], rule.name, '题干中的中文名应与规则表一致');
    seen.add(rule.id);

    assert.equal(instance.options.length, 4, '每题应有 4 个选项');
    assert.equal(new Set(instance.options.map((option) => option.text)).size, 4, '四个选项值应互不相同');
    assert.ok(instance.options.every((option) => /^`[^`]+`$/.test(option.text)), '选项值应写成行内代码');
    const correct = instance.options.filter((option) => option.correct);
    assert.equal(correct.length, 1, '应当恰好只有一个正确选项');
    const correctValue = correct[0].text.slice(1, -1);

    if (rule.kind === 'boolean') {
      assert.ok(['true', 'false'].includes(correctValue), '布尔型规则的正确答案应是 true 或 false');
      booleanAnswers.add(correctValue);
      for (const option of instance.options) {
        if (option.correct) continue;
        const value = option.text.slice(1, -1);
        assert.equal(['true', 'false'].includes(value), false, '没被选为答案的布尔值不能作为干扰项，否则会有两个正确选项');
        distractorValues.add(value);
      }
    } else {
      assert.equal(correctValue, String(rule.defaultValue), '整型规则应使用该规则的默认值作为合法答案');
      assert.match(correctValue, /^-?\d+$/, '整型规则的正确答案应是整数');
      for (const option of instance.options) {
        if (option.correct) continue;
        const value = option.text.slice(1, -1);
        assert.equal(/^-?\d+$/.test(value), false, '整型规则的其他选项不能也是整数');
        distractorValues.add(value);
      }
    }

    const explanationLines = instance.analysis.split('\n').filter((line) => line.startsWith('- '));
    assert.equal(explanationLines.length, 4, '解析应逐条说明四个选项');
    for (const line of explanationLines) {
      const parsed = line.match(/^- `([^`]+)`：(合法|非法)。/);
      assert.ok(parsed, `无法解析解析行：${line}`);
      const option = instance.options.find((entry) => entry.text === `\`${parsed[1]}\``);
      assert.ok(option, `解析提到的值 ${parsed[1]} 应在选项中`);
      assert.equal(parsed[2] === '合法', option.correct, `解析对 ${parsed[1]} 的判断应与正确标记一致`);
    }
    assert.ok(instance.analysis.includes(`\`${rule.id}\``), '解析应写明游戏规则 id');
    assert.ok(instance.analysis.includes(rule.name), '解析应写明游戏规则中文名');
    assert.ok(instance.analysis.includes('默认值为 `' + String(rule.defaultValue) + '`'), '解析应写明默认值');
    assert.ok(instance.analysis.includes(rule.kind === 'boolean' ? '布尔型游戏规则' : '整型游戏规则'));
    if (rule.experimental) assert.ok(instance.analysis.includes('矿车改进'), '实验性规则应注明实验性内容');
    assert.equal(instance.prompt.includes('{{'), false);
    assert.equal(instance.analysis.includes('{{'), false);

    correctLabels.add(correct[0].label);
    answers.add(correctValue);
  }

  assert.equal(seen.size, 59, '1000 个种子应覆盖全部 59 条 Java 版游戏规则');
  assert.deepEqual([...seen].sort(), [...rules.keys()].sort());
  assert.deepEqual([...booleanAnswers].sort(), ['false', 'true'], '布尔型规则应随机出现 true 和 false 两种答案');
  assert.ok(answers.size > 2, '正确答案应随规则随机变化');
  assert.ok(correctLabels.size > 1, '正确选项的位置应随选项重排而变化');
  assert.ok(distractorValues.size > 6, '干扰项应从多个错误类型候选中随机抽取');
});

test('intro-007 的语法解析在代码块中保留 < > 尖括号，不会被二次转义', () => {
  const question = byId.get('intro-007');
  assert.equal(question.generator, 'intro-007');
  for (const seed of ['intro007-a', 'intro007-b', 'intro007-c', 'intro007-d']) {
    const instance = instantiateQuestion(question, { generators, seed });
    assert.ok(instance.analysis.includes('<targets>'));
    assert.ok(instance.analysis.includes('<reason>'));
    const html = renderMarkdown(instance.analysis);
    assert.ok(html.includes('&lt;targets&gt;'), '渲染后的 HTML 应只转义一次，浏览器才能显示 <targets>');
    assert.ok(html.includes('&lt;reason&gt;'));
    assert.ok(!html.includes('&amp;lt;'), '不能把尖括号二次转义成字面量 &lt;');
    assert.ok(!html.includes('&amp;gt;'));
    assert.ok(!html.includes('<targets>'), '未转义的尖括号不应直接出现在 HTML 中');
  }
});

test('intro-009 随机覆盖命令表权限等级，题干方向、选项和解析一致', () => {
  const question = byId.get('intro-009');
  assert.equal(question.generator, 'intro-009');
  assert.equal(question.options, undefined, '生成器题的选项应来自生成器返回值');
  assert.ok(question.prompt.includes('{{question}}'));
  assert.ok(question.analysis.includes('{{explanation}}'));

  const canRun = new Set([...commands.level_0, ...commands.level_2, ...commands.level_0_or_2]);
  const cannotRun = new Set([...commands.level_3, ...commands.level_4]);
  const allCommands = new Set([...canRun, ...cannotRun]);
  assert.equal(canRun.size + cannotRun.size, allCommands.size, '权限表里的命令不应重复归类');

  const seen = new Set();
  const directions = new Set();
  const correctLabels = new Set();
  for (let index = 0; index < 800; index += 1) {
    const instance = instantiateQuestion(question, { generators, seed: `intro009-${index}` });
    const match = instance.prompt.match(/^下列命令 \*\*(可以|无法)\*\* 由命令方块执行的是$/);
    assert.ok(match, `题干格式不正确：${instance.prompt}`);
    const asksCan = match[1] === '可以';
    directions.add(match[1]);
    assert.equal(instance.options.length, 4);
    assert.equal(new Set(instance.options.map((option) => option.text)).size, 4, '四个选项应互不相同');
    assert.ok(instance.options.every((option) => allCommands.has(option.text)), '选项应来自命令权限表');

    const correct = instance.options.filter((option) => option.correct);
    assert.equal(correct.length, 1, '应当恰好只有一个正确选项');
    correctLabels.add(correct[0].label);
    seen.add(correct[0].text);
    for (const option of instance.options) {
      assert.equal(
        asksCan ? canRun.has(option.text) : cannotRun.has(option.text),
        option.correct,
        `${option.text} 是否可由命令方块执行，应与题干方向和正确标记一致`,
      );
    }

    assert.ok(instance.analysis.startsWith('命令方块的权限等级为 2。'));
    const explanationLines = instance.analysis.split('\n').filter((line) => line.startsWith('- '));
    assert.equal(explanationLines.length, 4, '解析应逐条说明四个选项');
    for (const line of explanationLines) {
      const parsed = line.match(/^- `([^`]+)`：所需权限等级为 ([0-9]+(?: 或 [0-9]+)?)，(可以|无法)由命令方块执行。$/);
      assert.ok(parsed, `无法解析解析行：${line}`);
      const option = instance.options.find((entry) => entry.text === parsed[1]);
      assert.ok(option, `解析提到的 ${parsed[1]} 应在选项中`);
      assert.equal(parsed[3] === '可以', canRun.has(parsed[1]), '解析中的权限判断应与权限表一致');
    }
  }

  assert.deepEqual([...directions].sort(), ['可以', '无法'].sort(), '题干应出现两个方向');
  assert.deepEqual([...seen].sort(), [...allCommands].sort(), '大量种子应能覆盖权限表中的全部命令');
  assert.ok(correctLabels.size > 1, '正确选项的位置应随选项重排而变化');
});

test('intro-012 随机生成 7×7 加载等级图，A 的位置、已知区块、题解图与答案一致', () => {
  const question = byId.get('intro-012');
  assert.equal(question.generator, 'intro-012');
  assert.equal(question.options, undefined, '生成器题的选项应来自生成器返回值');
  assert.ok(question.prompt.includes('{{questionImage}}'));
  assert.ok(question.analysis.includes('{{explanation}}') && question.analysis.includes('{{answerImage}}'));

  assert.equal(INTRO012_GRID_SIZE, 7);
  assert.equal(INTRO012_CLUE_COUNT, 4);
  const cellGroups = (svg) => [...svg.matchAll(/<g data-cell="(\d+),(\d+)" data-level="(\d*)"( data-target="true")?>/g)].map((match) => ({
    row: Number(match[1]),
    col: Number(match[2]),
    level: match[3] === '' ? null : Number(match[3]),
    target: Boolean(match[4]),
  }));
  const decodeSvg = (imageUrl) => decodeURIComponent(imageUrl.slice(imageUrl.indexOf(',') + 1));

  const targetCells = new Set();
  const clueSignatures = new Set();
  const answers = new Set();
  const correctLabels = new Set();
  let firstInstance;

  for (let index = 0; index < 300; index += 1) {
    const instance = instantiateQuestion(question, { generators, seed: `intro012-${index}` });
    if (!firstInstance) firstInstance = instance;
    assert.ok(!instance.prompt.includes('{{') && !instance.analysis.includes('{{'));
    const questionUrl = instance.prompt.match(/!\[加载等级题图\]\((data:image\/svg\+xml;charset=utf-8,[^)]+)\)/)?.[1];
    const answerUrl = instance.analysis.match(/!\[加载等级题解图\]\((data:image\/svg\+xml;charset=utf-8,[^)]+)\)/)?.[1];
    assert.ok(questionUrl, '题干应包含 SVG 题目图');
    assert.ok(answerUrl, '解析应包含 SVG 题解图');

    const questionCells = cellGroups(decodeSvg(questionUrl));
    const answerCells = cellGroups(decodeSvg(answerUrl));
    assert.equal(questionCells.length, 49, '题目图应恰好有 7×7 个格子');
    assert.equal(answerCells.length, 49, '题解图应恰好有 7×7 个格子');
    const target = questionCells.find((cell) => cell.target);
    const clues = questionCells.filter((cell) => !cell.target && cell.level !== null);
    assert.ok(target, '题目图应有且仅有一个区块 A');
    assert.equal(questionCells.filter((cell) => cell.target).length, 1);
    assert.equal(clues.length, 4, '题目图应有 4 个已知区块');
    assert.equal(new Set(clues.map((cell) => `${cell.row},${cell.col}`)).size, 4);
    assert.deepEqual([...new Set(clues.map((cell) => cell.level))].sort(), [29, 30, 31], '图中应出现 29、30、31 三种加载等级');
    assert.equal(clues.some((cell) => cell.row === target.row && cell.col === target.col), false, 'A 与已知区块不能重合');
    for (const [i, clue] of clues.entries()) {
      assert.ok(Math.max(Math.abs(clue.row - target.row), Math.abs(clue.col - target.col)) >= 2, '已知区块应与 A 保持一定距离');
      for (const other of clues.slice(i + 1)) {
        assert.ok(Math.max(Math.abs(clue.row - other.row), Math.abs(clue.col - other.col)) >= 2, '已知区块应分散摆放');
      }
    }

    const expectedLevels = computeIntro012Levels(clues);
    for (const cell of answerCells) {
      assert.equal(cell.level, expectedLevels[cell.row][cell.col], '题解图每个格子的等级应符合切比雪夫距离传播规则');
      assert.equal(cell.target, cell.row === target.row && cell.col === target.col);
    }
    const expectedAnswer = expectedLevels[target.row][target.col];
    assert.equal(instance.options.length, 4);
    assert.equal(new Set(instance.options.map((option) => option.text)).size, 4);
    assert.ok(instance.options.every((option) => /^\d+$/.test(option.text)), '选项应是整数');
    const correct = instance.options.filter((option) => option.correct);
    assert.equal(correct.length, 1);
    assert.equal(correct[0].text, String(expectedAnswer), '正确选项应等于 A 的加载等级');
    assert.equal(instance.analysis.includes(`区块 A 的加载等级为 ${expectedAnswer}`), true);
    const explainedClues = instance.analysis.split('\n').filter((line) => line.startsWith('- 第 '));
    assert.equal(explainedClues.length, 4, '解析应逐一列出四个已知区块');
    assert.equal(explainedClues.some((line) => line.includes(`第 ${target.row + 1} 行第 ${target.col + 1} 列`)), false, '解析列的是已知区块，不应把 A 当成已知区块');

    targetCells.add(`${target.row},${target.col}`);
    clueSignatures.add(clues.map((cell) => `${cell.row},${cell.col},${cell.level}`).sort().join('|'));
    answers.add(String(expectedAnswer));
    correctLabels.add(correct[0].label);
  }

  assert.ok(targetCells.size > 20, 'A 的位置应在大量种子中随机变化');
  assert.ok(clueSignatures.size > 100, '已知区块的位置和等级组合应随种子变化');
  assert.ok(answers.size > 1, '答案应随图形数据变化');
  assert.ok(correctLabels.size > 1, '正确选项的位置应随选项重排而变化');

  const promptHtml = renderMarkdown(firstInstance.prompt);
  const analysisHtml = renderMarkdown(firstInstance.analysis);
  assert.ok(promptHtml.includes('<img src="data:image/svg+xml;charset=utf-8,'), 'SVG 题目图应由 Markdown 渲染成图片');
  assert.ok(analysisHtml.includes('<img src="data:image/svg+xml;charset=utf-8,'), 'SVG 题解图应由 Markdown 渲染成图片');
  assert.ok(analysisHtml.includes('katex-display'), '解析中的切比雪夫距离公式应正常渲染');

  const svgPayload = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  assert.ok(renderMarkdown(`![测试](${svgPayload})`).includes('<img src="data:image/svg+xml;'), 'SVG 只作为图片加载');
  assert.ok(renderMarkdown(`[测试](${svgPayload})`).includes('href="#"'), 'SVG data URL 不能成为可点击链接');
  assert.ok(!renderMarkdown('[测试](javascript:alert(1))').includes('href="javascript:'));
  assert.ok(!renderMarkdown('![测试](data:image/svg+xml;base64,PHN2Zz4=)').includes('<img'), '只放行未编码的 SVG 图片数据 URL');
});

test('intro-016 随机切换正误方向、目标刻率和正确项位置，解析对应唯一答案', () => {
  const question = byId.get('intro-016');
  assert.equal(question.generator, 'intro-016');
  assert.equal(question.options, undefined, '生成器题的选项应来自生成器返回值');
  assert.equal(question.shuffleOptions, false, '四个选项按 A/B/C/D 的固定主题顺序排列');
  assert.ok(question.prompt.includes('{{question}}') && question.prompt.includes('{{tick_rate}}'));
  assert.equal(question.analysis, '{{explain}}');

  const tickRates = new Set();
  const directions = new Set();
  const correctLabels = new Set();
  const correctTexts = new Set();
  const topicByLabel = {
    A: /单人游戏|服务器/,
    B: /游戏刻率|步进|快进/,
    C: /MSPT/,
    D: /TPS/,
  };

  for (let index = 0; index < 600; index += 1) {
    const instance = instantiateQuestion(question, { generators, seed: `intro016-${index}` });
    assert.equal(instance.options.length, 4);
    assert.equal(new Set(instance.options.map((option) => option.text)).size, 4, '四个选项不应重复');
    assert.equal(instance.options.filter((option) => option.correct).length, 1, '必须恰好有一个正确选项');

    const direction = instance.prompt.includes('**正确**') ? '正确' : '错误';
    assert.ok(instance.prompt.includes(`**${direction}**`), '题干必须明确问“正确”或“错误”');
    assert.ok(!instance.prompt.includes('{{') && !instance.analysis.includes('{{'));

    const tickRate = Number(instance.prompt.match(/tick rate (\d+)/)?.[1]);
    assert.ok([5, 8, 10, 20, 25, 40, 50].includes(tickRate), '目标游戏刻率应来自给定取值');
    assert.ok(instance.options[1].text.includes(String(tickRate)), 'B 项应围绕当前目标游戏刻率表述');

    const correct = instance.options.find((option) => option.correct);
    assert.match(correct.text, topicByLabel[correct.label], '正确选项的主题应与固定选项位置相符');
    const conclusion = [...instance.analysis.matchAll(/([A-D])\s*项(正确|错误)/g)].at(-1);
    assert.ok(conclusion, '解析应指出具体选项及结论');
    assert.equal(conclusion[1], correct.label, '解析指向的选项应与正确项一致');
    assert.equal(conclusion[2], direction, '解析的正确/错误结论应与题干方向一致');

    tickRates.add(tickRate);
    directions.add(direction);
    correctLabels.add(correct.label);
    correctTexts.add(correct.text);
  }

  assert.deepEqual([...directions].sort(), ['正确', '错误'].sort(), '两种题干方向都应出现');
  assert.deepEqual([...tickRates].sort((a, b) => a - b), [5, 8, 10, 20, 25, 40, 50]);
  assert.deepEqual([...correctLabels].sort(), ['A', 'B', 'C', 'D'], '正确项应能落在四个固定位置');
  assert.ok(correctTexts.size > 20, '正确答案的具体说法应随种子变化');
});

test('intro-020 覆盖全部 67 个服务器属性，随机正误方向与唯一正确项一致', () => {
  assert.equal(SERVER_PROPERTIES.length, 67);
  assert.equal(new Set(SERVER_PROPERTIES.map((entry) => entry.name)).size, 67);
  assert.equal(new Set(SERVER_PROPERTIES.map((entry) => entry.description)).size, 67);
  assert.ok(SERVER_PROPERTIES.every((entry) => entry.name.length > 0 && entry.description.length > 0));
  const propertyByName = new Map(SERVER_PROPERTIES.map((entry) => [entry.name, entry]));
  const propertyByDescription = new Map(SERVER_PROPERTIES.map((entry) => [entry.description, entry]));

  const question = byId.get('intro-020');
  assert.equal(question.generator, 'intro-020');
  assert.equal(question.options, undefined, '生成器题的选项来自生成器返回值');
  assert.equal(question.shuffleOptions, true);
  assert.ok(question.prompt.includes('**{{question}}**'));
  assert.equal(question.analysis, '{{explain}}');

  const seenPropertyNames = new Set();
  const seenDescriptions = new Set();
  const seenAnswerNames = new Set();
  const seenCorrectStatementNames = new Set();
  const directions = new Set();
  const correctLabels = new Set();

  for (let index = 0; index < 1000; index += 1) {
    const instance = instantiateQuestion(question, { generators, seed: `intro020-${index}` });
    assert.equal(instance.options.length, 4);
    assert.equal(new Set(instance.options.map((option) => option.text)).size, 4, '四个选项的文字不应重复');
    assert.equal(instance.options.filter((option) => option.correct).length, 1, '必须恰好有一个正确选项');
    assert.ok(!instance.prompt.includes('{{') && !instance.analysis.includes('{{'));
    assert.ok(!instance.analysis.includes('A 项') && !instance.analysis.includes('B 项') && !instance.analysis.includes('C 项') && !instance.analysis.includes('D 项'), '解析不应依赖会重排的选项字母');

    const direction = instance.prompt.includes('**正确**') ? '正确' : '错误';
    assert.ok(instance.prompt.includes(`**${direction}**`));
    directions.add(direction);

    const parsedOptions = instance.options.map((option) => {
      const match = option.text.match(/^`([^`]+)` —— (.+)$/s);
      assert.ok(match, `选项应写成“属性名 —— 描述”，实际为：${option.text}`);
      const name = match[1];
      const description = match[2];
      assert.ok(propertyByName.has(name), `未知属性 ${name}`);
      assert.ok(propertyByDescription.has(description), `描述不是来自属性表：${description}`);
      return { name, description, option };
    });

    assert.equal(new Set(parsedOptions.map((entry) => entry.name)).size, 4, '同一题中不应重复属性');
    for (const parsed of parsedOptions) {
      const ownDescription = propertyByName.get(parsed.name).description;
      parsed.statementIsCorrect = parsed.description === ownDescription;
      seenPropertyNames.add(parsed.name);
      seenDescriptions.add(parsed.description);
    }

    const selectedNames = new Set(parsedOptions.map((entry) => entry.name));
    const correctOptionIndex = instance.options.findIndex((option) => option.correct);
    const correctEntry = parsedOptions[correctOptionIndex];
    correctLabels.add(instance.options[correctOptionIndex].label);
    seenAnswerNames.add(correctEntry.name);
    if (direction === '正确') {
      assert.equal(correctEntry.statementIsCorrect, true, '问“正确”时答案项应使用自身的正确描述');
      assert.equal(parsedOptions.filter((entry) => entry.statementIsCorrect).length, 1);
    } else {
      assert.equal(correctEntry.statementIsCorrect, false, '问“错误”时答案项应使用来自其他属性的错误描述');
      assert.equal(parsedOptions.filter((entry) => !entry.statementIsCorrect).length, 1);
    }

    for (const parsed of parsedOptions) {
      if (parsed.statementIsCorrect) {
        seenCorrectStatementNames.add(parsed.name);
        continue;
      }
      const source = propertyByDescription.get(parsed.description);
      assert.notEqual(source.name, parsed.name);
      assert.ok(!selectedNames.has(source.name), '错误描述应取自本题未出现的属性');
      assert.ok(
        instance.analysis.includes(`- \`${parsed.name}\` —— ${parsed.description}：说法错误。这段描述实际上是 \`${source.name}\` 的属性；\`${parsed.name}\` 的正确解释是：${propertyByName.get(parsed.name).description}`),
        '解析应指出每个错误选项实际对应哪个属性，并给出选中属性的正确解释',
      );
    }

    assert.ok(instance.analysis.includes(`因此，解释${direction}的属性项是 \`${correctEntry.name}\`。`), '解析结论应指向当前答案');
    for (const parsed of parsedOptions) {
      assert.ok(instance.analysis.includes(`\`${parsed.name}\` —— ${parsed.description}`), '解析应覆盖每个选项');
    }
  }

  assert.equal(seenPropertyNames.size, SERVER_PROPERTIES.length, '大量种子应覆盖全部 67 个属性');
  assert.equal(seenDescriptions.size, SERVER_PROPERTIES.length, '全部正确描述都应作为选项正文出现');
  assert.equal(seenAnswerNames.size, SERVER_PROPERTIES.length, '全部属性都应至少作为一次答案');
  assert.equal(seenCorrectStatementNames.size, SERVER_PROPERTIES.length, '全部属性都应至少有一次作为正确表述');
  assert.deepEqual([...directions].sort(), ['正确', '错误'].sort());
  assert.deepEqual([...correctLabels].sort(), ['A', 'B', 'C', 'D']);

  const first = instantiateQuestion(question, { generators, seed: 'intro020-stable' });
  const second = instantiateQuestion(question, { generators, seed: 'intro020-stable' });
  assert.deepEqual(first, second, '同一随机种子应得到完全相同的题面、选项与解析');
});

test('intro-030 随机生成强加载区块题，答案与切比雪夫距离一致', () => {
  const question = byId.get('intro-030');
  assert.equal(question.generator, 'intro-030');
  assert.equal(question.options, undefined, '生成器题的选项来自生成器返回值');
  assert.equal(question.shuffleOptions, false);

  const correctLabels = new Set();
  const distancesSeen = new Set();
  const prompts = new Set();

  for (let index = 0; index < 300; index += 1) {
    const instance = instantiateQuestion(question, { generators, seed: `intro030-${index}` });
    assert.ok(!instance.prompt.includes('{{') && !instance.analysis.includes('{{'));
    assert.ok(!instance.analysis.includes('undefined') && !instance.analysis.includes('NaN') && !instance.analysis.includes('[object Object]'));

    const promptMatch = instance.prompt.match(/位于\$\((-?\d+),(-?\d+),(-?\d+)\)\$的玩家，其渲染距离和模拟距离均为 (\d+)，则以下属于强加载区块的是/);
    assert.ok(promptMatch, `题干不符合预期：${instance.prompt}`);
    const xp = Number(promptMatch[1]);
    const yp = Number(promptMatch[2]);
    const zp = Number(promptMatch[3]);
    const distance = Number(promptMatch[4]);
    assert.ok(xp >= -500 && xp <= 500 && zp >= -500 && zp <= 500);
    assert.ok(yp >= -64 && yp <= 319);
    assert.ok(distance >= 5 && distance <= 32);

    const xc = Math.floor(xp / 16);
    const zc = Math.floor(zp / 16);
    assert.ok(
      instance.analysis.includes(`\\frac{${xp}}{16} \\right\\rfloor,\\left\\lfloor \\frac{${zp}}{16} \\right\\rfloor]=[${xc},${zc}]$`),
      `玩家所在区块应为 [${xc},${zc}]`,
    );

    assert.equal(instance.options.length, 4);
    const parsedOptions = instance.options.map((option) => {
      const match = option.text.match(/^\$\[(-?\d+),(-?\d+)\]\$$/);
      assert.ok(match, `选项应为 $[x,z]$ 格式，实际为：${option.text}`);
      const x = Number(match[1]);
      const z = Number(match[2]);
      return {
        label: option.label,
        correct: option.correct,
        position: [x, z],
        distance: Math.max(Math.abs(x - xc), Math.abs(z - zc)),
      };
    });
    assert.equal(new Set(parsedOptions.map((option) => option.position.join(','))).size, 4, '四个选项坐标应互不相同');
    const correctOptions = parsedOptions.filter((option) => option.correct);
    assert.equal(correctOptions.length, 1, '必须恰好有一个正确选项');
    for (const option of parsedOptions) {
      if (option.correct) {
        assert.ok(option.distance <= distance, `正确项应在强加载范围内，实际距离 ${option.distance}，distance=${distance}`);
      } else {
        assert.ok(option.distance > distance && option.distance <= 50, `干扰项应在 (${distance}, 50] 内，实际距离 ${option.distance}`);
      }
      const [x, z] = option.position;
      const term = (value, pivot) => `${value}${pivot < 0 ? '+' : '-'}${Math.abs(pivot)}`;
      assert.ok(
        instance.analysis.includes(`d_\\infty(P,${option.label})=\\max(\\left|${term(x, xc)}\\right|,\\left|${term(z, zc)}\\right|)=${option.distance}`),
        `${option.label} 项的解析距离应与坐标一致`,
      );
    }
    correctLabels.add(correctOptions[0].label);
    distancesSeen.add(distance);
    prompts.add(instance.prompt);
  }

  assert.equal(correctLabels.size, 4, '打乱后正确项应出现在 A–D 各位置');
  assert.ok(distancesSeen.size > 1, '渲染/模拟距离应随种子变化');
  assert.ok(prompts.size > 1, '玩家位置应随种子变化');

  const first = instantiateQuestion(question, { generators, seed: 'intro030-stable' });
  const second = instantiateQuestion(question, { generators, seed: 'intro030-stable' });
  assert.deepEqual(first, second, '同一种子应得到完全相同的题面、选项与解析');
});

test('只有顺序有语义的题目固定选项，其余静态单选题随种子重排', () => {
  for (const question of staticSingle) {
    const expected = !FIXED_ORDER_IDS.includes(question.id);
    assert.equal(question.shuffleOptions, expected, `${question.id} 的选项随机设置不符合预期`);
  }
  for (const id of ['coord-006', 'coord-010', 'coord-015', 'coord-017', 'coord-026', 'nbt-002', 'text-002', 'text-004', 'world-001', 'world-002', 'world-006', 'model-002', 'model-004', 'misc-003', 'worldgen-002', 'worldgen-003']) {
    const fixed = byId.get(id);
    const fixedExpected = fixed.options.map((option) => option.text);
    for (const seed of ['order-a', 'order-b', 'order-c']) {
      const instance = instantiateQuestion(fixed, { generators, seed });
      assert.deepEqual(instance.options.map((option) => option.text), fixedExpected, `${id} 不应重排选项`);
    }
  }

  for (const question of staticSingle.filter((entry) => entry.shuffleOptions)) {
    const id = question.id;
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
  const intro1 = instantiateQuestion(byId.get('intro-001'), { generators, seed: 'content-intro-001' });
  assert.ok(intro1.prompt.includes('合法') || intro1.prompt.includes('非法'));
  assert.equal(intro1.options.length, 4);
  assert.equal(intro1.options.filter((option) => option.correct).length, 1);
  assert.ok(intro1.analysis.includes('项符合要求'));

  const q30 = byId.get('intro-030');
  assert.equal(q30.generator, 'intro-030');
  assert.equal(q30.options, undefined, '生成器题的选项来自生成器返回值');
  assert.equal(q30.shuffleOptions, false);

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

  // 原答案册 coord-019 的正确条数与解析结论不一致，已按解析手动修订为 2。
  const qCoord19 = byId.get('coord-019');
  assert.equal(qCoord19.options[1].text, '`1`');
  assert.equal(qCoord19.options[1].correct, false);
  assert.equal(qCoord19.options[2].text, '`2`');
  assert.equal(qCoord19.options[2].correct, true);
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
  const qNbtMaterial = materialById.get('nbt-game-storage');
  assert.ok(qNbtMaterial.prompt.includes('scores（list）'));
  assert.ok(qNbtMaterial.prompt.includes('execute store result score <score> run data get storage minecraft:game scores[2][1]'));
  assert.equal(qNbt1.prompt.trim(), '该命令存储的分数为');
  assert.equal(qNbt1.material, 'nbt-game-storage');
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

  const qTex1 = byId.get('tex-001');
  assert.equal(qTex1.type, 'essay');
  assert.ok(qTex1.prompt.includes('16 \\times 128'));
  assert.ok(qTex1.prompt.includes('边长16的正方形'));
  assert.ok(qTex1.analysis.includes('128 \\div 16 = 8'));
  assert.ok(qTex1.reference.includes('may.png.mcmeta'));
  assert.ok(qTex1.reference.includes('"frames": [ 7, 6, 5, 4, 3, 2, 1, 0 ]'));
  assert.ok(qTex1.reference.includes('blocks.json'));

  const qModel1 = byId.get('model-001');
  assert.equal(qModel1.options[1].text, '`[0, 3.33333, 16, 4]`');
  assert.equal(qModel1.options[1].correct, true);
  assert.ok(qModel1.analysis.includes('\\frac{16x}{w}'));
  const qModel2 = byId.get('model-002');
  assert.equal(qModel2.shuffleOptions, false);
  assert.equal(qModel2.options[2].correct, true);
  assert.ok(qModel2.analysis.includes('normalize'));
  const qModel3 = byId.get('model-003');
  assert.equal(qModel3.options[1].correct, true);
  assert.ok(qModel3.analysis.includes('media/model-displacement.png'));
  assert.ok(qModel3.analysis.includes('minecraft:block/cube'));
  const qModel4 = byId.get('model-004');
  assert.equal(qModel4.shuffleOptions, false);
  assert.equal(qModel4.options[1].correct, true);
  assert.ok(qModel4.analysis.includes('OR元素'));
  const qModel5 = byId.get('model-005');
  assert.equal(qModel5.type, 'essay');
  assert.ok(qModel5.prompt.includes('media/model-cullface-left.png'));
  assert.ok(qModel5.prompt.includes('media/model-cullface-right.png'));
  assert.ok(qModel5.reference.includes('cullface'));

  const qFont1 = byId.get('font-001');
  assert.equal(qFont1.options[0].correct, true);
  assert.ok(qFont1.options[0].text.includes('"minecraft:special"'));
  const qFontMaterial = materialById.get('font-unifont-glyph');
  assert.ok(qFontMaterial.prompt.includes('e000.hex'));
  assert.equal(qFont1.material, 'font-unifont-glyph');
  const qFont2 = byId.get('font-002');
  assert.equal(qFont2.options[3].correct, true);
  assert.equal(qFont2.options[3].text, '`8`');
  const qFont3 = byId.get('font-003');
  assert.equal(qFont3.options[2].correct, true);
  assert.equal(qFont3.options[2].text, '`00100100`');
  const qFont4 = byId.get('font-004');
  assert.equal(qFont4.type, 'essay');
  assert.ok(qFont4.prompt.includes('media/font-arrows.png'));
  assert.ok(qFont4.reference.includes('"chars"'));
  assert.ok(qFont4.reference.includes('\\ue001'));
  assert.ok(qFont4.reference.includes('透明部分会被自动剔除'));

  const qSound1 = byId.get('sound-001');
  assert.equal(qSound1.options[3].correct, true);
  assert.equal(qSound1.options[3].text, '该声音事件不合法');
  const qSound2 = byId.get('sound-002');
  assert.equal(qSound2.type, 'essay');
  assert.ok(qSound2.prompt.includes('playsound minecraft:ambient.cave player @a 0 0 0 5 1'));
  assert.ok(qSound2.analysis.includes('702.64'));
  assert.ok(qSound2.analysis.includes('补偿音量'));
  assert.ok(qSound2.reference.includes('playsound minecraft:ambient.cave player @a 0 0 0 43.92 1'));
  assert.ok(qSound2.reference.includes('execute at @a playsound minecraft:ambient.cave player @s 0 0 0 5 1'));

  const qFunc1 = byId.get('func-001');
  assert.equal(qFunc1.options[3].correct, true);
  assert.equal(qFunc1.options[3].text, '没有运行结果');
  const qFunc2 = byId.get('func-002');
  assert.equal(qFunc2.options[1].correct, true);
  assert.equal(qFunc2.options[1].text, '`62`');
  const qFunc3 = byId.get('func-003');
  assert.equal(qFunc3.type, 'essay');
  assert.ok(qFunc3.prompt.includes('minecraft:rank_high'));
  assert.ok(qFunc3.reference.includes('返回值为 `7`'));
  assert.ok(qFunc3.reference.includes('\\lfloor'));
  assert.ok(qFunc3.reference.includes('\\rfloor'));

  const qAdv1 = byId.get('adv-001');
  assert.equal(qAdv1.options[1].correct, true);
  assert.ok(qAdv1.analysis.includes('minecraft:tick'));
  const qAdv2 = byId.get('adv-002');
  assert.equal(qAdv2.type, 'essay');
  assert.ok(qAdv2.reference.includes('item.minecraft.elevator_screen'));
  assert.ok(qAdv2.reference.includes('minecraft:ghast_spawn_egg'));
  assert.ok(qAdv2.reference.includes('minecraft:custom_data'));

  const qRecipe1 = byId.get('recipe-001');
  assert.equal(qRecipe1.options[1].correct, true);
  assert.ok(qRecipe1.options[1].text.includes('{"item_model":"custom:apple"}'));
  assert.ok(qRecipe1.analysis.includes('需要将SNBT转换为JSON'));

  const qEnchant1 = byId.get('enchant-001');
  assert.equal(qEnchant1.type, 'essay');
  assert.ok(qEnchant1.prompt.includes('"block_experience"'));
  assert.ok(qEnchant1.analysis.includes('lookup') && qEnchant1.analysis.includes('clamped'));
  assert.ok(qEnchant1.reference.includes('\\begin{cases}'));
  assert.ok(qEnchant1.reference.includes('1.5+0.5n'));
  assert.ok(qEnchant1.reference.includes('n \\ge 18'));

  const qMisc1 = byId.get('misc-001');
  assert.equal(qMisc1.options[0].correct, true);
  const qMisc2 = byId.get('misc-002');
  assert.equal(qMisc2.options[2].correct, true);
  assert.equal(qMisc2.options[2].text, '`/time set 13000`');
  const qMisc3 = byId.get('misc-003');
  assert.equal(qMisc3.shuffleOptions, false);
  assert.equal(qMisc3.options[0].correct, true);
  assert.ok(qMisc3.analysis.includes('19200'));
  assert.ok(qMisc3.analysis.includes('迁移说明'));
  const qMisc4 = byId.get('misc-004');
  assert.equal(qMisc4.type, 'essay');
  assert.ok(qMisc4.reference.includes('damage @s 11 redemption:curse by @n[type=arrow] from @n[type=illusioner]'));
  assert.ok(qMisc4.reference.includes('"scaling": "always"'));
  const qMisc5 = byId.get('misc-005');
  assert.equal(qMisc5.type, 'essay');
  assert.ok(qMisc5.reference.includes('/time set 6000'));
  assert.ok(qMisc5.reference.includes('/gamerule advance_time false'));
  assert.ok(qMisc5.analysis.includes('DayTime / 24000'));

  const qWorldgen1 = byId.get('worldgen-001');
  assert.equal(qWorldgen1.options[2].correct, true);
  assert.ok(qWorldgen1.analysis.includes('/place template'));
  const qWorldgen2 = byId.get('worldgen-002');
  assert.equal(qWorldgen2.shuffleOptions, false);
  assert.equal(qWorldgen2.options[3].correct, true);
  assert.ok(qWorldgen2.analysis.includes('media/worldgen-references.png'));
  const qWorldgen3 = byId.get('worldgen-003');
  assert.equal(qWorldgen3.shuffleOptions, false);
  assert.equal(qWorldgen3.options[2].correct, true);
  assert.ok(qWorldgen3.analysis.includes('\\begin{pmatrix}'));
  assert.ok(qWorldgen3.analysis.includes('C项的矩阵与题设的矩阵一致'));
  const qWorldgen4 = byId.get('worldgen-004');
  assert.equal(qWorldgen4.type, 'essay');
  assert.ok(qWorldgen4.prompt.includes('backrooms:ambient.level0'));
  assert.ok(qWorldgen4.reference.includes('服务端注册表'));
});

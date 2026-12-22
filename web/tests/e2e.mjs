import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { generators } from '../.generated/generators.js';
import { instantiateQuestion } from '../src/core/engine.js';

/**
 * 浏览器端验收：
 *   先启动预览服务（node scripts/preview.mjs），再运行 node tests/e2e.mjs。
 *   默认用本机 Edge/Chromium 无头模式；用 E2E_EDGE_PATH 可指定浏览器可执行文件，
 *   设置 E2E_CDP_URL 可连接到已启动的浏览器。
 *   设置 E2E_BASE_URL 可指向其它预览地址。
 */
const here = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(here, '..');
const artifactsDir = path.join(webRoot, 'test-results');
const bank = JSON.parse(await readFile(path.join(webRoot, 'dist', 'data', 'bank.json'), 'utf8'));
const baseUrl = (process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173/').replace(/\/?$/, '/');
const cdpUrl = process.env.E2E_CDP_URL ?? '';
const progressKey = 'mcvd-practice-progress-v1';
const chapterId = 'introduction';
const chapterQuestions = bank.questions.filter((question) => question.chapter === chapterId);

await mkdir(artifactsDir, { recursive: true });

function edgeExecutable() {
  const candidates = [
    process.env.E2E_EDGE_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);
  return candidates.find((candidate) => existsSync(candidate));
}

function compact(text) {
  return String(text).replace(/\s+/g, ' ').trim();
}

function squash(text) {
  return String(text).replace(/\s+/g, '');
}

async function bodyText(page, selector) {
  return compact(await page.locator(selector).innerText());
}

async function currentSeed(page) {
  return page.evaluate(() => {
    const query = location.hash.split('?')[1] ?? '';
    return new URLSearchParams(query).get('seed');
  });
}

async function waitForSeedChange(page, previous) {
  await page.waitForFunction((oldSeed) => {
    const query = location.hash.split('?')[1] ?? '';
    const seed = new URLSearchParams(query).get('seed');
    return Boolean(seed) && seed !== oldSeed;
  }, previous);
}

function locateItemForQuestion(id) {
  const question = bank.questions.find((item) => item.id === id);
  assert.ok(question, `找不到题目 ${id}`);
  const chapterItems = bank.items.filter((item) => item.chapter === question.chapter);
  const itemIndex = chapterItems.findIndex((item) => item.questionIds.includes(id));
  assert.ok(itemIndex >= 0, `找不到包含 ${id} 的大题`);
  const slotStart = 1 + chapterItems.slice(0, itemIndex).reduce((sum, item) => sum + item.slots, 0);
  const slotEnd = slotStart + chapterItems[itemIndex].slots - 1;
  return {
    item: chapterItems[itemIndex],
    index: itemIndex,
    total: chapterItems.length,
    subIndex: chapterItems[itemIndex].questionIds.indexOf(id),
    slotStart,
    slotTotal: chapterItems.reduce((sum, item) => sum + item.slots, 0),
    slotLabel: slotStart === slotEnd ? String(slotStart) : `${slotStart}–${slotEnd}`,
  };
}

function expectedQuestion(questionId, seed) {
  const question = bank.questions.find((item) => item.id === questionId);
  assert.ok(question, `找不到题目 ${questionId}`);
  return instantiateQuestion(question, { generators, seed });
}

// 绪论前两题只有行内代码格式；页面 innerText 会去掉反引号，因此按同样方式比较文本。
function plainOptionText(text) {
  return text.replace(/`/g, '');
}

async function optionTexts(page, id) {
  return (await page.locator(`form.question-form[data-question-id="${id}"] .option .option-text`).allInnerTexts()).map(compact);
}

async function clickOption(page, id, label) {
  const input = page.locator(`form.question-form[data-question-id="${id}"] .option input[name="choice"][value="${label}"]`);
  await input.locator('xpath=ancestor::label').click();
}

async function submit(page, id) {
  await page.locator(`form.question-form[data-question-id="${id}"] button[type="submit"]`).click();
}

async function readProgress(page) {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, progressKey);
}

async function waitForQuestion(page, id) {
  const { slotLabel, slotTotal } = locateItemForQuestion(id);
  await page.waitForFunction(({ label, total, qid }) => {
    const line = document.querySelector('.toolbar-line');
    return Boolean(line)
      && line.textContent.replace(/\s+/g, ' ').includes(`第 ${label} / ${total} 题`)
      && Boolean(document.querySelector(`[data-question-id="${qid}"]`))
      && Boolean(document.querySelector(`form.question-form[data-question-id="${qid}"]`));
  }, { label: slotLabel, total: slotTotal, qid: id });
}

async function goToQuestion(page, id) {
  const { index, subIndex } = locateItemForQuestion(id);
  await page.locator(`.nav-pill[data-action="go-question"][data-index="${index}"][data-sub-index="${subIndex}"]`).click();
  await waitForQuestion(page, id);
}

function check(condition, message) {
  assert.ok(condition, message);
}

async function run() {
  let browser;
  let page;
  const consoleErrors = [];
  try {
    if (cdpUrl) {
      browser = await chromium.connectOverCDP(cdpUrl);
      const context = browser.contexts()[0];
      check(context, 'CDP 浏览器没有可用上下文');
      page = await context.newPage();
    } else {
      const executablePath = edgeExecutable();
      check(executablePath, '没有找到 Edge；请设置 E2E_EDGE_PATH，或通过 E2E_CDP_URL 提供浏览器');
      browser = await chromium.launch({ executablePath, headless: true });
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN' });
      page = await context.newPage();
    }
    page.setDefaultTimeout(8000);
    await page.setViewportSize({ width: 1440, height: 1000 });
    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      }
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    // 1. 首页与章节导航
    await page.goto(baseUrl);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.locator('#hero-heading').waitFor();
    check((await bodyText(page, '#hero-heading')).includes('题库网站'), '首页主标题没有显示');
    check((await page.title()) === '徐木弦 Minecraft 原版技术性开发教程 ● 题库网站', '浏览器标题没有显示新的题库网站名称');
    check((await bodyText(page, '.brand')).includes('徐木弦 Minecraft 原版技术性开发教程 ● 题库网站'), '网站标题没有显示在顶栏');
    const heroText = await bodyText(page, '.hero-copy');
    check(heroText.includes('配套网站') && heroText.includes('命令、数据包、资源包') && heroText.includes('原版开发有关'), '首页没有显示教程配套说明');
    check(!heroText.includes('把题做一遍') && !heroText.includes('PUBLIC QUESTION BANK') && !(await bodyText(page, '.topbar')).includes('公开题库'), '旧版首页宣传文案没有移除');
    check((await page.locator('.topbar-link').getAttribute('href')) === 'https://github.com/xu-mu-xian/Minecraft-Vanilla-Techincal-Development-Tutorial', '顶栏教程链接不正确');
    check((await page.locator('.hero .lead a').getAttribute('href')) === 'https://github.com/xu-mu-xian/Minecraft-Vanilla-Techincal-Development-Tutorial', '首页说明里的教程链接不正确');
    check((await bodyText(page, '#featured-function-title')) === 'check_neighbours.mcfunction', '首页没有展示真实数据包函数');
    const featuredCode = await page.locator('.build-body').innerText();
    check(featuredCode.includes('execute if score #parent_tile_index pipes.var = #neighbour_tile_index pipes.var run return fail'), '真实函数内容没有显示');
    check(featuredCode.includes('execute if score #neighbour_tile_state pipes.var matches 1 run function pipes:operation/tarjan/dfs/flood'), '真实函数内容不完整');
    check(!featuredCode.includes('npm run build') && !featuredCode.includes('build.log'), '旧的构建日志代码块仍留在首页');
    check((await page.locator('.chapter-card').count()) === 19, '首页应该渲染 19 个章节');
    const statsBefore = squash(await bodyText(page, '.stat-strip'));
    check(statsBefore.includes('160道可练习题') && statsBefore.includes('19个章节') && statsBefore.includes('2种题型'), '首页概况统计不正确');
    check(statsBefore.includes('0/160本机已答·答对0'), '初始进度应为 0');
    check((await page.locator('.mode-card').count()) === 3, '首页应显示考试、随机掉落与分章节三种模式');
    const homeBody = await bodyText(page, 'body');
    check(!homeBody.includes('槽位') && !homeBody.includes('公共题库') && !homeBody.includes('纯静态前端框架') && !homeBody.includes('作答记录只保存在此浏览器'), '首页不应显示内部术语槽位或旧版页脚说明');
    check((await page.locator('footer.site-footer').count()) === 0, '首页不应再显示旧版页脚');
    const chapterTitles = ['绪论', '坐标', 'UUID与目标选择器', 'NBT格式', '文本组件与聊天类型', '存档格式', '记分板', '命令/execute', '纹理', '模型', '字体', '声音', '函数', '谓词', '进度', '配方', '魔咒', '杂项游戏内容定义格式', '自定义世界生成'];
    const chapterCards = await page.locator('.chapter-card').evaluateAll((cards) => cards.map((card) => ({
      tag: card.tagName,
      text: card.innerText.replace(/\s+/g, ''),
      label: card.getAttribute('aria-label') || '',
      number: card.getAttribute('data-chapter-number') || '',
      href: card.getAttribute('href') || '',
    })));
    check(chapterCards.every((card, index) => card.number === String(index + 1)), '每张章节卡片都应带与原书顺序一致的 data-chapter-number');
    check(chapterCards.every((card, index) => card.text.includes(`第${index + 1}章`) && card.text.includes(chapterTitles[index])), '19 张章节卡片的可见编号和标题应与原书顺序一致');
    check(chapterCards.every((card) => !/单选|简答|答对|可练习|题目待迁移|槽位|已答/.test(card.text)), '章节卡片应为简化形式，不显示题型统计、详细进度或旧标签');
    check(chapterCards[0].tag === 'A' && chapterCards[0].href.includes('#/practice/introduction') && chapterCards[0].text.includes('开始练习'), '绪论卡片应是带开始练习入口的链接');
    check(chapterCards[1].tag === 'A' && chapterCards[1].href.includes('#/practice/coordinates'), '坐标卡片应链接到第 2 章练习');
    check(chapterCards[13].tag === 'ARTICLE' && chapterCards[13].text.includes('暂无题目') && chapterCards[13].label.includes('第 14 章 谓词'), '原书暂无题目的第 14 章谓词应显示简洁的暂无题目状态');
    check((await page.locator('#clear-progress').isDisabled()), '没有进度时清除按钮应禁用');
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-home.png'), fullPage: true });
    console.log('✓ 首页与 19 个章节目录显示正常');

    // 2. 进入绪论；第 1 题是固定顺序的静态单选题
    await page.locator('.chapter-card[data-chapter-number="1"]').click();
    await page.waitForURL(/#\/practice\/introduction\?seed=.+/);
    await waitForQuestion(page, 'intro-001');
    let seed = await currentSeed(page);
    check(seed, '练习题地址中应该有随机种子');
    check((await bodyText(page, '.practice-head .eyebrow')).trim() === '第 1 章 · 分章节练习', '绪论练习页应显示和第 1 章对应的章节编号');
    check((await page.title()).includes('第 1 章 绪论 · 练习'), '绪论页面标题应包含第 1 章编号');
    check((await page.locator('.question-card .type-badge').innerText()).trim() === '单选题', '绪论第 1 题应为单选题');
    check((await page.locator('.question-card .meta-flag').count()) === 0, '第 1 题不应标记选项随机或数据随机');
    check(compact(await bodyText(page, '.question-author')) === '命题人：徐木弦', '每道题应显示命题人');
    check((await page.locator('.option').count()) === 4, '第 1 题应有 4 个选项');

    let expected = expectedQuestion('intro-001', seed);
    assert.deepEqual(await optionTexts(page, 'intro-001'), expected.options.map((option) => plainOptionText(option.text)));
    let correctLabels = expected.options.filter((option) => option.correct).map((option) => option.label);
    let wrongLabels = expected.options.filter((option) => !option.correct).map((option) => option.label);
    check(correctLabels.length === 1 && wrongLabels.length === 3, '第 1 题应有 1 个正确选项');
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-practice-single.png'), fullPage: true });

    // 3. 空提交、错误提交、即时判分、固定选项重做与正确提交
    await submit(page, 'intro-001');
    await page.locator('#form-error-intro-001').waitFor({ state: 'visible' });
    check((await bodyText(page, '#form-error-intro-001')) === '请先选择一个选项。', '空提交应提示选择选项');
    check((await readProgress(page)) === null, '空提交不应写入进度');
    await clickOption(page, 'intro-001', wrongLabels[0]);
    await submit(page, 'intro-001');
    await page.locator('#answer-feedback-intro-001').waitFor();
    check((await bodyText(page, '#answer-feedback-intro-001')).startsWith('回答错误'), '错误选项应判为回答错误');
    check((await page.locator('.option.is-correct').count()) === 1, '提交后应高亮 1 个正确选项');
    check((await page.locator('.option.is-wrong').count()) === 1, '提交后应标记选中的错误选项');
    check((await page.locator('.option input[name="choice"]').first().isDisabled()), '判分后选项应禁用');
    check((await bodyText(page, '.option.is-correct')).includes(plainOptionText(expected.options.find((option) => option.correct).text)), '正确选项的标签和文本应与当前种子一致');
    check((await bodyText(page, '.toolbar-line')).includes('已答 1 · 答对 0'), '错误作答后的进度应更新');
    await page.locator('#review-panel-intro-001').waitFor();
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-practice-feedback.png'), fullPage: true });
    let stored = await readProgress(page);
    assert.equal(stored.version, 1);
    assert.equal(stored.chapters[chapterId].questions.length, 1);
    assert.equal(stored.chapters[chapterId].questions[0].id, 'intro-001');
    assert.equal(stored.chapters[chapterId].questions[0].status, 'incorrect');
    assert.equal(stored.chapters[chapterId].questions[0].seed, seed);

    const oldSeed = seed;
    await page.locator('[data-action="retry"]').first().click();
    await waitForSeedChange(page, oldSeed);
    seed = await currentSeed(page);
    await waitForQuestion(page, 'intro-001');
    check((await page.locator('.option.is-graded').count()) === 0, '重做后应恢复为未判分样式');
    check(!(await page.locator('.option input[name="choice"]').first().isDisabled()), '重做后选项应重新可选');
    expected = expectedQuestion('intro-001', seed);
    assert.deepEqual(await optionTexts(page, 'intro-001'), expected.options.map((option) => plainOptionText(option.text)));
    check((await page.locator('.question-card .meta-flag').count()) === 0, '换种子不应给固定顺序题加上选项随机标记');
    correctLabels = expected.options.filter((option) => option.correct).map((option) => option.label);
    await clickOption(page, 'intro-001', correctLabels[0]);
    await submit(page, 'intro-001');
    await page.locator('#answer-feedback-intro-001').waitFor();
    check((await bodyText(page, '#answer-feedback-intro-001')).startsWith('回答正确'), '正确选项应判为回答正确');
    check((await bodyText(page, '.toolbar-line')).includes('已答 1 · 答对 1'), '正确作答后的进度应更新');
    stored = await readProgress(page);
    assert.equal(stored.chapters[chapterId].questions[0].status, 'correct');
    assert.equal(stored.chapters[chapterId].questions[0].seed, seed);

    // 4. 刷新后仍能恢复作答和解析
    await page.reload();
    await waitForQuestion(page, 'intro-001');
    await page.locator('#answer-feedback-intro-001').waitFor();
    check((await bodyText(page, '#answer-feedback-intro-001')).startsWith('回答正确'), '刷新后应恢复已判分状态');
    check((await page.locator('.option.is-graded').count()) === 4, '刷新后应恢复已判分的选项');
    check((await currentSeed(page)) === seed, '刷新后地址中的种子应保留');
    console.log('✓ 固定顺序单选：空提交、判分、重做、刷新恢复均正常');

    // 5. 回首页检查章节进度；再进入第 2 题验证选项随机
    await page.locator('a.back-link').click();
    await page.locator('#hero-heading').waitFor();
    const chapterOneCard = page.locator('.chapter-card[data-chapter-number="1"]');
    check((await chapterOneCard.getAttribute('aria-label')).includes('已答 1 / 74') && compact(await chapterOneCard.innerText()).includes('继续练习'), '章节卡片应保留无障碍进度并可继续练习');
    await chapterOneCard.click();
    await page.waitForURL(/#\/practice\/introduction\?seed=.+/);
    await waitForQuestion(page, 'intro-001');
    check((await bodyText(page, '.toolbar-hint')).includes('当前题已作答，显示的是作答时种子'), '已作答题目应继续显示作答时的种子版本');
    check((await page.locator('.option.is-graded').count()) === 4, '重新进入练习应恢复已判分的题目');
    await goToQuestion(page, 'intro-002');
    check((await page.locator('.question-card .type-badge').innerText()).trim() === '单选题', '第 2 题应为单选题');
    check((await page.locator('.question-card .meta-flag').allInnerTexts()).map(compact).join('|') === '选项随机', '第 2 题应只标记选项随机');
    check((await page.locator('.question-card .meta-flag').allInnerTexts()).map(compact).includes('数据随机') === false, '当前迁移题目不应标记数据随机');
    seed = await currentSeed(page);
    expected = expectedQuestion('intro-002', seed);
    const firstOrder = await optionTexts(page, 'intro-002');
    assert.deepEqual(firstOrder, expected.options.map((option) => plainOptionText(option.text)));

    let changedOrder = firstOrder;
    for (let attempt = 0; attempt < 6 && changedOrder.join('|') === firstOrder.join('|'); attempt += 1) {
      const shuffleOldSeed = seed;
      await page.locator('#reseed-button').click();
      await waitForSeedChange(page, shuffleOldSeed);
      seed = await currentSeed(page);
      expected = expectedQuestion('intro-002', seed);
      const nextOrder = await optionTexts(page, 'intro-002');
      assert.deepEqual(nextOrder, expected.options.map((option) => plainOptionText(option.text)), '换种子后选项顺序应与当前种子一致');
      changedOrder = nextOrder;
    }
    check(changedOrder.join('|') !== firstOrder.join('|'), '连续换种子后选项顺序应发生变化');
    expected = expectedQuestion('intro-002', seed);
    correctLabels = expected.options.filter((option) => option.correct).map((option) => option.label);
    await clickOption(page, 'intro-002', correctLabels[0]);
    await submit(page, 'intro-002');
    await page.locator('#answer-feedback-intro-002').waitFor();
    check((await bodyText(page, '#answer-feedback-intro-002')).startsWith('回答正确'), '选项重排后按新标签提交应判为正确');
    check((await bodyText(page, '.toolbar-line')).includes('已答 2 · 答对 2'), '第 2 题答对后的进度应为已答 2、答对 2');
    console.log('✓ 选项随机：重排与期望一致，重排后按新标签判分正确');

    // 6. 简答题：不计分、保存答案与参考答案、可更新
    await goToQuestion(page, 'intro-062');
    check((await page.locator('.question-card .type-badge').innerText()).trim() === '简答题', '第 62 题应为简答题');
    await submit(page, 'intro-062');
    await page.locator('#form-error-intro-062').waitFor({ state: 'visible' });
    check((await bodyText(page, '#form-error-intro-062')) === '请先写下你的答案，再保存。', '简答空提交应提示填写答案');
    await page.locator('#essay-answer-intro-062').fill('1. 进度文件夹；2. 纹理文件夹。');
    await submit(page, 'intro-062');
    await page.locator('#reference-panel-intro-062').waitFor();
    check((await bodyText(page, '#answer-feedback-intro-062')).includes('本题不计分'), '简答题反馈应明确不计分');
    check((await bodyText(page, '#reference-panel-intro-062')).includes('obtain_armor.json') && (await bodyText(page, '#reference-panel-intro-062')).includes('minerable.json'), '简答题应显示参考答案和解析');
    check((await page.locator('#essay-answer-intro-062').inputValue()) === '1. 进度文件夹；2. 纹理文件夹。', '保存后应保留作答文本');
    await page.locator('#essay-answer-intro-062').fill('1. 进度文件夹；2. 纹理文件夹。补充：以上均为相对路径示例。');
    await submit(page, 'intro-062');
    await page.locator('#answer-feedback-intro-062').waitFor();
    check((await page.locator('#essay-answer-intro-062').inputValue()) === '1. 进度文件夹；2. 纹理文件夹。补充：以上均为相对路径示例。', '简答题应可修改并更新答案');
    check((await bodyText(page, '.toolbar-line')).includes('已答 3 · 答对 2'), '简答题应计入已答但不计入答对');
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-practice-essay.png'), fullPage: true });
    console.log('✓ 简答：空提交拦截、保存、参考答案展示、不计分与修改更新正常');

    // 7. 首页总进度、清除本机进度与 404/空章节
    await page.locator('a.back-link').click();
    await page.locator('#hero-heading').waitFor();
    const statsFull = squash(await bodyText(page, '.stat-strip'));
    check(statsFull.includes('3/160本机已答·答对2'), '首页总进度应为 3 / 160、答对 2');
    let dialogMessage = '';
    page.once('dialog', async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.accept();
    });
    await page.locator('#clear-progress').click();
    await page.waitForFunction(() => document.querySelector('.stat-strip')?.textContent.includes('0 / 160'));
    check(dialogMessage.includes('确定清除本机保存的全部作答记录吗'), '清除进度前应弹出确认对话框');
    check((await readProgress(page)) === null, '清除后 localStorage 中不应再有进度');
    check(await page.locator('#clear-progress').isDisabled(), '清除后按钮应禁用');
    assert.equal((await page.locator('.chapter-card[data-chapter-number="1"]').getAttribute('aria-label')).includes('已答'), false);
    console.log('✓ 本地进度：刷新恢复、首页汇总与确认清除正常');

    await page.goto(`${baseUrl}#/practice/coordinates`);
    await waitForQuestion(page, 'coord-001');
    check((await page.locator('.question-card .type-badge').innerText()).trim() === '单选题', '坐标第 1 题应为单选题');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/31题'), '坐标章节应显示 31 题');
    check((await bodyText(page, '.practice-head .eyebrow')).trim() === '第 2 章 · 分章节练习', '坐标练习页应显示第 2 章编号');
    await page.goto(`${baseUrl}#/practice/nbt-format`);
    await waitForQuestion(page, 'nbt-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1–2/2题'), 'NBT格式的 2 道小题应合并为一个材料页并占据题号 1–2');
    check((await page.locator('.material-card .material-question').count()) === 2, 'NBT 两道小题应在同一材料页中');
    check((await page.locator('[data-question-id="nbt-001"]').count()) === 1 && (await page.locator('[data-question-id="nbt-002"]').count()) === 1, 'NBT 两个小题都应出现在同页');
    await page.goto(`${baseUrl}#/practice/world-save-format`);
    await waitForQuestion(page, 'world-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/11题'), '存档格式章节应显示 11 题');
    await page.goto(`${baseUrl}#/practice/scoreboard`);
    await waitForQuestion(page, 'score-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/2题'), '记分板章节应显示 2 题');
    await page.goto(`${baseUrl}#/practice/execute`);
    await waitForQuestion(page, 'exec-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/6题'), '命令/execute 章节应显示 6 题');
    await page.goto(`${baseUrl}#/practice/textures`);
    await waitForQuestion(page, 'tex-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/1题'), '纹理章节应显示 1 题');
    await page.goto(`${baseUrl}#/practice/models`);
    await waitForQuestion(page, 'model-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/5题'), '模型章节应显示 5 题');
    await page.goto(`${baseUrl}#/practice/fonts`);
    await waitForQuestion(page, 'font-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1–3/4题'), '字体章节的首组材料应显示题号 1–3');
    check((await page.locator('.material-card .material-question').count()) === 3, '字体材料页应同时显示 3 道小题');
    check((await page.locator('[data-question-id="font-004"]').count()) === 0, '字体材料页不应把独立的第 4 题混入材料');
    await page.goto(`${baseUrl}#/practice/sounds`);
    await waitForQuestion(page, 'sound-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/2题'), '声音章节应显示 2 题');
    await page.goto(`${baseUrl}#/practice/functions`);
    await waitForQuestion(page, 'func-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/3题'), '函数章节应显示 3 题');
    await page.goto(`${baseUrl}#/practice/predicates`);
    await page.locator('.center-card').waitFor();
    check((await bodyText(page, '.center-card')).includes('这一章目前还没有题目'), '空章节应显示空状态');
    check((await bodyText(page, '.center-card .eyebrow')).includes('第 14 章 · 暂无题目'), '空章节页应显示第 14 章编号');
    await page.goto(`${baseUrl}#/practice/advancements`);
    await waitForQuestion(page, 'adv-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/2题'), '进度章节应显示 2 题');
    await page.goto(`${baseUrl}#/practice/recipes`);
    await waitForQuestion(page, 'recipe-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/1题'), '配方章节应显示 1 题');
    await page.goto(`${baseUrl}#/practice/enchantments`);
    await waitForQuestion(page, 'enchant-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/1题'), '魔咒章节应显示 1 题');
    await page.goto(`${baseUrl}#/practice/misc-content-formats`);
    await waitForQuestion(page, 'misc-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/5题'), '杂项游戏内容定义格式章节应显示 5 题');
    await page.goto(`${baseUrl}#/practice/world-generation`);
    await waitForQuestion(page, 'worldgen-001');
    check(compact(await bodyText(page, '.toolbar-line')).includes('第1/4题'), '自定义世界生成章节应显示 4 题');

    // 材料题：一组共用材料的小题在同一页作答；题号/计题/状态与单题重做分别处理
    await page.goto(`${baseUrl}#/practice/introduction`);
    await waitForQuestion(page, 'intro-043');
    let materialLine = compact(await bodyText(page, '.toolbar-line'));
    check(materialLine.includes('第43–44/74题') && materialLine.includes('本题共2题') && !materialLine.includes('槽位'), '材料题应按实际题号范围导航并显示包含的题目数量');
    const introNavNumbers = await page.locator('.question-nav .nav-number').allInnerTexts();
    check(introNavNumbers.length === 74 && introNavNumbers.every((value, position) => Number(value) === position + 1), '题目导航应按实际题号不重不漏地显示 1–74');
    check((await page.locator('.material-card').count()) === 1, '共用材料的题目块应只占一个顶层卡片');
    check((await page.locator('.material-card .material-question').count()) === 2, '两道小题应同时显示在同一道材料题内');
    check((await bodyText(page, '.material-card .type-hint')).includes('共2道小题') && !(await bodyText(page, '.material-card')).includes('槽位'), '材料题页面不应出现内部术语槽位');
    check(compact(await bodyText(page, '.material-card h2')) === '第 43 ~ 44 题', '材料题卡片标题应显示实际题号范围，与工具栏和题号导航一致');
    check((await page.locator('.material-card .question-author').count()) === 2 && (await page.locator('.material-card .question-author').allInnerTexts()).every((text) => text.trim() === '命题人：徐木弦'), '材料题中的每道小题都应显示命题人');
    check((await page.locator('#answer-feedback-intro-044').count()) === 0, '未作答的第二小题不应提前显示反馈');
    const materialItem = locateItemForQuestion('intro-043');
    assert.equal(materialItem.index, 42);
    assert.equal(materialItem.total, 71);
    const materialFirst = page.locator(`.nav-pill[data-action="go-question"][data-index="${materialItem.index}"][data-sub-index="0"]`);
    const materialSecond = page.locator(`.nav-pill[data-action="go-question"][data-index="${materialItem.index}"][data-sub-index="1"]`);
    check((await page.locator(`.nav-pill[data-action="go-question"][data-index="${materialItem.index}"]`).count()) === 2, '材料题导航应拆分为每个小题一个独立按钮');
    const firstMaterialLabel = await materialFirst.getAttribute('aria-label');
    const secondMaterialLabel = await materialSecond.getAttribute('aria-label');
    check(firstMaterialLabel.includes('第 43 题') && firstMaterialLabel.includes('材料题第 1 / 2 小题'), '第 43 题按钮应说明它是材料题第 1 小题');
    check(secondMaterialLabel.includes('第 44 题') && secondMaterialLabel.includes('材料题第 2 / 2 小题'), '第 44 题按钮应说明它是材料题第 2 小题');
    check((await materialFirst.locator('.nav-number').innerText()).trim() === '43' && (await materialSecond.locator('.nav-number').innerText()).trim() === '44', '材料题两个按钮应分别显示题号 43 和 44');
    check((await materialFirst.getAttribute('aria-current')) === 'true' && (await materialSecond.getAttribute('aria-current')) === null, '初始进入材料题时只有材料开头对应的第 43 题应处于当前状态');
    check((await page.locator('.nav-pill.is-material').count()) === 0, '材料题导航不应再使用跨列宽按钮');
    check(compact(await bodyText(page, '.question-nav-count')).includes('74 个题号'), '题目导航计数应为实际题号总数 74');
    let materialSeed = await currentSeed(page);
    for (const [step, qid] of ['intro-043', 'intro-044'].entries()) {
      const exp = expectedQuestion(qid, materialSeed);
      const labels = exp.options.filter((option) => option.correct).map((option) => option.label);
      check(labels.length === 1, `${qid} 应有 1 个正确项`);
      await clickOption(page, qid, labels[0]);
      await submit(page, qid);
      await page.locator(`#answer-feedback-${qid}`).waitFor();
      check((await bodyText(page, `#answer-feedback-${qid}`)).startsWith('回答正确'), `${qid} 应可独立判分`);
      materialLine = compact(await bodyText(page, '.toolbar-line'));
      check(materialLine.includes(`已答${step + 1}·答对${step + 1}`), `${qid} 作答后进度应累计`);
      if (step === 0) {
        check((await materialFirst.getAttribute('class')).includes('is-correct') && !(await materialSecond.getAttribute('class')).includes('is-correct') && (await materialSecond.getAttribute('aria-label')).includes('未作答'), '只答第 1 小题时应只高亮第 43 题按钮，第 44 题仍显示未作答');
        check((await page.locator('#answer-feedback-intro-044').count()) === 0, '答完第一小题不应自动判第二小题');
        check(!(await page.locator('form.question-form[data-question-id="intro-044"] input[name="choice"]').first().isDisabled()), '第二小题应保持可作答');
      }
    }
    materialLine = compact(await bodyText(page, '.toolbar-line'));
    check(materialLine.includes('已答2·答对2') && materialLine.includes('本章共74题'), '材料题全部答完后应按小题累计进度');
    check((await materialFirst.getAttribute('class')).includes('is-correct') && (await materialSecond.getAttribute('class')).includes('is-correct'), '材料题两个小题按钮应分别显示已答对');
    check((await materialSecond.getAttribute('aria-current')) === 'true' && (await materialFirst.getAttribute('aria-current')) === null, '刚答完第 2 小题后当前按钮应切换到第 44 题');
    check((await page.locator('.material-card .option.is-graded').count()) === 8, '两道小题的 8 个选项应全部呈现已判分状态');

    await page.reload();
    await waitForQuestion(page, 'intro-001');
    await goToQuestion(page, 'intro-043');
    check((await page.locator('#answer-feedback-intro-043').count()) === 1 && (await page.locator('#answer-feedback-intro-044').count()) === 1, '刷新应恢复同页两道小题的作答状态');
    await page.evaluate(() => window.scrollTo(0, 0));
    await materialSecond.click();
    await page.waitForFunction(() => {
      const target = document.querySelector('.material-question[data-question-id="intro-044"]');
      const top = target?.getBoundingClientRect().top ?? -1;
      // 最后一小题下方的页面内容不足以把它顶到页面最上方，
      // 浏览器会停在这个滚动极限；只要小题已滚入视野上部即可。
      return top >= 60 && top <= window.innerHeight - 120;
    });
    check((await materialSecond.getAttribute('aria-current')) === 'true' && (await materialFirst.getAttribute('aria-current')) === null, '点击第 44 题导航应高亮第 2 小题按钮');
    await page.evaluate(() => window.scrollTo(0, 0));
    await materialFirst.click();
    await page.waitForFunction(() => {
      const target = document.querySelector('.material-card');
      const top = target?.getBoundingClientRect().top ?? -1;
      return top >= 60 && top <= 220;
    });
    check((await materialFirst.getAttribute('aria-current')) === 'true' && (await materialSecond.getAttribute('aria-current')) === null, '点击第 43 题导航应回到材料题开头并高亮第 1 小题按钮');

    await goToQuestion(page, 'intro-057');
    check((await page.locator('.material-card .material-question').count()) === 2, '另一组材料题应同页显示两道小题');
    materialSeed = await currentSeed(page);
    const partialExpected = expectedQuestion('intro-057', materialSeed);
    const partialLabel = partialExpected.options.find((option) => option.correct).label;
    await clickOption(page, 'intro-057', partialLabel);
    await submit(page, 'intro-057');
    await page.locator('#answer-feedback-intro-057').waitFor();
    check((await page.locator('#answer-feedback-intro-058').count()) === 0, '只答一小题时另一小题应仍未作答');
    const partialItem = locateItemForQuestion('intro-057');
    const partialFirst = page.locator(`.nav-pill[data-action="go-question"][data-index="${partialItem.index}"][data-sub-index="0"]`);
    const partialSecond = page.locator(`.nav-pill[data-action="go-question"][data-index="${partialItem.index}"][data-sub-index="1"]`);
    check((await partialFirst.getAttribute('class')).includes('is-correct') && !(await partialSecond.getAttribute('class')).includes('is-correct') && (await partialSecond.getAttribute('aria-label')).includes('未作答'), '只答材料题第 1 小题后应只高亮对应按钮，第 2 小题仍为未作答');
    stored = await readProgress(page);
    assert.deepEqual(stored.chapters.introduction.questions.map((record) => record.id).sort(), ['intro-043', 'intro-044', 'intro-057']);
    await partialFirst.click();
    await waitForQuestion(page, 'intro-057');
    const beforeRetrySeed = await currentSeed(page);
    await page.locator('[data-question-id="intro-057"] [data-action="retry"]').click();
    await waitForSeedChange(page, beforeRetrySeed);
    await waitForQuestion(page, 'intro-057');
    check((await page.locator('#answer-feedback-intro-057').count()) === 0 && (await page.locator('#answer-feedback-intro-058').count()) === 0, '重做一小题不应影响其他大题或其他小题');
    check(!(await partialFirst.getAttribute('class')).includes('is-correct') && !(await partialSecond.getAttribute('class')).includes('is-correct'), '清除唯一已答小题后两个导航按钮都不应再显示已答对');
    stored = await readProgress(page);
    assert.deepEqual(stored.chapters.introduction.questions.map((record) => record.id).sort(), ['intro-043', 'intro-044']);
    console.log('✓ 材料题：共用材料同页展示、计题统计、分小题判分、部分完成状态与单小题重做正常');

    await page.goto(`${baseUrl}#/does-not-exist`);
    await page.locator('.center-card').waitFor();
    check((await bodyText(page, '.center-card')).includes('这个页面不存在'), '未知路由应显示 404 状态');
    console.log('✓ 空章节与 404 状态页正常');

    // 8. 移动端布局无横向溢出
    await page.goto(baseUrl);
    await page.locator('#hero-heading').waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => document.documentElement.clientWidth === 390);
    let overflow = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    check(overflow.scroll <= overflow.client + 1, `移动端首页横向溢出：${JSON.stringify(overflow)}`);
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-home-mobile.png'), fullPage: true });
    await page.locator('.chapter-card[data-chapter-number="1"]').click();
    await page.waitForURL(/#\/practice\/introduction\?seed=.+/);
    await waitForQuestion(page, 'intro-001');
    await page.waitForFunction(() => document.documentElement.clientWidth === 390);
    overflow = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    check(overflow.scroll <= overflow.client + 1, `移动端练习页横向溢出：${JSON.stringify(overflow)}`);
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-practice-mobile.png'), fullPage: true });
    console.log('✓ 390px 移动端首页与练习页无横向溢出');

    assert.deepEqual(consoleErrors, [], '浏览器控制台不应出现错误');
    console.log(`E2E 全部通过：首页、固定/随机选项单选、简答、本地进度、状态页、移动端布局。截图位于 ${artifactsDir}`);
  } catch (error) {
    if (page) {
      await page.screenshot({ path: path.join(artifactsDir, 'e2e-failure.png'), fullPage: true }).catch(() => {});
    }
    throw error;
  } finally {
    if (page) {
      await page.close().catch(() => {});
    }
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

try {
  await run();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}

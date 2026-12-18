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
const chapterId = 'sample-foundations';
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

function expectedQuestion(questionId, seed) {
  const question = chapterQuestions.find((item) => item.id === questionId);
  assert.ok(question, `找不到题目 ${questionId}`);
  return instantiateQuestion(question, { generators, seed });
}

async function optionTexts(page) {
  return (await page.locator('.option .option-text').allInnerTexts()).map(compact);
}

async function clickOption(page, label) {
  const input = page.locator(`.option input[name="choice"][value="${label}"]`);
  await input.locator('xpath=ancestor::label').click();
}

async function submit(page) {
  await page.locator('#answer-form button[type="submit"]').click();
}

async function readProgress(page) {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, progressKey);
}

async function waitForQuestionTitle(page, title) {
  await page.locator('.question-card h2').filter({ hasText: title }).waitFor();
}

async function check(condition, message) {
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
    check((await bodyText(page, '#hero-heading')).includes('把题做一遍'), '首页主标题没有显示');
    check((await page.locator('.chapter-card').count()) === 3, '首页应该渲染 3 个章节');
    const statsBefore = squash(await bodyText(page, '.stat-strip'));
    check(statsBefore.includes('5道示例题') && statsBefore.includes('3个章节') && statsBefore.includes('4种题型'), '首页概况统计不正确');
    check(statsBefore.includes('0/5本机已答·答对0'), '初始进度应为 0');
    check((await page.locator('.chapter-card').nth(1).locator('text=题目待迁移').count()) > 0, '空章节应显示“题目待迁移”');
    check((await page.locator('#clear-progress').isDisabled()), '没有进度时清除按钮应禁用');
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-home.png'), fullPage: true });
    console.log('✓ 首页与章节目录显示正常');

    // 2. 进入第一章练习，地址中自动写入随机种子
    await page.locator('.chapter-card').first().locator('a.button.primary').click();
    await page.waitForURL(/#\/practice\/sample-foundations\?seed=.+/);
    await waitForQuestionTitle(page, 'pack.mcmeta 的作用');
    let seed = await currentSeed(page);
    check(seed, '练习题地址中应该有随机种子');
    check((await page.locator('.question-card .type-badge').innerText()).trim() === '单选题', '第 1 题应为单选题');
    check((await page.locator('.meta-flag').allInnerTexts()).map(compact).includes('选项随机'), '第 1 题应标记选项随机');
    check((await page.locator('.option').count()) === 4, '第 1 题应有 4 个选项');

    let expected = expectedQuestion('sample-pack-mcmeta', seed);
    assert.deepEqual(await optionTexts(page), expected.options.map((option) => compact(option.text)));
    let correctLabels = expected.options.filter((option) => option.correct).map((option) => option.label);
    let wrongLabels = expected.options.filter((option) => !option.correct).map((option) => option.label);
    check(correctLabels.length === 1 && wrongLabels.length === 3, '第 1 题应有 1 个正确选项');
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-practice-single.png'), fullPage: true });

    // 3. 空提交、错误提交、即时判分、重做与正确提交
    await submit(page);
    await page.locator('#form-error').waitFor({ state: 'visible' });
    check((await bodyText(page, '#form-error')) === '请先选择一个选项。', '空提交应提示选择选项');
    check((await readProgress(page)) === null, '空提交不应写入进度');
    await clickOption(page, wrongLabels[0]);
    await submit(page);
    await page.locator('#answer-feedback').waitFor();
    check((await bodyText(page, '#answer-feedback')).startsWith('回答错误'), '错误选项应判为回答错误');
    check((await page.locator('.option.is-correct').count()) === 1, '提交后应高亮 1 个正确选项');
    check((await page.locator('.option.is-wrong').count()) === 1, '提交后应标记选中的错误选项');
    check((await page.locator('.option input[name="choice"]').first().isDisabled()), '判分后选项应禁用');
    check((await bodyText(page, '.option.is-correct')).includes(expected.options.find((option) => option.correct).text.replace(/`/g, '')), '正确选项的标签和文本应与当前种子一致');
    check((await bodyText(page, '.toolbar-line')).includes('已答 1 · 答对 0'), '错误作答后的进度应更新');
    await page.locator('#review-panel').waitFor();
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-practice-feedback.png'), fullPage: true });
    let stored = await readProgress(page);
    assert.equal(stored.version, 1);
    assert.equal(stored.chapters[chapterId].questions.length, 1);
    assert.equal(stored.chapters[chapterId].questions[0].status, 'incorrect');
    assert.equal(stored.chapters[chapterId].questions[0].seed, seed);

    const oldSeed = seed;
    await page.locator('[data-action="retry"]').first().click();
    await waitForSeedChange(page, oldSeed);
    seed = await currentSeed(page);
    check((await page.locator('.option.is-graded').count()) === 0, '重做后应恢复为未判分样式');
    check(!(await page.locator('.option input[name="choice"]').first().isDisabled()), '重做后选项应重新可选');
    expected = expectedQuestion('sample-pack-mcmeta', seed);
    assert.deepEqual(await optionTexts(page), expected.options.map((option) => compact(option.text)));
    correctLabels = expected.options.filter((option) => option.correct).map((option) => option.label);
    await clickOption(page, correctLabels[0]);
    await submit(page);
    await page.locator('#answer-feedback').waitFor();
    check((await bodyText(page, '#answer-feedback')).startsWith('回答正确'), '正确选项应判为回答正确');
    check((await bodyText(page, '.toolbar-line')).includes('已答 1 · 答对 1'), '正确作答后的进度应更新');
    stored = await readProgress(page);
    assert.equal(stored.chapters[chapterId].questions[0].status, 'correct');
    assert.equal(stored.chapters[chapterId].questions[0].seed, seed);

    // 4. 刷新后仍能恢复作答和解析
    await page.reload();
    await waitForQuestionTitle(page, 'pack.mcmeta 的作用');
    await page.locator('#answer-feedback').waitFor();
    check((await bodyText(page, '#answer-feedback')).startsWith('回答正确'), '刷新后应恢复已判分状态');
    check((await page.locator('.option.is-graded').count()) === 4, '刷新后应恢复已判分的选项');
    check((await currentSeed(page)) === seed, '刷新后地址中的种子应保留');
    console.log('✓ 单选：空提交、选项随机、判分、重做、刷新恢复均正常');

    // 5. 回首页检查章节进度，再进入第二章验证固定顺序题不被打乱
    await page.locator('a.back-link').click();
    await page.locator('#hero-heading').waitFor();
    check(compact(await page.locator('.chapter-card').first().innerText()).includes('已答 1 / 5 · 答对 1'), '首页应显示保存的章节进度');

    await page.locator('.chapter-card').first().locator('a.button.primary').click();
    await page.waitForURL(/#\/practice\/sample-foundations\?seed=.+/);
    await waitForQuestionTitle(page, 'pack.mcmeta 的作用');
    check((await bodyText(page, '.toolbar-hint')).includes('当前题已作答，显示的是作答时种子'), '已作答题目应继续显示作答时的种子版本');
    check((await page.locator('.option.is-graded').count()) === 4, '重新进入练习应恢复已判分的题目');
    await page.locator('[data-action="go-question"][data-index="1"]').click();
    await waitForQuestionTitle(page, '可以省略 pack.mcmeta 吗');
    check((await page.locator('.question-card .type-badge').innerText()).trim() === '判断题', '第 2 题应为判断题');
    check((await page.locator('.question-card .meta-flag').count()) === 0, '顺序有意义的判断题不应标记随机选项');
    const fixedOrderBefore = await optionTexts(page);
    const fixedSeedBefore = await currentSeed(page);
    await page.locator('#reseed-button').click();
    await waitForSeedChange(page, fixedSeedBefore);
    assert.deepEqual(await optionTexts(page), fixedOrderBefore, '关闭选项随机后，换种子不应改变选项顺序');
    console.log('✓ 判断题：顺序语义相关时保持选项固定，换种子不重排');

    if ((await page.locator('.question-card h2').innerText()).trim() !== '数据包与资源包的目录') {
      await page.locator('[data-action="go-question"][data-index="2"]').click();
    }
    await waitForQuestionTitle(page, '数据包与资源包的目录');
    seed = await currentSeed(page);
    expected = expectedQuestion('sample-pack-layout', seed);
    correctLabels = expected.options.filter((option) => option.correct).map((option) => option.label);
    wrongLabels = expected.options.filter((option) => !option.correct).map((option) => option.label);
    check(correctLabels.length === 3 && wrongLabels.length === 1, '第 3 题应有 3 个正确选项');
    await clickOption(page, correctLabels[0]);
    await submit(page);
    await page.locator('#answer-feedback').waitFor();
    check((await bodyText(page, '#answer-feedback')).startsWith('回答错误'), '多选只选一个正确项应判错');
    check((await page.locator('.option.is-correct').count()) === 3, '多选判分后应高亮 3 个正确选项');

    const multiOldSeed = seed;
    await page.locator('[data-action="retry"]').first().click();
    await waitForSeedChange(page, multiOldSeed);
    seed = await currentSeed(page);
    expected = expectedQuestion('sample-pack-layout', seed);
    correctLabels = expected.options.filter((option) => option.correct).map((option) => option.label);
    for (const label of correctLabels) {
      await clickOption(page, label);
    }
    await submit(page);
    await page.locator('#answer-feedback').waitFor();
    check((await bodyText(page, '#answer-feedback')).startsWith('回答正确'), '多选全部选对且不选错应判对');
    console.log('✓ 多选：少选判错，全部选对判对，选项重排后按标签重新判分');

    // 6. 简答题：不计分、保存答案与参考答案、可更新
    await page.locator('[data-action="go-question"][data-index="3"]').click();
    await waitForQuestionTitle(page, 'pack.mcmeta 至少要告诉游戏什么');
    check((await page.locator('.question-card .type-badge').innerText()).trim() === '简答题', '第 4 题应为简答题');
    await submit(page);
    await page.locator('#form-error').waitFor({ state: 'visible' });
    check((await bodyText(page, '#form-error')) === '请先写下你的答案，再保存。', '简答空提交应提示填写答案');
    await page.locator('#essay-answer').fill('描述信息，以及兼容的数据包格式版本信息。');
    await submit(page);
    await page.locator('#reference-panel').waitFor();
    check((await bodyText(page, '#answer-feedback')).includes('本题不计分'), '简答题反馈应明确不计分');
    check((await bodyText(page, '#reference-panel')).includes('描述信息') && (await bodyText(page, '#reference-panel')).includes('min_format'), '简答题应显示参考答案和解析');
    check((await page.locator('#essay-answer').inputValue()) === '描述信息，以及兼容的数据包格式版本信息。', '保存后应保留作答文本');
    await page.locator('#essay-answer').fill('补充：还包括数据包列表里展示的名称。');
    await page.locator('#answer-form button[type="submit"]').click();
    await page.locator('#answer-feedback').waitFor();
    check((await page.locator('#essay-answer').inputValue()) === '补充：还包括数据包列表里展示的名称。', '简答题应可修改并更新答案');
    check((await bodyText(page, '.toolbar-line')).includes('已答 3 · 答对 3'), '简答题应计入已答但不计入答对');
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-practice-essay.png'), fullPage: true });
    console.log('✓ 简答：空提交拦截、保存、参考答案展示、不计分与修改更新正常');

    // 7. 数据随机题：换种子后题干、选项、答案同步变化
    await page.locator('[data-action="go-question"][data-index="4"]').click();
    await waitForQuestionTitle(page, '循环装置的等待刻数');
    check((await page.locator('.meta-flag').allInnerTexts()).map(compact).join('|') === '选项随机|数据随机', '第 5 题应同时标记选项随机与数据随机');
    seed = await currentSeed(page);
    expected = expectedQuestion('sample-loop-waits', seed);
    let stemBefore = await bodyText(page, '.question-stem');
    let stemAfter = stemBefore;
    for (let attempt = 0; attempt < 4 && stemAfter === stemBefore; attempt += 1) {
      const dataOldSeed = seed;
      await page.locator('#reseed-button').click();
      await waitForSeedChange(page, dataOldSeed);
      seed = await currentSeed(page);
      expected = expectedQuestion('sample-loop-waits', seed);
      stemAfter = await bodyText(page, '.question-stem');
    }
    const textsAfter = await optionTexts(page);
    assert.notEqual(stemAfter, stemBefore, '换种子后随机数据题的题干应变化');
    assert.equal(stemAfter, compact(expected.prompt));
    const correctIndex = expected.options.findIndex((option) => option.correct);
    assert.equal(textsAfter[correctIndex], compact(expected.options[correctIndex].text));
    const answerText = textsAfter[correctIndex];
    const loopMatch = expected.prompt.match(/等待 (\d+) 游戏刻.*?到第 (\d+) 次输出结束/s);
    const loopAnswer = Number(loopMatch[1]) * (Number(loopMatch[2]) - 1);
    check(answerText === String(loopAnswer), '数据随机后正确答案应与新题干的间隔、次数一致');
    check(stemAfter.includes(loopMatch[1]) && stemAfter.includes(loopMatch[2]), '新题干应包含新生成的间隔与次数');
    const dataCorrectLabel = expected.options[correctIndex].label;
    await clickOption(page, dataCorrectLabel);
    await submit(page);
    await page.locator('#answer-feedback').waitFor();
    check((await bodyText(page, '#answer-feedback')).startsWith('回答正确'), '数据随机题应按新数据的答案判分');
    check((await bodyText(page, '.toolbar-line')).includes('已答 5 · 答对 4'), '全部作答后的章节进度应为已答 5、答对 4');
    console.log('✓ 数据随机：换种子后题干、选项、正确答案与判分同步');

    // 8. 首页总进度、清除本机进度与 404/空章节
    await page.locator('a.back-link').click();
    await page.locator('#hero-heading').waitFor();
    const statsFull = squash(await bodyText(page, '.stat-strip'));
    check(statsFull.includes('5/5本机已答·答对4'), '首页总进度应为 5 / 5、答对 4');
    let dialogMessage = '';
    page.once('dialog', async (dialog) => {
      dialogMessage = dialog.message();
      await dialog.accept();
    });
    await page.locator('#clear-progress').click();
    await page.waitForFunction(() => document.querySelector('.stat-strip')?.textContent.includes('0 / 5'));
    check(dialogMessage.includes('确定清除本机保存的全部作答记录吗'), '清除进度前应弹出确认对话框');
    check((await readProgress(page)) === null, '清除后 localStorage 中不应再有进度');
    check(await page.locator('#clear-progress').isDisabled(), '清除后按钮应禁用');
    assert.equal((await page.locator('.chapter-card').first().innerText()).includes('已答 1 / 5'), false);
    console.log('✓ 本地进度：刷新恢复、首页汇总与确认清除正常');

    await page.goto(`${baseUrl}#/practice/datapack-and-resourcepack`);
    await page.locator('.center-card').waitFor();
    check((await bodyText(page, '.center-card')).includes('这一章目前还没有题目'), '空章节应显示空状态');
    await page.goto(`${baseUrl}#/does-not-exist`);
    await page.locator('.center-card').waitFor();
    check((await bodyText(page, '.center-card')).includes('这个页面不存在'), '未知路由应显示 404 状态');
    console.log('✓ 空章节与 404 状态页正常');

    // 9. 移动端布局无横向溢出
    await page.goto(baseUrl);
    await page.locator('#hero-heading').waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => document.documentElement.clientWidth === 390);
    let overflow = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    check(overflow.scroll <= overflow.client + 1, `移动端首页横向溢出：${JSON.stringify(overflow)}`);
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-home-mobile.png'), fullPage: true });
    await page.locator('.chapter-card').first().locator('a.button.primary').click();
    await page.waitForURL(/#\/practice\/sample-foundations\?seed=.+/);
    await waitForQuestionTitle(page, 'pack.mcmeta 的作用');
    await page.waitForFunction(() => document.documentElement.clientWidth === 390);
    overflow = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    check(overflow.scroll <= overflow.client + 1, `移动端练习页横向溢出：${JSON.stringify(overflow)}`);
    await page.screenshot({ path: path.join(artifactsDir, 'e2e-practice-mobile.png'), fullPage: true });
    console.log('✓ 390px 移动端首页与练习页无横向溢出');

    assert.deepEqual(consoleErrors, [], '浏览器控制台不应出现错误');
    console.log(`E2E 全部通过：首页、单选、判断、多选、简答、数据随机、本地进度、状态页、移动端布局。截图位于 ${artifactsDir}`);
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

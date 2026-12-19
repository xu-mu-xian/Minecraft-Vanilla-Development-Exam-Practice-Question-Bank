import { generators } from '../.generated/generators.js';
import { instantiateQuestion } from './core/engine.js';
import {
  PROGRESS_KEY,
  activeRecord,
  createEmptyProgress,
  createProgressStore,
  deleteRecord,
  setRecord,
  summarizeChapter,
} from './core/progress.js';
import { escapeHtml as esc } from './core/random.js';
import {
  EXAM_RULES,
  RANDOM_RULES,
  buildRandomHash,
  drawExam,
  drawRandom,
  normalizeRandomRequest,
} from './core/modes.js';
import { renderMarkdown } from './markdown.js';
import { FEATURED_FUNCTION } from './featured-function.js';

const TYPE_META = {
  single: { label: '单选题', hint: '' },
  multiple: { label: '多选题', hint: '全部选对才得分' },
  true_false: { label: '判断题', hint: '' },
  essay: { label: '简答题', hint: '不计分 · 提交后显示参考答案' },
};
const TYPE_ORDER = ['single', 'multiple', 'true_false', 'essay'];
const STATUS_GLYPH = { correct: '✓', incorrect: '×', ungraded: '–' };
const STATUS_TEXT = { correct: '已答对', incorrect: '已答错', ungraded: '已作答，不计分' };
const ACCENTS = ['green', 'ochre', 'blue', 'plum'];
const DEFAULT_SITE_TITLE = '徐木弦 Minecraft 原版技术性开发教程 ● 题库网站';
const TUTORIAL_URL = 'https://github.com/xu-mu-xian/Minecraft-Vanilla-Techincal-Development-Tutorial';
const EXAM_ATTEMPTS_KEY = 'mcvd-practice-exam-attempts-v1';

const appRoot = document.querySelector('#app');

let bank = null;
let questionById = new Map();
let progressStore = null;
let progress = createEmptyProgress();
let session = null;
let toastTimer = null;
let examAttempts = loadExamAttempts();

function siteName() {
  return bank?.course.title || DEFAULT_SITE_TITLE;
}

function setTitle(part = '') {
  document.title = part ? `${part} · ${siteName()}` : siteName();
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function topbar() {
  const title = siteName();
  return `<header class="topbar">
    <div class="topbar-inner page-container">
      <a class="brand" href="#/" aria-label="${esc(title)} 首页">
        <span class="brand-mark" aria-hidden="true"></span>
        <span class="brand-title">${esc(title)}</span>
      </a>
      <a class="topbar-link" href="${TUTORIAL_URL}" target="_blank" rel="noopener noreferrer">配套教程 <span aria-hidden="true">↗</span></a>
    </div>
  </header>`;
}

function renderFeaturedFunction() {
  const lines = FEATURED_FUNCTION.code.split('\n');
  return lines.map((line, index) => {
    const number = String(index + 1).padStart(2, '0');
    let content = esc(line);
    if (line.trimStart().startsWith('#')) {
      content = `<span class="fn-comment">${content}</span>`;
    } else {
      const match = line.match(/^(\s*)([a-z]+)([\s\S]*)$/);
      if (match) {
        content = `${match[1]}<span class="fn-keyword">${esc(match[2])}</span>${esc(match[3])}`;
      }
    }
    return `<span class="fn-line"><span class="fn-lineno" aria-hidden="true">${number}</span><span class="fn-text">${content || ' '}</span></span>`;
  }).join('');
}

function footer() {
  return `<footer class="site-footer">
    <div class="page-container footer-inner">
      <span>纯静态前端框架 · 无需登录</span>
      <span>作答记录只保存在此浏览器</span>
    </div>
  </footer>`;
}

function frame(content, mainClass = '') {
  return `${topbar()}
    <main id="main-content" class="page-container ${mainClass}">
      ${content}
    </main>
    ${footer()}
    <div id="toast-region" class="toast-region" aria-live="polite" aria-atomic="true"></div>`;
}

function notify(message, tone = 'info') {
  const region = appRoot.querySelector('#toast-region');
  if (!region) {
    return;
  }
  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  region.replaceChildren();
  const toast = document.createElement('div');
  toast.className = `toast ${tone}`;
  toast.textContent = message;
  region.append(toast);
  toastTimer = setTimeout(() => {
    if (toast.isConnected) {
      toast.remove();
    }
  }, 4600);
}

function emptyExamAttempts() {
  return { version: 1, attempts: {} };
}

function loadExamAttempts() {
  try {
    const raw = window.localStorage.getItem(EXAM_ATTEMPTS_KEY);
    if (!raw) {
      return emptyExamAttempts();
    }
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || typeof parsed.attempts !== 'object' || parsed.attempts === null) {
      return emptyExamAttempts();
    }
    const attempts = {};
    for (const [scope, attempt] of Object.entries(parsed.attempts)) {
      if (!attempt || typeof attempt !== 'object' || typeof attempt.responses !== 'object' || attempt.responses === null) {
        continue;
      }
      const responses = {};
      for (const [questionId, response] of Object.entries(attempt.responses)) {
        if (!response || typeof response !== 'object') {
          continue;
        }
        responses[questionId] = {
          selected: Array.isArray(response.selected) ? response.selected.filter((label) => typeof label === 'string') : [],
          answer: typeof response.answer === 'string' ? response.answer : '',
        };
      }
      attempts[scope] = { submitted: Boolean(attempt.submitted), responses };
    }
    return { version: 1, attempts };
  } catch {
    return emptyExamAttempts();
  }
}

function saveExamAttempts() {
  try {
    window.localStorage.setItem(EXAM_ATTEMPTS_KEY, JSON.stringify(examAttempts));
    return true;
  } catch {
    return false;
  }
}

function ensureExamAttempt(scope) {
  if (!Object.hasOwn(examAttempts.attempts, scope)) {
    examAttempts.attempts[scope] = { submitted: false, responses: {} };
  }
  return examAttempts.attempts[scope];
}

function clearExamAttempts() {
  examAttempts = emptyExamAttempts();
  try {
    window.localStorage.removeItem(EXAM_ATTEMPTS_KEY);
  } catch {
    // Local storage may be unavailable; nothing else to clean up.
  }
}

function hasAnyRecords() {
  return Object.values(progress.chapters ?? {}).some((entry) => Array.isArray(entry.questions) && entry.questions.length > 0);
}

function chapterQuestions(chapterId) {
  return bank.questions.filter((question) => question.chapter === chapterId);
}

function chapterItems(chapterId) {
  return bank.items.filter((item) => item.chapter === chapterId);
}

function itemQuestions(item) {
  return item.questionIds.map((id) => questionById.get(id)).filter(Boolean);
}

function summarizeItem(item, scope = item.chapter) {
  const questions = itemQuestions(item);
  const states = questions.map((question) => ({
    question,
    record: activeRecord(progress, scope, question),
  }));
  const answered = states.filter((state) => state.record).length;
  const correct = states.filter((state) => state.record?.status === 'correct').length;
  if (item.kind === 'question') {
    const status = states[0]?.record?.status ?? null;
    return {
      questions,
      answered,
      correct,
      status,
      glyph: status ? STATUS_GLYPH[status] : '',
      statusLabel: status ? STATUS_TEXT[status] : '未作答',
    };
  }
  if (answered === 0) {
    return { questions, answered, correct, status: null, glyph: '', statusLabel: '未作答' };
  }
  if (answered < questions.length) {
    return {
      questions,
      answered,
      correct,
      status: 'partial',
      glyph: '…',
      statusLabel: `已答 ${answered} / ${questions.length}`,
    };
  }
  if (states.some((state) => state.record?.status === 'incorrect')) {
    return { questions, answered, correct, status: 'incorrect', glyph: '×', statusLabel: '已作答，有错误' };
  }
  if (states.every((state) => state.record?.status === 'ungraded')) {
    return { questions, answered, correct, status: 'ungraded', glyph: '–', statusLabel: '已作答，不计分' };
  }
  return { questions, answered, correct, status: 'correct', glyph: '✓', statusLabel: '已完成' };
}

function makeSeed() {
  const values = new Uint32Array(2);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(values);
  } else {
    values[0] = Math.floor(Math.random() * 0xffffffff);
    values[1] = Math.floor(Math.random() * 0xffffffff);
  }
  return `${values[0].toString(36)}${values[1].toString(36)}`;
}

function practiceHash(chapterId, seed) {
  return `#/practice/${encodeURIComponent(chapterId)}?seed=${encodeURIComponent(seed)}`;
}

function examHash(seed) {
  return `#/exam?seed=${encodeURIComponent(seed)}`;
}

function randomHash(seed, choiceSlots = null, essayCount = null) {
  return buildRandomHash(seed, choiceSlots, essayCount);
}

function parseRoute(hash) {
  const raw = String(hash ?? '').replace(/^#/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  if (pathPart === '' || pathPart === '/') {
    return { name: 'home' };
  }
  const params = new URLSearchParams(queryPart);
  const seed = (params.get('seed') ?? '').trim().slice(0, 64);
  if (/^\/exam\/?$/.test(pathPart)) {
    return { name: 'exam', seed };
  }
  if (/^\/random\/?$/.test(pathPart)) {
    return {
      name: 'random',
      seed,
      choice: params.get('choice'),
      essay: params.get('essay'),
    };
  }
  const match = pathPart.match(/^\/practice\/([^/]+)\/?$/);
  if (!match) {
    return { name: 'notFound' };
  }
  let chapterId;
  try {
    chapterId = decodeURIComponent(match[1]);
  } catch {
    return { name: 'notFound' };
  }
  return { name: 'practice', chapterId, seed };
}

function replacePracticeHash() {
  if (!session) {
    return;
  }
  let hash;
  if (session.mode === 'exam') {
    hash = examHash(session.seed);
  } else if (session.mode === 'random') {
    hash = randomHash(session.seed, session.request?.choiceSlots ?? null, session.request?.essayCount ?? null);
  } else {
    hash = practiceHash(session.chapterId, session.seed);
  }
  if (window.location.hash === hash) {
    return;
  }
  try {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
  } catch {
    // 某些 file:// 环境不允许修改地址；不影响练习本身。
  }
}

function typeSummary(questions) {
  const counts = Object.fromEntries(TYPE_ORDER.map((type) => [type, 0]));
  for (const question of questions) {
    counts[question.type] += 1;
  }
  const parts = TYPE_ORDER.filter((type) => counts[type] > 0).map((type) => `${TYPE_META[type].label} ${counts[type]}`);
  return parts.length > 0 ? parts.join(' · ') : '暂无题目';
}

function renderFatal(error) {
  setTitle('加载失败');
  const detail = error instanceof Error ? error.message : String(error);
  appRoot.innerHTML = frame(`
    <section class="center-card">
      <p class="eyebrow">LOAD ERROR</p>
      <h1>题库没能加载出来</h1>
      <p class="lead">请确认页面是通过 HTTP(S) 打开的，并且已经执行过构建命令。</p>
      <pre class="error-detail">${esc(detail)}</pre>
      <div class="center-actions">
        <button type="button" class="button primary" id="retry-load">重新加载</button>
        <a class="button secondary" href="#/">返回首页</a>
      </div>
    </section>
  `);
  appRoot.querySelector('#retry-load')?.addEventListener('click', () => window.location.reload());
}

function renderNotFound() {
  setTitle('页面不存在');
  appRoot.innerHTML = frame(`
    <section class="center-card">
      <p class="eyebrow">404</p>
      <h1>这个页面不存在</h1>
      <p class="lead">链接可能写错了，或者章节已经调整。回到章节目录重新选择即可。</p>
      <div class="center-actions">
        <a class="button primary" href="#/">返回章节目录</a>
      </div>
    </section>
  `);
}

function renderEmptyChapter(chapter) {
  setTitle(chapter.title);
  appRoot.innerHTML = frame(`
    <section class="center-card">
      <a class="back-link" href="#/">← 返回章节目录</a>
      <p class="eyebrow">CHAPTER · EMPTY</p>
      <h1>${esc(chapter.title)}</h1>
      ${chapter.description ? `<p class="lead">${esc(chapter.description)}</p>` : ''}
      <div class="notice">这一章目前还没有题目。等题目迁移或编写完成并重新构建后，就可以从这里开始练习。</div>
      <div class="center-actions">
        <a class="button primary" href="#/">返回章节目录</a>
      </div>
    </section>
  `);
}

function handleClearProgress() {
  const confirmed = window.confirm('确定清除本机保存的全部作答记录吗？清除后无法恢复。');
  if (!confirmed) {
    return;
  }
  const cleared = progressStore.clear();
  if (!cleared) {
    notify('无法清除浏览器本地存储，请检查浏览器的站点存储权限。', 'warning');
    return;
  }
  progress = createEmptyProgress();
  clearExamAttempts();
  renderHome();
  notify('已清除本机进度。', 'success');
}

function scrollToChapters() {
  appRoot.querySelector('#chapters')?.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

function renderModeError(kind, message) {
  setTitle('无法开始');
  appRoot.innerHTML = frame(`
    <section class="center-card">
      <a class="back-link" href="#/">← 返回模式选择</a>
      <p class="eyebrow">${kind === 'exam' ? 'EXAM' : 'RANDOM DROP'} · ERROR</p>
      <h1>无法生成这一组题目</h1>
      <p class="lead">${esc(message)}</p>
      <div class="center-actions">
        <a class="button primary" href="#/">重新选择模式</a>
      </div>
    </section>
  `);
}

function showHomeFormError(message) {
  const errorBox = appRoot.querySelector('#random-error');
  if (errorBox) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }
}

function handleRandomFormSubmit(event) {
  event.preventDefault();
  const choiceInput = appRoot.querySelector('#random-choice');
  const essayInput = appRoot.querySelector('#random-essay');
  const choice = choiceInput?.value ?? '';
  const essay = essayInput?.value ?? '';
  const request = normalizeRandomRequest(choice, essay);
  if (request.error) {
    showHomeFormError(request.error);
    (choiceInput?.value.trim() === '' ? essayInput : choiceInput)?.focus();
    return;
  }
  window.location.hash = randomHash(makeSeed(), request.choiceSlots, request.essayCount);
}

function renderHome() {
  setTitle();
  const chapterSummaries = bank.course.chapters.map((chapter) => {
    const questions = chapterQuestions(chapter.id);
    return { chapter, questions, summary: summarizeChapter(progress, chapter.id, questions) };
  });
  const totalQuestions = bank.questions.length;
  const totalItems = bank.stats.items ?? totalQuestions;
  const totalSlots = bank.stats.slots ?? totalQuestions;
  const materialCount = bank.stats.materials ?? 0;
  const totalAnswered = chapterSummaries.reduce((sum, item) => sum + item.summary.answered, 0);
  const totalCorrect = chapterSummaries.reduce((sum, item) => sum + item.summary.correct, 0);
  const presentTypes = TYPE_ORDER.filter((type) => (bank.stats.byType[type] ?? 0) > 0).length;
  const firstWithQuestions = chapterSummaries.find((item) => item.questions.length > 0);
  const choiceCount = TYPE_ORDER.filter((type) => type !== 'essay').reduce((sum, type) => sum + (bank.stats.byType[type] ?? 0), 0);
  const essayCount = bank.stats.byType.essay ?? 0;
  const hasLocalProgress = hasAnyRecords() || Object.keys(examAttempts.attempts ?? {}).length > 0;

  const chapterCards = chapterSummaries.map(({ chapter, questions, summary }, index) => {
    const accent = ACCENTS[index % ACCENTS.length];
    const hasQuestions = summary.total > 0;
    const percent = hasQuestions ? Math.round((summary.answered / summary.total) * 100) : 0;
    const cta = hasQuestions
      ? `<a class="button primary small" href="${practiceHash(chapter.id, '')}" aria-label="${summary.answered > 0 ? '继续练习' : '开始练习'}：${esc(chapter.title)}">${summary.answered > 0 ? '继续练习' : '开始练习'} <span aria-hidden="true">→</span></a>`
      : '<span class="button small disabled" aria-disabled="true">题目待迁移</span>';
    return `<article class="chapter-card accent-${accent}">
      <div class="chapter-top">
        <span class="chapter-index">${String(index + 1).padStart(2, '0')}</span>
        <span class="chapter-tag">${hasQuestions ? '可练习' : '题目待迁移'}</span>
      </div>
      <h3>${esc(chapter.title)}</h3>
      <p class="chapter-desc">${esc(chapter.description || '（还没有填写章节说明）')}</p>
      <p class="chapter-types">${esc(typeSummary(questions))}</p>
      <div class="chapter-progress-wrap">
        ${hasQuestions
          ? `<div class="progress" role="progressbar" aria-label="${esc(chapter.title)} 作答进度" aria-valuemin="0" aria-valuemax="${summary.total}" aria-valuenow="${summary.answered}"><span style="width:${percent}%"></span></div>`
          : '<div class="progress is-empty" aria-hidden="true"><span style="width:0%"></span></div>'}
        <div class="chapter-foot">
          <span class="chapter-stat">${hasQuestions ? `已答 ${summary.answered} / ${summary.total} · 答对 ${summary.correct}` : '这一章暂时没有题目'}</span>
          ${cta}
        </div>
      </div>
    </article>`;
  }).join('\n');

  const firstPracticeLink = firstWithQuestions
    ? `<a class="button secondary" href="${practiceHash(firstWithQuestions.chapter.id, '')}">直接开始练习 <span aria-hidden="true">→</span></a>`
    : '';

  const content = `
    <section class="hero tutorial-hero" aria-labelledby="hero-heading">
      <div class="hero-copy">
        <p class="hero-kicker"><span class="hero-kicker-dot" aria-hidden="true">●</span><span>徐木弦 Minecraft 原版技术性开发教程</span></p>
        <h1 id="hero-heading">题库<span>网站</span></h1>
        <p class="lead">本站为<a href="${TUTORIAL_URL}" target="_blank" rel="noopener noreferrer">徐木弦 Minecraft 原版技术性开发教程</a>配套网站，收录社区内与命令、数据包、资源包等原版开发有关的题目。</p>
        <div class="hero-actions">
          <button type="button" class="button primary" id="browse-chapters">浏览章节目录 <span aria-hidden="true">↓</span></button>
          ${firstPracticeLink}
        </div>
      </div>
      <figure class="build-card function-card" aria-labelledby="featured-function-title">
        <figcaption class="build-head">
          <span class="build-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="build-file" id="featured-function-title">${esc(FEATURED_FUNCTION.file)}</span>
          <span class="build-tag">真实数据包函数</span>
        </figcaption>
        <pre class="build-body"><code>${renderFeaturedFunction()}</code></pre>
        <div class="build-foot"><span>${esc(FEATURED_FUNCTION.qualifiedName)}</span><span>${esc(FEATURED_FUNCTION.save)} · ${esc(FEATURED_FUNCTION.datapack)}</span></div>
      </figure>
    </section>

    <section class="stat-strip" aria-label="题库概况">
      <div class="stat"><span class="stat-number accent-text">${totalQuestions}</span><span class="stat-label">道可练习题</span></div>
      <div class="stat"><span class="stat-number">${bank.course.chapters.length}</span><span class="stat-label">个章节</span></div>
      <div class="stat"><span class="stat-number">${presentTypes}</span><span class="stat-label">种题型</span></div>
      <div class="stat"><span class="stat-number">${totalAnswered}<small> / ${totalQuestions}</small></span><span class="stat-label">本机已答 · 答对 ${totalCorrect}</span></div>
    </section>

    <section id="modes" class="modes-section" aria-labelledby="modes-heading">
      <div class="section-head">
        <div>
          <p class="section-kicker">PRACTICE MODES</p>
          <h2 id="modes-heading">选择练习模式</h2>
        </div>
        <p class="section-note">考试、随机掉落，或按章节稳步练习。</p>
      </div>
      <div class="mode-grid">
        <article class="mode-card mode-exam">
          <div class="mode-top"><span class="mode-code">01 / EXAM</span><span class="mode-tag">固定配比</span></div>
          <h3>考试模式</h3>
          <p class="mode-desc">从全题库完全随机抽题：40 个选择题槽位 + 7 道大题，共 47 个题目槽位。选择题每题 2 分，满分 80 分；交卷后统一判分并展示解析。</p>
          <ul class="mode-facts" aria-label="考试模式规则">
            <li><strong>47</strong><span>槽位</span></li>
            <li><strong>40</strong><span>选择题</span></li>
            <li><strong>7</strong><span>大题</span></li>
            <li><strong>80</strong><span>满分</span></li>
          </ul>
          <div class="mode-actions">
            <a class="button primary" href="#/exam">开始考试 <span aria-hidden="true">→</span></a>
          </div>
        </article>

        <article class="mode-card mode-random">
          <div class="mode-top"><span class="mode-code">02 / RANDOM DROP</span><span class="mode-tag">自选配比</span></div>
          <h3>随机掉落模式</h3>
          <p class="mode-desc">手动指定要抽的选择题槽位与大题数量；也可以完全留空，随机掉落 5 个槽位，类型不限。单次最多抽取 ${RANDOM_RULES.maxSlots} 个槽位。</p>
          <form id="random-form" class="random-form" novalidate>
            <div class="random-fields">
              <label class="random-field">
                <span>选择题 <small>按槽位计</small></span>
                <input id="random-choice" class="number-input" name="choice" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="随意" autocomplete="off" aria-describedby="random-help">
              </label>
              <label class="random-field">
                <span>大题 <small>按题计</small></span>
                <input id="random-essay" class="number-input" name="essay" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="随意" autocomplete="off" aria-describedby="random-help">
              </label>
            </div>
            <div id="random-error" class="form-error" role="alert" hidden></div>
            <div class="mode-actions">
              <button type="submit" class="button secondary" id="random-submit">随机掉落 <span aria-hidden="true">→</span></button>
              <button type="button" class="button ghost small" id="random-reset">清空数量</button>
            </div>
            <p id="random-help" class="field-hint">两项都留空：随机抽 5 个槽位，类型不限。只填一项：另一项按 0 计。当前题库有 ${choiceCount} 个选择题槽位、${essayCount} 道大题；材料题按组抽取并占多个槽位。</p>
          </form>
        </article>

        <article class="mode-card mode-chapter">
          <div class="mode-top"><span class="mode-code">03 / CHAPTERS</span><span class="mode-tag">按部就班</span></div>
          <h3>分章节模式</h3>
          <p class="mode-desc">按《习题册》的 ${bank.course.chapters.length} 个章节逐章练习，和原来一样。作答后即时显示对错与解析，也可以重做单题。</p>
          <ul class="mode-facts mode-facts-small" aria-label="章节练习信息">
            <li><strong>${bank.course.chapters.length}</strong><span>章节</span></li>
            <li><strong>${totalSlots}</strong><span>槽位</span></li>
            <li><strong>${materialCount}</strong><span>材料题</span></li>
          </ul>
          <div class="mode-actions">
            <button type="button" class="button ghost" data-scroll-chapters>浏览章节目录 <span aria-hidden="true">↓</span></button>
          </div>
        </article>
      </div>
    </section>

    <section id="chapters" class="chapters-section" aria-labelledby="chapters-heading">
      <div class="section-head">
        <div>
          <p class="section-kicker">CHAPTERS</p>
          <h2 id="chapters-heading">章节目录</h2>
        </div>
        <p class="section-note">按章节练习；每个章节独立记录进度。</p>
      </div>
      <div class="notice"><strong>迁移进度：</strong>当前已收录 ${totalQuestions} 道小题，组成 ${totalItems} 道大题（其中 ${materialCount} 组材料题），共 ${totalSlots} 个题目槽位；按《习题册》的 ${bank.course.chapters.length} 个章节组织。同一材料下的小题会在同一页作答，材料题按其包含的小题数占据槽位。目前录入的题目暂未启用数据随机。</div>
      <div class="chapter-grid">
        ${chapterCards}
      </div>
      <div class="local-progress-bar">
        <span>作答记录只保存在当前浏览器，不会上传；清除浏览器站点数据也会丢失进度。</span>
        <button type="button" class="button ghost small" id="clear-progress"${hasLocalProgress ? '' : ' disabled'}>清除本机进度</button>
      </div>
    </section>
  `;

  appRoot.innerHTML = frame(content);
  appRoot.querySelector('#browse-chapters')?.addEventListener('click', scrollToChapters);
  for (const trigger of appRoot.querySelectorAll('[data-scroll-chapters]')) {
    trigger.addEventListener('click', scrollToChapters);
  }
  appRoot.querySelector('#random-form')?.addEventListener('submit', handleRandomFormSubmit);
  appRoot.querySelector('#random-reset')?.addEventListener('click', () => {
    const form = appRoot.querySelector('#random-form');
    for (const input of form?.querySelectorAll('input') ?? []) {
      input.value = '';
    }
    const errorBox = appRoot.querySelector('#random-error');
    if (errorBox) {
      errorBox.hidden = true;
      errorBox.textContent = '';
    }
    appRoot.querySelector('#random-choice')?.focus();
  });
  appRoot.querySelector('#clear-progress')?.addEventListener('click', handleClearProgress);
}

function isExamDraft() {
  return Boolean(session && session.mode === 'exam' && !session.submitted);
}

function examResponse(questionId) {
  return session?.examResponses?.[questionId] ?? { selected: [], answer: '' };
}

function renderChoiceArea(question, instance, record) {
  const draft = isExamDraft();
  const graded = Boolean(record) && !draft;
  const isMultiple = question.type === 'multiple';
  const inputType = isMultiple ? 'checkbox' : 'radio';
  const selected = new Set(draft ? examResponse(question.id).selected : (record?.selected ?? []));
  const qid = question.id;

  const optionsHtml = instance.options.map((option) => {
    const isSelected = selected.has(option.label);
    const classes = ['option'];
    let resultMark = '';
    if (graded) {
      classes.push('is-graded');
      if (option.correct) {
        classes.push('is-correct');
        resultMark = '✓';
      } else if (isSelected) {
        classes.push('is-wrong');
        resultMark = '×';
      } else {
        classes.push('is-muted');
      }
    }
    return `<label class="${classes.join(' ')}">
      <input type="${inputType}" name="choice" value="${esc(option.label)}"${isSelected ? ' checked' : ''}${graded ? ' disabled' : ''}>
      <span class="option-marker" aria-hidden="true">${esc(option.label)}</span>
      <span class="option-text prose">${renderMarkdown(option.text)}</span>
      ${resultMark ? `<span class="option-result" aria-hidden="true">${resultMark}</span>` : ''}
    </label>`;
  }).join('\n');

  let feedback = '';
  if (graded) {
    const correctLabels = instance.options.filter((option) => option.correct).map((option) => option.label).join('、');
    const isCorrect = record.status === 'correct';
    const note = isCorrect
      ? '已得分。'
      : (isMultiple ? '多选题需要把正确选项全部选出，且不选错误选项。' : '选错了，可以对照解析再看一遍。');
    feedback = `<div id="answer-feedback-${qid}" class="answer-feedback ${isCorrect ? 'correct' : 'incorrect'}" role="status" tabindex="-1">
      <strong>${isCorrect ? '回答正确' : '回答错误'}</strong>
      <span class="feedback-detail">正确答案：${esc(correctLabels)} · ${note}</span>
    </div>`;
  }

  let actions = '';
  if (draft) {
    actions = '<p class="field-hint exam-draft-hint">选择会自动保存到本场考试；交卷后统一判分并显示解析。</p>';
  } else if (graded) {
    if (session?.mode === 'chapter') {
      actions = `<div class="form-actions">
        <button type="button" class="button secondary" data-action="retry" data-question-id="${qid}">重做此题</button>
        <span class="action-hint">清除本题作答；随机题会换一组数据</span>
      </div>`;
    }
  } else {
    actions = `<div class="form-actions">
        <button type="submit" class="button primary">提交答案</button>
        <span class="action-hint">${isMultiple ? '多选题：全部选对才得分' : '提交后显示答案解析'}</span>
      </div>`;
  }

  const analysis = graded
    ? `<section class="review-panel" id="review-panel-${qid}" aria-label="答案解析">
        <div class="review-block">
          <p class="review-label">解析</p>
          <div class="prose">${renderMarkdown(instance.analysis)}</div>
        </div>
      </section>`
    : '';

  return `<form class="question-form" data-question-id="${qid}" novalidate>
    <fieldset class="options${graded ? ' is-graded' : ''}"${graded ? ' disabled' : ''}>
      <legend class="sr-only">${isMultiple ? '选择所有正确选项' : '选择一个正确选项'}</legend>
      ${optionsHtml}
    </fieldset>
    <div id="form-error-${qid}" class="form-error" role="alert" hidden></div>
    ${feedback}
    ${actions}
  </form>
  ${analysis}`;
}

function renderEssayArea(question, instance, record) {
  const draft = isExamDraft();
  const saved = Boolean(record) && !draft;
  const locked = session?.mode === 'exam' && saved;
  const qid = question.id;
  const answerValue = draft ? examResponse(qid).answer : (record?.answer ?? '');
  const feedbackTitle = locked && answerValue.trim() === '' ? '本题未作答 · 不计分' : '答案已保存 · 本题不计分';
  const feedbackDetail = locked ? '已交卷，可以对照参考答案自评。' : '对照参考答案自评，也可以修改答案后再次保存。';
  const feedbackAndReference = saved
    ? `<div id="answer-feedback-${qid}" class="answer-feedback ungraded" role="status" tabindex="-1">
        <strong>${feedbackTitle}</strong>
        <span class="feedback-detail">${feedbackDetail}</span>
      </div>
      <section id="reference-panel-${qid}" class="review-panel" tabindex="-1" aria-label="参考答案与解析">
        <div class="review-block">
          <p class="review-label">参考答案</p>
          <div class="prose">${renderMarkdown(instance.reference)}</div>
        </div>
        <div class="review-block">
          <p class="review-label">解析</p>
          <div class="prose">${renderMarkdown(instance.analysis)}</div>
        </div>
        ${session?.mode === 'chapter' ? `<div class="form-actions">
          <button type="button" class="button secondary" data-action="retry" data-question-id="${qid}">重做此题</button>
          <span class="action-hint">清除本题作答；随机题会换一组数据</span>
        </div>` : ''}
      </section>`
    : '';
  return `<form class="question-form" data-question-id="${qid}" novalidate>
    <div class="essay-area">
      <label class="field-label" for="essay-answer-${qid}">你的答案</label>
      <textarea id="essay-answer-${qid}" class="essay-answer" name="answer" rows="6" placeholder="写下你的回答……"${locked ? ' disabled' : ''}>${esc(answerValue)}</textarea>
      <p class="field-hint">${draft ? '考试模式：答案会自动保存到本场考试的草稿；交卷后显示参考答案，简答题不计分。' : '简答题不计分。保存后可对照参考答案自评，也可以继续修改并更新。'}</p>
    </div>
    <div id="form-error-${qid}" class="form-error" role="alert" hidden></div>
    ${draft || locked ? '' : `<div class="form-actions">
      <button type="submit" class="button primary">${saved ? '更新保存的答案' : '保存并查看参考答案'}</button>
    </div>`}
  </form>
  ${feedbackAndReference}`;
}

function renderQuestionBody(question, item, subIndex) {
  const record = activeRecord(progress, session.scope, question);
  const instanceSeed = record ? record.seed : session.seed;
  const instance = instantiateQuestion(question, { generators, seed: instanceSeed });
  const meta = TYPE_META[question.type];
  const flags = [
    question.shuffleOptions ? '<span class="meta-flag">选项随机</span>' : '',
    question.generator ? '<span class="meta-flag">数据随机</span>' : '',
  ].filter(Boolean).join('');
  const typeHint = meta.hint ? `<span class="type-hint">${meta.hint}</span>` : '';
  const answerArea = question.type === 'essay'
    ? renderEssayArea(question, instance, record)
    : renderChoiceArea(question, instance, record);
  const title = question.title || (item.kind === 'material' ? `第 ${subIndex + 1} 小题` : `第 ${session.index + 1} 题`);
  const titleId = `question-title-${question.id}`;

  if (item.kind === 'material') {
    return `<section class="material-question" data-question-id="${question.id}" aria-labelledby="${titleId}">
      <div class="question-meta">
        <span class="subquestion-index">第 ${subIndex + 1} 小题</span>
        <span class="type-badge">${meta.label}</span>
        ${typeHint}
        ${flags}
      </div>
      <h3 id="${titleId}">${esc(title)}</h3>
      <div class="prose question-stem">${renderMarkdown(instance.prompt)}</div>
      ${answerArea}
    </section>`;
  }

  return `<article class="question-card" aria-labelledby="${titleId}">
    <div class="question-meta">
      <span class="type-badge">${meta.label}</span>
      ${typeHint}
      ${flags}
    </div>
    <h2 id="${titleId}">${esc(title)}</h2>
    <div class="prose question-stem">${renderMarkdown(instance.prompt)}</div>
    ${answerArea}
  </article>`;
}

function bindPracticeEvents() {
  const previous = appRoot.querySelector('#prev-question');
  const next = appRoot.querySelector('#next-question');
  const reseed = appRoot.querySelector('#reseed-button');

  previous?.addEventListener('click', () => goToItem(session ? session.index - 1 : -1));
  next?.addEventListener('click', () => goToItem(session ? session.index + 1 : -1));
  reseed?.addEventListener('click', handleReseed);
  for (const form of appRoot.querySelectorAll('form.question-form')) {
    form.addEventListener('submit', handleSubmit);
  }
}

function sessionQuestions(current) {
  return current.questions ?? current.items.flatMap((item) => itemQuestions(item));
}

function countExamDraftFilled(current) {
  let filled = 0;
  for (const question of sessionQuestions(current)) {
    const response = current.examResponses?.[question.id];
    if (!response) {
      continue;
    }
    const hasAnswer = question.type === 'essay'
      ? (response.answer ?? '').trim() !== ''
      : (response.selected?.length ?? 0) > 0;
    if (hasAnswer) {
      filled += 1;
    }
  }
  return filled;
}

function draftItemState(item) {
  const questions = itemQuestions(item);
  let answered = 0;
  for (const question of questions) {
    const response = session.examResponses?.[question.id];
    const hasAnswer = question.type === 'essay'
      ? (response?.answer ?? '').trim() !== ''
      : (response?.selected?.length ?? 0) > 0;
    if (hasAnswer) {
      answered += 1;
    }
  }
  if (answered === 0) {
    return { questions, answered, correct: 0, status: null, glyph: '', statusLabel: '未作答' };
  }
  return {
    questions,
    answered,
    correct: 0,
    status: 'partial',
    glyph: '•',
    statusLabel: answered === questions.length ? '已填写' : `已填 ${answered} / ${questions.length}`,
  };
}

function examScore(current) {
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;
  for (const item of current.items) {
    for (const question of itemQuestions(item)) {
      if (question.type === 'essay') {
        continue;
      }
      const record = activeRecord(progress, current.scope, question);
      if (!record) {
        unanswered += 1;
      } else if (record.selected.length === 0) {
        unanswered += 1;
      } else if (record.status === 'correct') {
        correct += 1;
      } else {
        incorrect += 1;
      }
    }
  }
  return {
    correct,
    incorrect,
    unanswered,
    totalChoice: correct + incorrect + unanswered,
    essayCount: current.summary.essayCount,
    score: correct * EXAM_RULES.pointsPerChoice,
    maxScore: current.summary.choiceSlots * EXAM_RULES.pointsPerChoice,
  };
}

function renderExamResult(current) {
  const stats = examScore(current);
  return `<section class="exam-result" id="exam-result" tabindex="-1" role="status" aria-label="考试成绩">
    <div>
      <p class="exam-result-kicker">EXAM RESULT / 已交卷</p>
      <p class="exam-score"><strong>${stats.score}</strong><span>/ ${stats.maxScore} 分</span></p>
      <p class="exam-result-line">选择题答对 <strong>${stats.correct}</strong> / ${stats.totalChoice} 题 · 答错 ${stats.incorrect} 题 · 未答 ${stats.unanswered} 题 · 大题 ${stats.essayCount} 道（不计分）</p>
      <p class="field-hint">选择题每题 ${EXAM_RULES.pointsPerChoice} 分，答对得分；简答题不计分，可对照参考答案自评。交卷后不能再修改本场答案，想要新题可以点“再抽一套”。</p>
    </div>
    <span class="exam-result-seal" aria-hidden="true">卷</span>
  </section>`;
}

function renderPractice({ keepScroll = false, focusId = null } = {}) {
  if (!session) {
    return;
  }
  const scrollY = window.scrollY;
  const { items, index, scope } = session;
  const isChapter = session.mode === 'chapter';
  const isExam = session.mode === 'exam';
  const examDraft = isExam && !session.submitted;
  const examSubmitted = isExam && session.submitted;
  const item = items[index];
  const questions = itemQuestions(item);
  const allQuestions = sessionQuestions(session);

  let renderedQuestions;
  try {
    renderedQuestions = questions.map((question, subIndex) => renderQuestionBody(question, item, subIndex));
  } catch (error) {
    console.error(error);
    setTitle(session.title || '练习');
    appRoot.innerHTML = frame(`
      <section class="center-card">
        <p class="eyebrow">QUESTION ERROR</p>
        <h1>这道题暂时加载失败</h1>
        <p class="lead">题库文件可能不完整，或者生成器执行时出错。</p>
        <pre class="error-detail">${esc(error instanceof Error ? error.message : String(error))}</pre>
        <div class="center-actions">
          <a class="button primary" href="#/">返回章节目录</a>
        </div>
      </section>
    `);
    return;
  }

  setTitle(isChapter ? `${session.chapter.title} · 练习` : session.title);
  const summary = summarizeChapter(progress, scope, allQuestions);
  const examStats = examSubmitted ? examScore(session) : null;
  const filled = examDraft ? countExamDraftFilled(session) : 0;
  const answeredForBar = examDraft ? filled : summary.answered;
  const percent = summary.total > 0 ? Math.round((answeredForBar / summary.total) * 100) : 0;
  const chapterIndex = isChapter ? bank.course.chapters.findIndex((entry) => entry.id === session.chapterId) : -1;
  let slotCursor = 1;
  for (let i = 0; i < index; i += 1) {
    slotCursor += items[i].slots;
  }
  const slotStart = slotCursor;
  const slotEnd = slotCursor + item.slots - 1;
  const slotLabel = slotStart === slotEnd ? `${slotStart}` : `${slotStart}–${slotEnd}`;

  let navCursor = 1;
  const navButtons = items.map((navItem, itemIndex) => {
    const navSlotStart = navCursor;
    const navSlotEnd = navCursor + navItem.slots - 1;
    const navSlotLabel = navSlotStart === navSlotEnd ? `${navSlotStart}` : `${navSlotStart}–${navSlotEnd}`;
    navCursor += navItem.slots;
    const state = examDraft ? draftItemState(navItem) : summarizeItem(navItem, scope);
    const statusClass = state.status ? ` is-${state.status}` : '';
    const mark = state.glyph;
    const slotBadge = navItem.slots > 1
      ? `<span class="nav-slots" aria-hidden="true">${navItem.slots}</span>`
      : '';
    const currentClass = itemIndex === index ? ' is-current' : '';
    const displayLabel = isChapter ? `${itemIndex + 1}` : navSlotLabel;
    const displayNumber = isChapter ? itemIndex + 1 : navSlotStart;
    const label = `第 ${displayLabel} 题${navItem.kind === 'material' ? `，材料题，占 ${navItem.slots} 个槽位` : ''}，${state.statusLabel}${itemIndex === index ? '，当前题' : ''}`;
    return `<button type="button" class="nav-pill${statusClass}${currentClass}" data-action="go-question" data-index="${itemIndex}" aria-label="${esc(label)}" title="${esc(label)}"${itemIndex === index ? ' aria-current="true"' : ''}>
      <span class="nav-number">${displayNumber}</span>
      ${slotBadge}
      <span class="nav-mark" aria-hidden="true">${mark}</span>
    </button>`;
  }).join('\n');

  const savedSeeds = questions
    .map((question) => activeRecord(progress, scope, question)?.seed)
    .filter((seed) => seed && seed !== session.seed);
  let seedHint;
  if (examDraft) {
    seedHint = `考试模式：作答会自动保存草稿，交卷前不显示对错与解析。共 ${summary.total} 个题目槽位：40 个选择题槽位（每题 2 分）+ 7 道大题（不计分）；交卷后统一判分并展示全部答案解析。`;
  } else if (examSubmitted) {
    seedHint = '本场考试已交卷。选择题每题 2 分，答对得分；简答题不计分，可对照参考答案自评。如需再练，点“再抽一套”。';
  } else if (session.mode === 'random') {
    seedHint = '随机掉落模式：作答后立即判分并显示解析；本次抽到的随机种子固定。想换一批题目，点“再抽一次”。';
  } else if (item.kind === 'material') {
    seedHint = '材料下各小题独立作答、独立保存；已作答的小题会保留作答时的题面与选项顺序，“重做此题”只清除该小题的作答。';
  } else if (savedSeeds.length > 0) {
    seedHint = `当前题已作答，显示的是作答时种子 ${esc(savedSeeds[0])} 的版本。`;
  } else {
    seedHint = '已作答的题目会保留作答时的题面与选项顺序；“重做此题”会清除该题作答，随机题会换一组数据。';
  }

  let questionBody;
  if (item.kind === 'material') {
    questionBody = `<article class="question-card material-card" data-item-id="${esc(item.id)}">
      <div class="question-meta">
        <span class="type-badge material-badge">材料题</span>
        <span class="type-hint">共 ${questions.length} 道小题 · 占 ${item.slots} 个槽位</span>
      </div>
      <h2>${esc(item.title || '材料题')}</h2>
      <div class="prose material-prompt">${renderMarkdown(item.prompt)}</div>
      ${renderedQuestions.join('\n')}
    </article>`;
  } else {
    questionBody = renderedQuestions[0];
  }

  const scopeWord = isChapter ? '本章' : '本轮';
  let positionLine = `第 <strong>${index + 1}</strong> / ${items.length} 题${item.slots > 1 ? ` · 本题占 ${item.slots} 个槽位` : ''}`;
  let summaryLine = `已答 ${summary.answered} · 答对 ${summary.correct} · ${scopeWord}共 ${summary.total} 个槽位`;
  if (!isChapter) {
    positionLine = `第 <strong>${slotLabel}</strong> / ${summary.total} 题${item.slots > 1 ? ` · 本题占 ${item.slots} 个槽位` : ''}`;
  }
  if (examDraft) {
    summaryLine = `已填 <span id="exam-draft-progress">${filled} / ${summary.total} 个槽位</span> · 满分 ${EXAM_RULES.maxScore} 分`;
  } else if (examSubmitted) {
    summaryLine = `已交卷 · 得分 ${examStats.score} / ${examStats.maxScore} 分 · 选择题答对 ${examStats.correct} / ${examStats.totalChoice}`;
  } else if (session.mode === 'random') {
    summaryLine = `已答 ${summary.answered} · 答对 ${summary.correct} · 本轮共 ${summary.total} 个槽位`;
  }

  let reseedLabel = '换一组随机数据';
  let reseedHint = '重新随机选项顺序';
  if (session.mode === 'random') {
    reseedLabel = '再抽一次';
    reseedHint = '按同样的条件重新抽题';
  } else if (examSubmitted) {
    reseedLabel = '再抽一套';
    reseedHint = '重新抽一套 40 + 7 的试卷';
  }
  const showReseed = !isExam || examSubmitted;
  const examSubmitButton = examDraft
    ? '<button type="button" class="button primary small" data-action="submit-exam">交卷并判分 <span aria-hidden="true">→</span></button>'
    : '';
  const backLabel = isChapter ? '← 返回章节目录' : '← 返回首页';
  const eyebrow = isChapter
    ? `PRACTICE / CHAPTER ${String(chapterIndex + 1).padStart(2, '0')}`
    : (isExam ? 'EXAM / RANDOM PAPER' : 'RANDOM DROP / SELF-DRAWN');
  const heading = isChapter ? session.chapter.title : session.title;
  const lead = isChapter ? (session.chapter.description || '') : session.description;
  const progressLabel = isChapter ? '本章作答进度' : (isExam ? '考试答题进度' : '本轮作答进度');

  const content = `
    <div class="practice-head">
      <a class="back-link" href="#/">${backLabel}</a>
      <p class="eyebrow">${eyebrow}</p>
      <h1>${esc(heading)}</h1>
      ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
    </div>

    <section class="practice-toolbar" aria-label="练习状态与随机种子">
      <div class="toolbar-progress">
        <div class="toolbar-line"><span>${positionLine}</span><span>${summaryLine}</span></div>
        <div class="progress" role="progressbar" aria-label="${progressLabel}" aria-valuemin="0" aria-valuemax="${summary.total}" aria-valuenow="${answeredForBar}"><span style="width:${percent}%"></span></div>
      </div>
      <div class="toolbar-seed">
        <span class="seed-label">随机种子 <code>${esc(session.seed)}</code></span>
        ${showReseed ? `<button type="button" class="button ghost small" id="reseed-button" title="${reseedHint}">${reseedLabel}</button>` : ''}
        ${examSubmitButton}
      </div>
    </section>
    <p class="toolbar-hint">${seedHint}</p>

    ${examSubmitted ? renderExamResult(session) : ''}

    <nav class="question-nav" aria-label="题目导航">${navButtons}</nav>

    ${questionBody}

    <div class="question-pager">
      <button type="button" class="button ghost" id="prev-question"${index === 0 ? ' disabled' : ''}>← 上一题</button>
      <button type="button" class="button ghost" id="next-question"${index === items.length - 1 ? ' disabled' : ''}>下一题 →</button>
    </div>
    ${examDraft ? `<div class="exam-submit-row">
      <button type="button" class="button primary" data-action="submit-exam">交卷并判分 <span aria-hidden="true">→</span></button>
      <span class="action-hint">交卷后统一判分并显示答案解析；交卷前仍可修改答案。</span>
    </div>` : ''}
  `;

  appRoot.innerHTML = frame(content, 'practice-main');
  bindPracticeEvents();

  if (focusId) {
    const target = appRoot.querySelector(`#${focusId}`);
    if (target) {
      target.focus({ preventScroll: false });
    } else if (keepScroll) {
      window.scrollTo(0, scrollY);
    }
  } else if (keepScroll) {
    window.scrollTo(0, scrollY);
  } else {
    window.scrollTo(0, 0);
  }
}

function goToItem(nextIndex) {
  if (!session || !Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= session.items.length) {
    return;
  }
  session.index = nextIndex;
  renderPractice();
}

function handleReseed() {
  if (!session) {
    return;
  }
  if (session.mode === 'chapter') {
    session.seed = makeSeed();
    replacePracticeHash();
    renderPractice({ keepScroll: true });
    notify('已生成新的随机种子；已作答的题目会继续显示作答时的题面。', 'info');
    return;
  }
  if (session.mode === 'random') {
    window.location.hash = randomHash(
      makeSeed(),
      session.request?.choiceSlots ?? null,
      session.request?.essayCount ?? null,
    );
    return;
  }
  if (session.mode === 'exam' && session.submitted) {
    window.location.hash = examHash(makeSeed());
  }
}

function handleRetry(questionId) {
  if (!session || session.mode !== 'chapter') {
    return;
  }
  const item = session.items[session.index];
  const questions = itemQuestions(item);
  const question = questionId ? questions.find((candidate) => candidate.id === questionId) : questions[0];
  if (!question) {
    return;
  }
  const removed = deleteRecord(progress, session.scope, question.id);
  if (!removed) {
    return;
  }
  const saved = progressStore.save(progress);
  session.seed = makeSeed();
  replacePracticeHash();
  renderPractice({ keepScroll: true });
  const target = item.kind === 'material'
    ? appRoot.querySelector(`[data-question-id="${question.id}"]`)
    : appRoot.querySelector('.question-card');
  target?.scrollIntoView({ block: 'start', behavior: 'auto' });
  if (!saved) {
    notify('已清除本题作答，但无法写入浏览器本地存储。', 'warning');
  } else {
    notify('已清除本题作答，可以重新作答。', 'success');
  }
}

function showFormError(questionId, message, focusTarget) {
  const errorBox = appRoot.querySelector(`#form-error-${questionId}`);
  if (errorBox) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }
  focusTarget?.focus();
}

function handleSubmit(event) {
  event.preventDefault();
  if (!session) {
    return;
  }
  if (session.mode === 'exam' && !session.submitted) {
    return;
  }
  const form = event.target instanceof Element ? event.target.closest('form.question-form') : null;
  if (!form) {
    return;
  }
  const question = questionById.get(form.dataset.questionId);
  if (!question || !itemQuestions(session.items[session.index]).some((candidate) => candidate.id === question.id)) {
    return;
  }
  const record = activeRecord(progress, session.scope, question);

  if (question.type === 'essay') {
    const textarea = form.querySelector('.essay-answer');
    const answer = textarea ? textarea.value.trim() : '';
    if (answer.length === 0) {
      showFormError(question.id, '请先写下你的答案，再保存。', textarea);
      return;
    }
    const usedSeed = record ? record.seed : session.seed;
    setRecord(progress, session.scope, {
      id: question.id,
      revision: question.revision,
      seed: usedSeed,
      status: 'ungraded',
      selected: [],
      answer,
    });
    const saved = progressStore.save(progress);
    renderPractice({ keepScroll: true, focusId: `reference-panel-${question.id}` });
    if (!saved) {
      notify('答案已保存在当前页面，但无法写入浏览器本地存储。', 'warning');
    }
    return;
  }

  if (record) {
    return;
  }
  const selected = [...form.querySelectorAll('input[name="choice"]:checked')].map((input) => input.value);
  if (selected.length === 0) {
    showFormError(
      question.id,
      question.type === 'multiple' ? '请至少选择一个选项。' : '请先选择一个选项。',
      form.querySelector('input[name="choice"]'),
    );
    return;
  }

  let instance;
  try {
    instance = instantiateQuestion(question, { generators, seed: session.seed });
  } catch (error) {
    console.error(error);
    showFormError(question.id, `题目实例化失败：${error instanceof Error ? error.message : String(error)}`);
    return;
  }
  const correctLabels = instance.options.filter((option) => option.correct).map((option) => option.label);
  const isCorrect = selected.length === correctLabels.length && selected.every((label) => correctLabels.includes(label));
  setRecord(progress, session.scope, {
    id: question.id,
    revision: question.revision,
    seed: session.seed,
    status: isCorrect ? 'correct' : 'incorrect',
    selected,
    answer: null,
  });
  const saved = progressStore.save(progress);
  renderPractice({ keepScroll: true, focusId: `answer-feedback-${question.id}` });
  if (!saved) {
    notify('这道题已完成判分，但无法写入浏览器本地存储，刷新后可能丢失。', 'warning');
  }
}

function updateExamDraftProgress() {
  if (!session || session.mode !== 'exam' || session.submitted) {
    return;
  }
  const filled = countExamDraftFilled(session);
  const label = appRoot.querySelector('#exam-draft-progress');
  if (label) {
    label.textContent = `${filled} / ${session.summary.total} 个槽位`;
  }
  const bar = appRoot.querySelector('.practice-toolbar .progress');
  if (bar) {
    const percent = session.summary.total > 0 ? Math.round((filled / session.summary.total) * 100) : 0;
    bar.setAttribute('aria-valuenow', String(filled));
    const fill = bar.querySelector('span');
    if (fill) {
      fill.style.width = `${percent}%`;
    }
  }
}

function handlePracticeInput(event) {
  if (!isExamDraft() || !(event.target instanceof Element)) {
    return;
  }
  const target = event.target;
  const form = target.closest('form.question-form');
  if (!form) {
    return;
  }
  const questionId = form.dataset.questionId;
  const question = questionById.get(questionId);
  if (!question || !itemQuestions(session.items[session.index]).some((candidate) => candidate.id === questionId)) {
    return;
  }

  const attempt = ensureExamAttempt(session.scope);
  const existing = attempt.responses[questionId] ?? { selected: [], answer: '' };
  let nextResponse;
  if (question.type === 'essay') {
    if (!target.classList.contains('essay-answer')) {
      return;
    }
    nextResponse = { selected: existing.selected ?? [], answer: target.value };
  } else if (target.matches('input[name="choice"]')) {
    const selected = question.type === 'multiple'
      ? [...form.querySelectorAll('input[name="choice"]:checked')].map((input) => input.value)
      : [target.value];
    nextResponse = { selected, answer: existing.answer ?? '' };
  } else {
    return;
  }

  attempt.responses[questionId] = nextResponse;
  session.examResponses = attempt.responses;
  const saved = saveExamAttempts();
  updateExamDraftProgress();
  if (!saved && !session.storageWarned) {
    session.storageWarned = true;
    notify('考试草稿已保存在当前页面，但无法写入浏览器本地存储，刷新后可能丢失。', 'warning');
  }
}

function handleExamSubmit() {
  if (!session || session.mode !== 'exam' || session.submitted) {
    return;
  }
  const records = [];
  try {
    for (const item of session.items) {
      for (const question of itemQuestions(item)) {
        if (question.type === 'essay') {
          records.push({
            id: question.id,
            revision: question.revision,
            seed: session.seed,
            status: 'ungraded',
            selected: [],
            answer: (session.examResponses?.[question.id]?.answer ?? '').trim(),
          });
          continue;
        }
        const instance = instantiateQuestion(question, { generators, seed: session.seed });
        const selected = [...(session.examResponses?.[question.id]?.selected ?? [])];
        const correctLabels = instance.options.filter((option) => option.correct).map((option) => option.label);
        const isCorrect = selected.length > 0
          && selected.length === correctLabels.length
          && selected.every((label) => correctLabels.includes(label));
        records.push({
          id: question.id,
          revision: question.revision,
          seed: session.seed,
          status: isCorrect ? 'correct' : 'incorrect',
          selected,
          answer: null,
        });
      }
    }
  } catch (error) {
    console.error(error);
    notify(`交卷失败：${error instanceof Error ? error.message : String(error)}`, 'warning');
    return;
  }

  for (const record of records) {
    setRecord(progress, session.scope, record);
  }
  const progressSaved = progressStore.save(progress);
  const attempt = ensureExamAttempt(session.scope);
  attempt.submitted = true;
  attempt.responses = session.examResponses ?? {};
  const attemptsSaved = saveExamAttempts();
  session.submitted = true;
  renderPractice({ keepScroll: true, focusId: 'exam-result' });
  if (!progressSaved || !attemptsSaved) {
    notify('试卷已判分，但部分结果无法写入浏览器本地存储，刷新后可能丢失。', 'warning');
  } else {
    notify('已交卷并完成判分。', 'success');
  }
}

function handleDelegatedClick(event) {
  if (!(event.target instanceof Element)) {
    return;
  }
  const trigger = event.target.closest('button[data-action]');
  if (!trigger || !appRoot.contains(trigger)) {
    return;
  }
  const action = trigger.dataset.action;
  if (action === 'retry') {
    handleRetry(trigger.dataset.questionId);
  } else if (action === 'submit-exam') {
    handleExamSubmit();
  } else if (action === 'go-question' && session) {
    goToItem(Number(trigger.dataset.index));
  }
}

function handleRoute() {
  try {
    const route = parseRoute(window.location.hash);
    if (route.name === 'home') {
      session = null;
      renderHome();
      window.scrollTo(0, 0);
      return;
    }
    if (route.name === 'practice') {
      const chapter = bank.course.chapters.find((item) => item.id === route.chapterId);
      if (!chapter) {
        session = null;
        renderNotFound();
        window.scrollTo(0, 0);
        return;
      }
      const items = chapterItems(chapter.id);
      if (items.length === 0) {
        session = null;
        renderEmptyChapter(chapter);
        window.scrollTo(0, 0);
        return;
      }
      session = {
        mode: 'chapter',
        scope: chapter.id,
        chapterId: chapter.id,
        chapter,
        items,
        questions: chapterQuestions(chapter.id),
        seed: route.seed || makeSeed(),
        index: 0,
      };
      replacePracticeHash();
      renderPractice();
      window.scrollTo(0, 0);
      return;
    }
    if (route.name === 'exam') {
      const seed = route.seed || makeSeed();
      let drawn;
      try {
        drawn = drawExam(bank, seed);
      } catch (error) {
        session = null;
        renderModeError('exam', error instanceof Error ? error.message : String(error));
        window.scrollTo(0, 0);
        return;
      }
      const scope = `exam:${seed}`;
      const attempt = ensureExamAttempt(scope);
      session = {
        mode: 'exam',
        scope,
        seed,
        items: drawn.items,
        questions: drawn.items.flatMap(itemQuestions),
        summary: { ...drawn.summary, total: drawn.summary.slots },
        examResponses: attempt.responses,
        submitted: Boolean(attempt.submitted),
        index: 0,
        title: '考试模式',
        description: '从全题库随机抽取 40 个选择题槽位和 7 道大题，共 47 个题目槽位；选择题每题 2 分，满分 80 分，简答题不计分。',
      };
      replacePracticeHash();
      renderPractice();
      window.scrollTo(0, 0);
      return;
    }
    if (route.name === 'random') {
      const seed = route.seed || makeSeed();
      let drawn;
      try {
        drawn = drawRandom(bank, { seed, choiceSlots: route.choice, essayCount: route.essay });
      } catch (error) {
        session = null;
        renderModeError('random', error instanceof Error ? error.message : String(error));
        window.scrollTo(0, 0);
        return;
      }
      const request = drawn.request;
      const summary = { ...drawn.summary, total: drawn.summary.slots };
      const scope = `random:${seed}:${request.choiceSlots ?? 'any'}:${request.essayCount ?? 'any'}`;
      const description = request.unrestrictedTotal !== null
        ? `本次随机掉落 ${summary.slots} 个题目槽位（选择题 ${summary.choiceSlots} 个、大题 ${summary.essayCount} 道），类型不限。`
        : `按指定条件抽取：选择题 ${summary.choiceSlots} 个槽位、大题 ${summary.essayCount} 道，共 ${summary.slots} 个题目槽位。`;
      session = {
        mode: 'random',
        scope,
        seed,
        items: drawn.items,
        questions: drawn.items.flatMap(itemQuestions),
        summary,
        request,
        index: 0,
        title: '随机掉落模式',
        description,
      };
      replacePracticeHash();
      renderPractice();
      window.scrollTo(0, 0);
      return;
    }
    session = null;
    renderNotFound();
    window.scrollTo(0, 0);
  } catch (error) {
    console.error(error);
    session = null;
    renderFatal(error);
  }
}

async function init() {
  try {
    const response = await fetch(new URL('../data/bank.json', import.meta.url));
    if (!response.ok) {
      throw new Error(`加载 data/bank.json 失败（HTTP ${response.status}）`);
    }
    bank = await response.json();
    questionById = new Map(bank.questions.map((question) => [question.id, question]));
    progressStore = createProgressStore(window.localStorage);
    progress = progressStore.load();
    examAttempts = loadExamAttempts();
    appRoot.addEventListener('click', handleDelegatedClick);
    appRoot.addEventListener('change', handlePracticeInput);
    appRoot.addEventListener('input', handlePracticeInput);
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  } catch (error) {
    console.error(error);
    renderFatal(error);
  }
}

init();

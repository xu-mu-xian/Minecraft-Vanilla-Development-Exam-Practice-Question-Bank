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
import { renderMarkdown } from './markdown.js';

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

const appRoot = document.querySelector('#app');

let bank = null;
let progressStore = null;
let progress = createEmptyProgress();
let session = null;
let toastTimer = null;

function siteName() {
  return bank?.course.title || 'MCVD 练习站';
}

function setTitle(part = '') {
  document.title = part ? `${part} · ${siteName()}` : `${siteName()} · Minecraft 原版开发题库`;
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
        <span>${esc(title)}</span>
      </a>
      <span class="topbar-note">公开题库 · 本地判分</span>
    </div>
  </header>`;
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

function chapterQuestions(chapterId) {
  return bank.questions.filter((question) => question.chapter === chapterId);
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

function parseRoute(hash) {
  const raw = String(hash ?? '').replace(/^#/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  if (pathPart === '' || pathPart === '/') {
    return { name: 'home' };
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
  const params = new URLSearchParams(queryPart);
  const seed = (params.get('seed') ?? '').trim().slice(0, 64);
  return { name: 'practice', chapterId, seed };
}

function replacePracticeHash() {
  if (!session) {
    return;
  }
  const hash = practiceHash(session.chapterId, session.seed);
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
  renderHome();
  notify('已清除本机进度。', 'success');
}

function scrollToChapters() {
  appRoot.querySelector('#chapters')?.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

function renderHome() {
  setTitle();
  const chapterSummaries = bank.course.chapters.map((chapter) => {
    const questions = chapterQuestions(chapter.id);
    return { chapter, questions, summary: summarizeChapter(progress, chapter.id, questions) };
  });
  const totalQuestions = bank.questions.length;
  const totalAnswered = chapterSummaries.reduce((sum, item) => sum + item.summary.answered, 0);
  const totalCorrect = chapterSummaries.reduce((sum, item) => sum + item.summary.correct, 0);
  const presentTypes = TYPE_ORDER.filter((type) => (bank.stats.byType[type] ?? 0) > 0).length;
  const firstWithQuestions = chapterSummaries.find((item) => item.questions.length > 0);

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
  const intro = bank.course.description ? `${esc(bank.course.description)}。` : '';

  const content = `
    <section class="hero" aria-labelledby="hero-heading">
      <div class="hero-copy">
        <p class="eyebrow">PUBLIC QUESTION BANK / STATIC PRACTICE</p>
        <h1 id="hero-heading">把题做一遍，<br><span>把原理弄明白。</span></h1>
        <p class="lead">${intro}题目以公开的 Markdown 编写，构建时打包为纯静态站点；选项可按随机种子重排，框架也支持题目数据生成，判分与作答记录都在浏览器本地完成。</p>
        <div class="hero-actions">
          <button type="button" class="button primary" id="browse-chapters">浏览章节目录 <span aria-hidden="true">↓</span></button>
          ${firstPracticeLink}
        </div>
      </div>
      <div class="build-card" aria-hidden="true">
        <div class="build-head">
          <span class="build-dots"><i></i><i></i><i></i></span>
          <span>build.log</span>
        </div>
        <pre class="build-body"><span class="prompt">$</span> npm run build
<span class="ok">✓</span> ${totalQuestions} questions · ${bank.course.chapters.length} chapters
<span class="ok">✓</span> dist/ static files
<span class="comment"># no server · no login</span>

<span class="path">bank/</span>
├─ content/   <span class="comment">← Markdown 题库与生成器</span>
└─ dist/      <span class="comment">← 可直接托管的静态站点</span></pre>
        <div class="build-foot"><span>Markdown → Static site</span><span>纯前端</span></div>
      </div>
    </section>

    <section class="stat-strip" aria-label="题库概况">
      <div class="stat"><span class="stat-number accent-text">${totalQuestions}</span><span class="stat-label">道可练习题</span></div>
      <div class="stat"><span class="stat-number">${bank.course.chapters.length}</span><span class="stat-label">个章节</span></div>
      <div class="stat"><span class="stat-number">${presentTypes}</span><span class="stat-label">种题型</span></div>
      <div class="stat"><span class="stat-number">${totalAnswered}<small> / ${totalQuestions}</small></span><span class="stat-label">本机已答 · 答对 ${totalCorrect}</span></div>
    </section>

    <section id="chapters" class="chapters-section" aria-labelledby="chapters-heading">
      <div class="section-head">
        <div>
          <p class="section-kicker">CHAPTERS</p>
          <h2 id="chapters-heading">章节目录</h2>
        </div>
        <p class="section-note">按章节练习；每个章节独立记录进度。</p>
      </div>
      <div class="notice"><strong>迁移进度：</strong>当前已收录 ${totalQuestions} 道题，按《习题册》的 ${bank.course.chapters.length} 个章节组织；尚未录入题目的章节会先显示为“题目待迁移”。目前录入的题目暂未启用数据随机。</div>
      <div class="chapter-grid">
        ${chapterCards}
      </div>
      <div class="local-progress-bar">
        <span>作答记录只保存在当前浏览器，不会上传；清除浏览器站点数据也会丢失进度。</span>
        <button type="button" class="button ghost small" id="clear-progress"${totalAnswered === 0 ? ' disabled' : ''}>清除本机进度</button>
      </div>
    </section>
  `;

  appRoot.innerHTML = frame(content);
  appRoot.querySelector('#browse-chapters')?.addEventListener('click', scrollToChapters);
  appRoot.querySelector('#clear-progress')?.addEventListener('click', handleClearProgress);
}

function renderChoiceArea(question, instance, record) {
  const graded = Boolean(record);
  const isMultiple = question.type === 'multiple';
  const inputType = isMultiple ? 'checkbox' : 'radio';
  const selected = new Set(record?.selected ?? []);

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
    feedback = `<div id="answer-feedback" class="answer-feedback ${isCorrect ? 'correct' : 'incorrect'}" role="status" tabindex="-1">
      <strong>${isCorrect ? '回答正确' : '回答错误'}</strong>
      <span class="feedback-detail">正确答案：${esc(correctLabels)} · ${note}</span>
    </div>`;
  }

  const actions = graded
    ? `<div class="form-actions">
        <button type="button" class="button secondary" data-action="retry">重做此题</button>
        <span class="action-hint">清除本题作答；随机题会换一组数据</span>
      </div>`
    : `<div class="form-actions">
        <button type="submit" class="button primary">提交答案</button>
        <span class="action-hint">${isMultiple ? '多选题：全部选对才得分' : '提交后显示答案解析'}</span>
      </div>`;

  const analysis = graded
    ? `<section class="review-panel" id="review-panel" aria-label="答案解析">
        <div class="review-block">
          <p class="review-label">解析</p>
          <div class="prose">${renderMarkdown(instance.analysis)}</div>
        </div>
      </section>`
    : '';

  return `<form id="answer-form" class="question-form" novalidate>
    <fieldset class="options${graded ? ' is-graded' : ''}"${graded ? ' disabled' : ''}>
      <legend class="sr-only">${isMultiple ? '选择所有正确选项' : '选择一个正确选项'}</legend>
      ${optionsHtml}
    </fieldset>
    <div id="form-error" class="form-error" role="alert" hidden></div>
    ${feedback}
    ${actions}
  </form>
  ${analysis}`;
}

function renderEssayArea(question, instance, record) {
  const saved = Boolean(record);
  const feedbackAndReference = saved
    ? `<div id="answer-feedback" class="answer-feedback ungraded" role="status" tabindex="-1">
        <strong>答案已保存 · 本题不计分</strong>
        <span class="feedback-detail">对照参考答案自评，也可以修改答案后再次保存。</span>
      </div>
      <section id="reference-panel" class="review-panel" tabindex="-1" aria-label="参考答案与解析">
        <div class="review-block">
          <p class="review-label">参考答案</p>
          <div class="prose">${renderMarkdown(instance.reference)}</div>
        </div>
        <div class="review-block">
          <p class="review-label">解析</p>
          <div class="prose">${renderMarkdown(instance.analysis)}</div>
        </div>
        <div class="form-actions">
          <button type="button" class="button secondary" data-action="retry">重做此题</button>
          <span class="action-hint">清除本题作答；随机题会换一组数据</span>
        </div>
      </section>`
    : '';
  return `<form id="answer-form" class="question-form" novalidate>
    <div class="essay-area">
      <label class="field-label" for="essay-answer">你的答案</label>
      <textarea id="essay-answer" name="answer" rows="6" placeholder="写下你的回答……">${esc(record?.answer ?? '')}</textarea>
      <p class="field-hint">简答题不计分。保存后可对照参考答案自评，也可以继续修改并更新。</p>
    </div>
    <div id="form-error" class="form-error" role="alert" hidden></div>
    <div class="form-actions">
      <button type="submit" class="button primary">${saved ? '更新保存的答案' : '保存并查看参考答案'}</button>
    </div>
  </form>
  ${feedbackAndReference}`;
}

function bindPracticeEvents() {
  const previous = appRoot.querySelector('#prev-question');
  const next = appRoot.querySelector('#next-question');
  const reseed = appRoot.querySelector('#reseed-button');
  const form = appRoot.querySelector('#answer-form');

  previous?.addEventListener('click', () => goToQuestion(session ? session.index - 1 : -1));
  next?.addEventListener('click', () => goToQuestion(session ? session.index + 1 : -1));
  reseed?.addEventListener('click', handleReseed);
  form?.addEventListener('submit', handleSubmit);
}

function renderPractice({ keepScroll = false, focusId = null } = {}) {
  if (!session) {
    return;
  }
  const scrollY = window.scrollY;
  const { chapter, questions, index, chapterId } = session;
  const question = questions[index];
  const record = activeRecord(progress, chapterId, question);
  const instanceSeed = record ? record.seed : session.seed;

  let instance;
  try {
    instance = instantiateQuestion(question, { generators, seed: instanceSeed });
  } catch (error) {
    console.error(error);
    setTitle(chapter.title);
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

  setTitle(`${chapter.title} · 练习`);
  const summary = summarizeChapter(progress, chapterId, questions);
  const percent = summary.total > 0 ? Math.round((summary.answered / summary.total) * 100) : 0;
  const chapterIndex = bank.course.chapters.findIndex((item) => item.id === chapterId);
  const meta = TYPE_META[question.type];
  const flags = [
    question.shuffleOptions ? '<span class="meta-flag">选项随机</span>' : '',
    question.generator ? '<span class="meta-flag">数据随机</span>' : '',
  ].filter(Boolean).join('');
  const typeHint = meta.hint ? `<span class="type-hint">${meta.hint}</span>` : '';

  const navButtons = questions.map((item, itemIndex) => {
    const itemRecord = activeRecord(progress, chapterId, item);
    const statusClass = itemRecord ? ` is-${itemRecord.status}` : '';
    const mark = itemRecord ? (STATUS_GLYPH[itemRecord.status] ?? '') : '';
    const statusLabel = itemRecord ? (STATUS_TEXT[itemRecord.status] ?? '已作答') : '未作答';
    const currentClass = itemIndex === index ? ' is-current' : '';
    return `<button type="button" class="nav-pill${statusClass}${currentClass}" data-action="go-question" data-index="${itemIndex}" aria-label="第 ${itemIndex + 1} 题，${statusLabel}${itemIndex === index ? '，当前题' : ''}"${itemIndex === index ? ' aria-current="true"' : ''}>
      <span class="nav-number">${itemIndex + 1}</span>
      <span class="nav-mark" aria-hidden="true">${mark}</span>
    </button>`;
  }).join('\n');

  const currentUsesSavedSeed = instanceSeed !== session.seed;
  const seedHint = currentUsesSavedSeed
    ? `当前题已作答，显示的是作答时种子 ${esc(instanceSeed)} 的版本。`
    : '已作答的题目会保留作答时的题面与选项顺序；“重做此题”会清除该题作答，随机题会换一组数据。';
  const answerArea = question.type === 'essay'
    ? renderEssayArea(question, instance, record)
    : renderChoiceArea(question, instance, record);

  const content = `
    <div class="practice-head">
      <a class="back-link" href="#/">← 返回章节目录</a>
      <p class="eyebrow">PRACTICE / CHAPTER ${String(chapterIndex + 1).padStart(2, '0')}</p>
      <h1>${esc(chapter.title)}</h1>
      ${chapter.description ? `<p class="lead">${esc(chapter.description)}</p>` : ''}
    </div>

    <section class="practice-toolbar" aria-label="练习状态与随机种子">
      <div class="toolbar-progress">
        <div class="toolbar-line"><span>第 <strong>${index + 1}</strong> / ${summary.total} 题</span><span>已答 ${summary.answered} · 答对 ${summary.correct}</span></div>
        <div class="progress" role="progressbar" aria-label="本章作答进度" aria-valuemin="0" aria-valuemax="${summary.total}" aria-valuenow="${summary.answered}"><span style="width:${percent}%"></span></div>
      </div>
      <div class="toolbar-seed">
        <span class="seed-label">随机种子 <code>${esc(session.seed)}</code></span>
        <button type="button" class="button ghost small" id="reseed-button">换一组随机数据</button>
      </div>
    </section>
    <p class="toolbar-hint">${seedHint}</p>

    <nav class="question-nav" aria-label="题目导航">${navButtons}</nav>

    <article class="question-card">
      <div class="question-meta">
        <span class="type-badge">${meta.label}</span>
        ${typeHint}
        ${flags}
      </div>
      <h2>${esc(question.title || `第 ${index + 1} 题`)}</h2>
      <div class="prose question-stem">${renderMarkdown(instance.prompt)}</div>
      ${answerArea}
    </article>

    <div class="question-pager">
      <button type="button" class="button ghost" id="prev-question"${index === 0 ? ' disabled' : ''}>← 上一题</button>
      <button type="button" class="button ghost" id="next-question"${index === questions.length - 1 ? ' disabled' : ''}>下一题 →</button>
    </div>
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

function goToQuestion(nextIndex) {
  if (!session || !Number.isInteger(nextIndex) || nextIndex < 0 || nextIndex >= session.questions.length) {
    return;
  }
  session.index = nextIndex;
  renderPractice();
}

function handleReseed() {
  if (!session) {
    return;
  }
  session.seed = makeSeed();
  replacePracticeHash();
  renderPractice({ keepScroll: true });
  notify('已生成新的随机种子；已作答的题目会继续显示作答时的题面。', 'info');
}

function handleRetry() {
  if (!session) {
    return;
  }
  const question = session.questions[session.index];
  const removed = deleteRecord(progress, session.chapterId, question.id);
  if (!removed) {
    return;
  }
  const saved = progressStore.save(progress);
  session.seed = makeSeed();
  replacePracticeHash();
  renderPractice({ keepScroll: true });
  appRoot.querySelector('.question-card')?.scrollIntoView({ block: 'start', behavior: 'auto' });
  if (!saved) {
    notify('已清除本题作答，但无法写入浏览器本地存储。', 'warning');
  } else {
    notify('已清除本题作答，可以重新作答。', 'success');
  }
}

function showFormError(message, focusTarget) {
  const errorBox = appRoot.querySelector('#form-error');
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
  const question = session.questions[session.index];
  const record = activeRecord(progress, session.chapterId, question);

  if (question.type === 'essay') {
    const textarea = appRoot.querySelector('#essay-answer');
    const answer = textarea ? textarea.value.trim() : '';
    if (answer.length === 0) {
      showFormError('请先写下你的答案，再保存。', textarea);
      return;
    }
    const usedSeed = record ? record.seed : session.seed;
    setRecord(progress, session.chapterId, {
      id: question.id,
      revision: question.revision,
      seed: usedSeed,
      status: 'ungraded',
      selected: [],
      answer,
    });
    const saved = progressStore.save(progress);
    renderPractice({ keepScroll: true, focusId: 'reference-panel' });
    if (!saved) {
      notify('答案已保存在当前页面，但无法写入浏览器本地存储。', 'warning');
    }
    return;
  }

  if (record) {
    return;
  }
  const selected = [...appRoot.querySelectorAll('#answer-form input[name="choice"]:checked')].map((input) => input.value);
  if (selected.length === 0) {
    showFormError(
      question.type === 'multiple' ? '请至少选择一个选项。' : '请先选择一个选项。',
      appRoot.querySelector('#answer-form input[name="choice"]'),
    );
    return;
  }

  let instance;
  try {
    instance = instantiateQuestion(question, { generators, seed: session.seed });
  } catch (error) {
    console.error(error);
    showFormError(`题目实例化失败：${error instanceof Error ? error.message : String(error)}`);
    return;
  }
  const correctLabels = instance.options.filter((option) => option.correct).map((option) => option.label);
  const isCorrect = selected.length === correctLabels.length && selected.every((label) => correctLabels.includes(label));
  setRecord(progress, session.chapterId, {
    id: question.id,
    revision: question.revision,
    seed: session.seed,
    status: isCorrect ? 'correct' : 'incorrect',
    selected,
    answer: null,
  });
  const saved = progressStore.save(progress);
  renderPractice({ keepScroll: true, focusId: 'answer-feedback' });
  if (!saved) {
    notify('这道题已完成判分，但无法写入浏览器本地存储，刷新后可能丢失。', 'warning');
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
    handleRetry();
  } else if (action === 'go-question' && session) {
    goToQuestion(Number(trigger.dataset.index));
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
      const questions = chapterQuestions(chapter.id);
      if (questions.length === 0) {
        session = null;
        renderEmptyChapter(chapter);
        window.scrollTo(0, 0);
        return;
      }
      session = {
        chapterId: chapter.id,
        chapter,
        questions,
        seed: route.seed || makeSeed(),
        index: 0,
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
    progressStore = createProgressStore(window.localStorage);
    progress = progressStore.load();
    appRoot.addEventListener('click', handleDelegatedClick);
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  } catch (error) {
    console.error(error);
    renderFatal(error);
  }
}

init();

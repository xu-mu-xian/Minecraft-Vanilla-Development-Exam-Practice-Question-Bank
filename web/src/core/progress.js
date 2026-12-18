export const PROGRESS_KEY = 'mcvd-practice-progress-v1';
export const PROGRESS_VERSION = 1;

const STATUSES = new Set(['correct', 'incorrect', 'ungraded']);
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function createEmptyProgress() {
  return { version: PROGRESS_VERSION, chapters: {} };
}

function sanitizeRecord(record) {
  if (!isPlainObject(record)) {
    return null;
  }
  if (
    typeof record.id !== 'string'
    || typeof record.revision !== 'string'
    || typeof record.seed !== 'string'
    || record.seed.length === 0
    || !STATUSES.has(record.status)
    || !Array.isArray(record.selected)
    || !record.selected.every((label) => typeof label === 'string')
    || (record.answer !== null && typeof record.answer !== 'string')
  ) {
    return null;
  }
  return {
    id: record.id,
    revision: record.revision,
    seed: record.seed,
    status: record.status,
    selected: [...record.selected],
    answer: record.answer ?? null,
  };
}

export function parseProgress(raw) {
  const empty = createEmptyProgress();
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return empty;
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return empty;
  }
  if (!isPlainObject(parsed) || parsed.version !== PROGRESS_VERSION || !isPlainObject(parsed.chapters)) {
    return empty;
  }

  for (const [chapterId, entry] of Object.entries(parsed.chapters)) {
    if (UNSAFE_KEYS.has(chapterId) || !isPlainObject(entry) || !Array.isArray(entry.questions)) {
      continue;
    }
    const records = [];
    const seen = new Set();
    for (const rawRecord of entry.questions) {
      const record = sanitizeRecord(rawRecord);
      if (record && !seen.has(record.id)) {
        records.push(record);
        seen.add(record.id);
      }
    }
    if (records.length > 0) {
      empty.chapters[chapterId] = { questions: records };
    }
  }
  return empty;
}

export function getRecord(progress, chapterId, questionId) {
  if (!isPlainObject(progress?.chapters) || !Object.hasOwn(progress.chapters, chapterId)) {
    return null;
  }
  const entry = progress.chapters[chapterId];
  if (!isPlainObject(entry) || !Array.isArray(entry.questions)) {
    return null;
  }
  return entry.questions.find((record) => record.id === questionId) ?? null;
}

export function setRecord(progress, chapterId, record) {
  const clean = sanitizeRecord(record);
  if (!clean) {
    throw new Error('作答记录格式无效');
  }
  if (!isPlainObject(progress.chapters)) {
    progress.chapters = {};
  }
  const entry = progress.chapters[chapterId] ?? { questions: [] };
  const existingIndex = entry.questions.findIndex((item) => item.id === clean.id);
  if (existingIndex >= 0) {
    entry.questions[existingIndex] = clean;
  } else {
    entry.questions.push(clean);
  }
  progress.chapters[chapterId] = entry;
  return progress;
}

export function deleteRecord(progress, chapterId, questionId) {
  if (!isPlainObject(progress?.chapters) || !Object.hasOwn(progress.chapters, chapterId)) {
    return false;
  }
  const entry = progress.chapters[chapterId];
  if (!isPlainObject(entry) || !Array.isArray(entry.questions)) {
    return false;
  }
  const nextQuestions = entry.questions.filter((record) => record.id !== questionId);
  const removed = nextQuestions.length !== entry.questions.length;
  if (nextQuestions.length === 0) {
    delete progress.chapters[chapterId];
  } else {
    entry.questions = nextQuestions;
  }
  return removed;
}

export function activeRecord(progress, chapterId, question) {
  const record = getRecord(progress, chapterId, question.id);
  return record && record.revision === question.revision ? record : null;
}

export function summarizeChapter(progress, chapterId, questions) {
  let answered = 0;
  let correct = 0;
  for (const question of questions) {
    const record = activeRecord(progress, chapterId, question);
    if (record) {
      answered += 1;
      if (record.status === 'correct') {
        correct += 1;
      }
    }
  }
  return { total: questions.length, answered, correct };
}

export function createProgressStore(storage) {
  return {
    load() {
      try {
        return parseProgress(storage?.getItem(PROGRESS_KEY) ?? null);
      } catch {
        return createEmptyProgress();
      }
    },
    save(progress) {
      try {
        storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
        return true;
      } catch {
        return false;
      }
    },
    clear() {
      try {
        storage.removeItem(PROGRESS_KEY);
        return true;
      } catch {
        return false;
      }
    },
  };
}

import { createRng } from './random.js';

export const EXAM_RULES = Object.freeze({
  totalSlots: 47,
  choiceSlots: 40,
  essayCount: 7,
  pointsPerChoice: 2,
  maxScore: 80,
});

export const RANDOM_RULES = Object.freeze({
  defaultSlots: 5,
  maxSlots: 50,
});

export function isChoiceQuestion(question) {
  return Boolean(question) && question.type !== 'essay';
}

export function classifyItem(item, questionById) {
  const questions = item.questionIds.map((id) => questionById.get(id)).filter(Boolean);
  if (questions.length === 0) {
    return 'empty';
  }
  if (questions.every(isChoiceQuestion)) {
    return 'choice';
  }
  if (questions.every((question) => question.type === 'essay')) {
    return 'essay';
  }
  return 'mixed';
}

export function getModulePools(bank) {
  const questionById = new Map(bank.questions.map((question) => [question.id, question]));
  const pools = { choice: [], essay: [] };
  for (const item of bank.items) {
    const kind = classifyItem(item, questionById);
    if (kind === 'choice' || kind === 'essay') {
      pools[kind].push(item);
    }
  }
  return pools;
}

export function summarizeSelection(items, questionById) {
  let slots = 0;
  let choiceSlots = 0;
  let essayCount = 0;
  let choiceGroups = 0;
  let essayGroups = 0;
  let materialGroups = 0;
  for (const item of items) {
    slots += item.slots;
    if (item.kind === 'material') {
      materialGroups += 1;
    }
    const questions = item.questionIds.map((id) => questionById.get(id)).filter(Boolean);
    const choices = questions.filter(isChoiceQuestion).length;
    const essays = questions.length - choices;
    choiceSlots += choices;
    essayCount += essays;
    if (choices > 0) {
      choiceGroups += 1;
    }
    if (essays > 0) {
      essayGroups += 1;
    }
  }
  return {
    slots,
    choiceSlots,
    essayCount,
    essaySlots: slots - choiceSlots,
    choiceGroups,
    essayGroups,
    materialGroups,
    items: items.length,
  };
}

/**
 * Sample a subset of items whose slots add up exactly to targetSlots.
 * Items are atomic here: a material item is always kept with all its
 * subquestions. Dynamic programming makes the target exact; the order of
 * candidates is fixed so the same seed always produces the same result.
 */
export function sampleBySlots(items, targetSlots, rng) {
  if (!Number.isInteger(targetSlots) || targetSlots < 0) {
    throw new Error('槽位数量必须是非负整数。');
  }
  if (targetSlots === 0) {
    return [];
  }
  const candidates = [...items]
    .filter((item) => item.slots > 0)
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const count = candidates.length;
  const ways = Array.from({ length: count + 1 }, () => new Float64Array(targetSlots + 1));
  ways[count][0] = 1;
  for (let i = count - 1; i >= 0; i -= 1) {
    const weight = candidates[i].slots;
    for (let sum = 0; sum <= targetSlots; sum += 1) {
      ways[i][sum] = ways[i + 1][sum] + (sum >= weight ? ways[i + 1][sum - weight] : 0);
    }
  }
  if (!(ways[0][targetSlots] > 0)) {
    return null;
  }
  const chosen = [];
  let remaining = targetSlots;
  for (let i = 0; i < count && remaining > 0; i += 1) {
    const weight = candidates[i].slots;
    const withWays = weight <= remaining ? ways[i + 1][remaining - weight] : 0;
    const totalWays = ways[i][remaining];
    if (withWays > 0 && rng.next() * totalWays < withWays) {
      chosen.push(candidates[i]);
      remaining -= weight;
    }
  }
  if (remaining !== 0) {
    return null;
  }
  return chosen;
}

export function parseRandomField(raw) {
  if (raw === undefined || raw === null) {
    return { present: false, value: null };
  }
  const text = String(raw).trim();
  if (text === '') {
    return { present: false, value: null };
  }
  if (!/^\d+$/.test(text)) {
    return { present: true, invalid: true, value: null };
  }
  const value = Number(text);
  if (!Number.isSafeInteger(value)) {
    return { present: true, invalid: true, value: null };
  }
  return { present: true, invalid: false, value };
}

/**
 * Normalize optional choice/essay inputs.
 * - both omitted/blank: unrestricted random draw of five slots
 * - either field present: the omitted field counts as 0
 */
export function normalizeRandomRequest(choiceRaw, essayRaw) {
  const choice = parseRandomField(choiceRaw);
  const essay = parseRandomField(essayRaw);
  if (choice.invalid || essay.invalid) {
    return { error: '抽取数量必须是大于等于 0 的整数。' };
  }
  if (!choice.present && !essay.present) {
    return { unrestrictedTotal: RANDOM_RULES.defaultSlots, choiceSlots: null, essayCount: null };
  }
  const choiceSlots = choice.present ? choice.value : 0;
  const essayCount = essay.present ? essay.value : 0;
  if (choiceSlots + essayCount === 0) {
    return { error: '请至少抽取 1 个题目槽位。' };
  }
  if (choiceSlots + essayCount > RANDOM_RULES.maxSlots) {
    return { error: `单次最多抽取 ${RANDOM_RULES.maxSlots} 个题目槽位，请调低数量。` };
  }
  return { unrestrictedTotal: null, choiceSlots, essayCount };
}

export function drawExam(bank, seed) {
  const questionById = new Map(bank.questions.map((question) => [question.id, question]));
  const pools = getModulePools(bank);
  const rng = createRng(`${seed}:exam`);
  const choiceItems = sampleBySlots(pools.choice, EXAM_RULES.choiceSlots, rng);
  if (!choiceItems) {
    throw new Error(`题库中的选择题不足，无法凑齐 ${EXAM_RULES.choiceSlots} 个选择题槽位。`);
  }
  if (pools.essay.length < EXAM_RULES.essayCount) {
    throw new Error(`题库中的大题不足，无法凑齐 ${EXAM_RULES.essayCount} 道大题。`);
  }
  const essayItems = rng.shuffle(pools.essay).slice(0, EXAM_RULES.essayCount);
  const orderedChoice = rng.shuffle(choiceItems);
  const orderedEssay = rng.shuffle(essayItems);
  const items = [...orderedChoice, ...orderedEssay];
  const summary = summarizeSelection(items, questionById);
  if (summary.slots !== EXAM_RULES.totalSlots) {
    throw new Error(`试卷槽位数量异常：应为 ${EXAM_RULES.totalSlots}，实际为 ${summary.slots}。`);
  }
  return {
    mode: 'exam',
    seed,
    items,
    choiceItems: orderedChoice,
    essayItems: orderedEssay,
    summary,
    rules: { ...EXAM_RULES },
  };
}

export function drawRandom(bank, { seed, choiceSlots = null, essayCount = null }) {
  const questionById = new Map(bank.questions.map((question) => [question.id, question]));
  const pools = getModulePools(bank);
  const rng = createRng(`${seed}:random`);
  const request = normalizeRandomRequest(choiceSlots, essayCount);
  if (request.error) {
    throw new Error(request.error);
  }

  if (request.unrestrictedTotal !== null) {
    const picked = sampleBySlots(bank.items, request.unrestrictedTotal, rng);
    if (!picked) {
      throw new Error(`题库中的题目不足，无法抽取 ${request.unrestrictedTotal} 个槽位。`);
    }
    const items = rng.shuffle(picked);
    return {
      mode: 'random',
      seed,
      items,
      request: { unrestrictedTotal: request.unrestrictedTotal, choiceSlots: null, essayCount: null },
      summary: summarizeSelection(items, questionById),
    };
  }

  const choiceRequested = request.choiceSlots;
  const essayRequested = request.essayCount;
  const essayPoolSlots = pools.essay.reduce((sum, item) => sum + item.slots, 0);
  if (essayRequested > pools.essay.length) {
    throw new Error(`题库目前只有 ${pools.essay.length} 道大题，请把大题数量调低。`);
  }
  const selectedEssays = rng.shuffle(pools.essay).slice(0, essayRequested);
  const selectedChoice = choiceRequested > 0 ? sampleBySlots(pools.choice, choiceRequested, rng) : [];
  if (selectedChoice === null) {
    const available = pools.choice.reduce((sum, item) => sum + item.slots, 0);
    throw new Error(`题库目前有 ${available} 个选择题槽位，无法抽取 ${choiceRequested} 个槽位。`);
  }
  const choiceItems = rng.shuffle(selectedChoice);
  const essayItems = rng.shuffle(selectedEssays);
  const items = [...choiceItems, ...essayItems];
  const summary = summarizeSelection(items, questionById);
  if (summary.slots > RANDOM_RULES.maxSlots) {
    throw new Error(`单次最多抽取 ${RANDOM_RULES.maxSlots} 个题目槽位，请调低数量。`);
  }
  if (summary.slots !== choiceRequested + essayRequested) {
    throw new Error('抽题数量与请求不一致，请重试。');
  }
  return {
    mode: 'random',
    seed,
    items,
    choiceItems,
    essayItems,
    request: { unrestrictedTotal: null, choiceSlots: choiceRequested, essayCount: essayRequested },
    summary,
    available: { choiceSlots: pools.choice.reduce((sum, item) => sum + item.slots, 0), essayCount: pools.essay.length, essaySlots: essayPoolSlots },
  };
}

export function buildRandomHash(seed, choice, essay) {
  const params = new URLSearchParams();
  params.set('seed', seed);
  if (choice !== undefined && choice !== null && String(choice).trim() !== '') {
    params.set('choice', String(choice).trim());
  }
  if (essay !== undefined && essay !== null && String(essay).trim() !== '') {
    params.set('essay', String(essay).trim());
  }
  return `#/random?${params.toString()}`;
}

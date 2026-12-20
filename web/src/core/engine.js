import { createRng, interpolateMarkdown } from './random.js';

export const QUESTION_TYPES = Object.freeze(['single', 'multiple', 'true_false', 'essay']);
export const CHOICE_TYPES = Object.freeze(['single', 'multiple', 'true_false']);
export const OPTION_COUNT_MIN = 2;
export const OPTION_COUNT_MAX = 10;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateVars(vars, questionId, generatorName) {
  if (!isPlainObject(vars)) {
    throw new Error(`题目 ${questionId} 的生成器 "${generatorName}" 返回的 vars 必须是对象`);
  }
  for (const [key, value] of Object.entries(vars)) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) {
      throw new Error(`题目 ${questionId} 的生成器 "${generatorName}" 返回了非法变量名 "${key}"`);
    }
    if (!['string', 'number', 'boolean'].includes(typeof value) || (typeof value === 'number' && !Number.isFinite(value))) {
      throw new Error(`题目 ${questionId} 的生成器 "${generatorName}" 的变量 "${key}" 必须是字符串、有限数字或布尔值`);
    }
  }
}

/**
 * 把题库中的一道题实例化成渲染所需的文本与选项。
 * 同一个 (题目, seed) 总是得到相同的题干、选项顺序和正确答案。
 */
export function instantiateQuestion(question, { generators = {}, seed = 'seed' } = {}) {
  if (!isPlainObject(question)) {
    throw new Error('题目数据必须是对象');
  }
  if (!QUESTION_TYPES.includes(question.type)) {
    throw new Error(`题目 ${question.id ?? '(未知)'} 的题型 "${question.type}" 不受支持`);
  }

  const questionId = String(question.id ?? '(未知)');
  const title = question.title ?? '';
  if (typeof title !== 'string') {
    throw new Error(`题目 ${questionId} 的 title 必须是字符串`);
  }

  const rng = createRng(seed);
  const generatorName = question.generator ?? null;
  let vars = {};
  let rawOptions;

  if (generatorName) {
    if (typeof generatorName !== 'string') {
      throw new Error(`题目 ${questionId} 的 generator 必须是字符串`);
    }
    const generator = generators[generatorName];
    if (typeof generator !== 'function') {
      throw new Error(`题目 ${questionId} 引用了不存在的生成器 "${generatorName}"`);
    }

    let generated;
    try {
      generated = generator(rng);
    } catch (error) {
      throw new Error(`题目 ${questionId} 的生成器 "${generatorName}" 执行失败：${error instanceof Error ? error.message : String(error)}`);
    }
    if (!isPlainObject(generated)) {
      throw new Error(`题目 ${questionId} 的生成器 "${generatorName}" 必须返回 { vars, options? } 对象`);
    }
    vars = generated.vars ?? {};
    validateVars(vars, questionId, generatorName);
    rawOptions = generated.options;
  } else {
    rawOptions = question.options;
  }

  function fill(value, label) {
    if (typeof value !== 'string') {
      throw new Error(`题目 ${questionId} 的${label}必须是字符串`);
    }
    return generatorName ? interpolateMarkdown(value, vars, `${label}（题目 ${questionId}）`) : value;
  }

  const prompt = fill(question.prompt, '题干');
  const analysis = fill(question.analysis, '解析');
  if (question.type === 'essay') {
    if (rawOptions !== undefined) {
      throw new Error(`题目 ${questionId} 是简答题，不能包含选项`);
    }
    if (question.shuffleOptions) {
      throw new Error(`题目 ${questionId} 是简答题，不支持 shuffleOptions`);
    }
    return {
      id: question.id,
      title,
      type: question.type,
      prompt,
      analysis,
      reference: fill(question.reference, '参考答案'),
      options: [],
    };
  }

  if (typeof question.reference !== 'undefined' && question.reference !== null) {
    throw new Error(`题目 ${questionId} 是客观题，解析请写在 analysis 中，不要设置 reference`);
  }
  if (!Array.isArray(rawOptions)) {
    throw new Error(`题目 ${questionId} 缺少 options`);
  }
  if (rawOptions.length < OPTION_COUNT_MIN || rawOptions.length > OPTION_COUNT_MAX) {
    throw new Error(`题目 ${questionId} 的选项数量必须在 ${OPTION_COUNT_MIN} 到 ${OPTION_COUNT_MAX} 之间`);
  }

  const options = rawOptions.map((option, index) => {
    if (!isPlainObject(option) || typeof option.text !== 'string' || typeof option.correct !== 'boolean') {
      throw new Error(`题目 ${questionId} 的第 ${index + 1} 个选项必须包含字符串 text 和布尔值 correct`);
    }
    const text = fill(option.text, `第 ${index + 1} 个选项`);
    if (text.trim().length === 0) {
      throw new Error(`题目 ${questionId} 的第 ${index + 1} 个选项内容为空`);
    }
    return { text, correct: option.correct };
  });

  if (question.type === 'true_false' && options.length !== 2) {
    throw new Error(`题目 ${questionId} 是判断题，必须恰好有 2 个选项`);
  }

  const correctCount = options.filter((option) => option.correct).length;
  if ((question.type === 'single' || question.type === 'true_false') && correctCount !== 1) {
    throw new Error(`题目 ${questionId} 是单选题/判断题，必须恰好有 1 个正确选项`);
  }
  if (question.type === 'multiple' && correctCount < 1) {
    throw new Error(`题目 ${questionId} 是多选题，至少需要 1 个正确选项`);
  }

  const distinctTexts = new Set(options.map((option) => option.text.trim()));
  if (distinctTexts.size !== options.length) {
    throw new Error(`题目 ${questionId} 的选项文本出现了重复`);
  }

  const arranged = question.shuffleOptions ? rng.shuffle(options) : options;
  const labelledOptions = arranged.map((option, index) => ({
    label: String.fromCharCode(65 + index),
    text: option.text,
    correct: option.correct,
  }));

  return {
    id: question.id,
    title,
    type: question.type,
    prompt,
    analysis,
    reference: null,
    options: labelledOptions,
  };
}

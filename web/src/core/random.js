export const ENGINE_VERSION = '1';

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;
const FALLBACK_SEED = 0x6d2b79f5;

/** 非加密用途的稳定短哈希（FNV-1a 32 位），用于种子与内容修订号。 */
export function hashString(value) {
  const text = String(value);
  let hash = FNV_OFFSET;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function mix32(value) {
  let x = value >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97) >>> 0;
  return (x ^ (x >>> 15)) >>> 0;
}

/**
 * 创建可复现的随机数发生器。题目实例、选项顺序和随机数据都由种子决定；
 * 它不是密码学安全随机源，也不适合用于安全用途。
 */
export function createRng(seed) {
  const normalized = String(seed ?? '');
  if (normalized.length === 0) {
    throw new Error('随机种子不能为空');
  }

  let state = mix32(Number.parseInt(hashString(normalized), 16) ^ 0x9e3779b9) || FALLBACK_SEED;

  function nextUint32() {
    state = (state + 0x9e3779b9) >>> 0;
    return mix32(state);
  }

  function next() {
    return nextUint32() / 0x100000000;
  }

  return {
    seed: normalized,
    next,
    /** 返回 [min, max] 内的整数（包含两端）。 */
    int(min, max) {
      if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max) {
        throw new RangeError(`rng.int 需要整数范围且 min <= max，收到 ${min}..${max}`);
      }
      const span = max - min + 1;
      if (span > 0x100000000) {
        throw new RangeError('rng.int 的范围过大');
      }
      return min + Math.floor(next() * span);
    },
    pick(items) {
      if (!Array.isArray(items) || items.length === 0) {
        throw new RangeError('rng.pick 需要非空数组');
      }
      return items[Math.floor(next() * items.length)];
    },
    /** 返回打乱后的新数组，不修改传入数组。 */
    shuffle(items) {
      if (!Array.isArray(items)) {
        throw new TypeError('rng.shuffle 需要数组');
      }
      const result = [...items];
      for (let index = result.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(next() * (index + 1));
        [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
      }
      return result;
    },
  };
}

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

/**
 * 用生成器返回的 vars 替换 {{name}} 占位符。
 * 返回值是尚未转义的 Markdown 文本，交给关闭了原始 HTML 的 Markdown
 * 渲染器统一处理：代码块中的 `<targets>` 等尖括号会正常显示，
 * 正文中的 `<script>` 等标签仍只会作为纯文本出现，不会执行。
 */
export function interpolateMarkdown(template, vars, label = '模板') {
  return String(template).replace(/\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g, (match, key) => {
    if (!Object.prototype.hasOwnProperty.call(vars, key)) {
      throw new Error(`${label} 使用了未定义的变量 {{${key}}}`);
    }
    const value = vars[key];
    if (
      !['string', 'number', 'boolean'].includes(typeof value)
      || (typeof value === 'number' && !Number.isFinite(value))
      || (typeof value === 'string' && value.length === 0)
    ) {
      throw new Error(`${label} 的变量 ${key} 必须是非空的字符串、数字或布尔值`);
    }
    return String(value);
  });
}

/** 旧名称保留为兼容别名；当前按 Markdown 文本插值，不再预先做 HTML 转义。 */
export const interpolateHtml = interpolateMarkdown;

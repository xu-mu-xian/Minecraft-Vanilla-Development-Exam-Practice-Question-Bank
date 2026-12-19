import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as yaml from 'js-yaml';
import { rollup } from 'rollup';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import { ENGINE_VERSION, hashString } from '../src/core/random.js';
import {
  CHOICE_TYPES,
  OPTION_COUNT_MAX,
  OPTION_COUNT_MIN,
  QUESTION_TYPES,
  instantiateQuestion,
} from '../src/core/engine.js';

const WEB_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(WEB_ROOT, 'content');
const COURSE_FILE = path.join(CONTENT_DIR, 'course.yml');
const CHAPTERS_DIR = path.join(CONTENT_DIR, 'chapters');
const MATERIALS_DIR = path.join(CONTENT_DIR, 'materials');
const GENERATORS_DIR = path.join(CONTENT_DIR, 'generators');
const MEDIA_DIR = path.join(CONTENT_DIR, 'media');
const PUBLIC_DIR = path.join(WEB_ROOT, 'public');
const GENERATED_DIR = path.join(WEB_ROOT, '.generated');
const DIST_DIR = path.join(WEB_ROOT, 'dist');
const KATEX_DIST_DIR = path.join(WEB_ROOT, 'node_modules', 'katex', 'dist');

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const QUESTION_KEYS = new Set(['id', 'chapter', 'type', 'title', 'author', 'order', 'tags', 'shuffleOptions', 'generator', 'material']);
const MATERIAL_KEYS = new Set(['id', 'chapter', 'title', 'order', 'tags', 'slots']);
const COURSE_KEYS = new Set(['title', 'description', 'chapters']);
const CHAPTER_KEYS = new Set(['id', 'number', 'title', 'description']);
const SECTION_NAMES = new Set(['选项', '解析', '参考答案']);

function toPosix(file) {
  return path.relative(WEB_ROOT, file).split(path.sep).join('/');
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function compareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

async function pathExists(target) {
  try {
    await stat(target);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

async function walkFiles(dir, filter = () => true) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
  entries.sort((left, right) => compareText(left.name, right.name));
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walkFiles(fullPath, filter));
    } else if (entry.isFile() && filter(fullPath)) {
      files.push(fullPath);
    }
  }
  return files;
}

function stableValue(value) {
  if (Array.isArray(value)) {
    return value.map(stableValue);
  }
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value).sort(compareText).map((key) => [key, stableValue(value[key])]),
    );
  }
  return value;
}

function stableStringify(value) {
  return JSON.stringify(stableValue(value));
}

async function loadCourse() {
  let source;
  try {
    source = await readFile(COURSE_FILE, 'utf8');
  } catch (error) {
    throw new Error(`无法读取 ${toPosix(COURSE_FILE)}：${error.message}`);
  }

  let raw;
  try {
    raw = yaml.load(source.replace(/^\uFEFF/, ''), { schema: yaml.JSON_SCHEMA });
  } catch (error) {
    throw new Error(`${toPosix(COURSE_FILE)} 的 YAML 解析失败：${error.message}`);
  }
  if (!isPlainObject(raw)) {
    throw new Error(`${toPosix(COURSE_FILE)} 必须是一个 YAML 对象`);
  }

  const unknownKeys = Object.keys(raw).filter((key) => !COURSE_KEYS.has(key));
  if (unknownKeys.length > 0) {
    throw new Error(`${toPosix(COURSE_FILE)} 包含不支持的字段：${unknownKeys.join('、')}`);
  }
  if (typeof raw.title !== 'string' || raw.title.trim().length === 0) {
    throw new Error(`${toPosix(COURSE_FILE)} 需要非空的 title`);
  }
  if (raw.description !== undefined && typeof raw.description !== 'string') {
    throw new Error(`${toPosix(COURSE_FILE)} 的 description 必须是字符串`);
  }
  if (!Array.isArray(raw.chapters) || raw.chapters.length === 0) {
    throw new Error(`${toPosix(COURSE_FILE)} 需要至少一个章节（chapters）`);
  }

  const chapters = [];
  const chapterIds = new Set();
  const chapterNumbers = new Set();
  raw.chapters.forEach((entry, index) => {
    const label = `chapters[${index}]`;
    if (!isPlainObject(entry)) {
      throw new Error(`${toPosix(COURSE_FILE)} 的 ${label} 必须是对象`);
    }
    const extra = Object.keys(entry).filter((key) => !CHAPTER_KEYS.has(key));
    if (extra.length > 0) {
      throw new Error(`${toPosix(COURSE_FILE)} 的 ${label} 包含不支持的字段：${extra.join('、')}`);
    }
    if (typeof entry.id !== 'string' || !SLUG_PATTERN.test(entry.id)) {
      throw new Error(`${toPosix(COURSE_FILE)} 的 ${label}.id 必须是小写字母、数字或连字符组成的标识`);
    }
    if (chapterIds.has(entry.id)) {
      throw new Error(`${toPosix(COURSE_FILE)} 里章节 id 重复：${entry.id}`);
    }
    if (!Number.isInteger(entry.number) || entry.number < 1) {
      throw new Error(`${toPosix(COURSE_FILE)} 的 ${label}.number 必须是正整数（原书章节编号）`);
    }
    if (entry.number !== index + 1) {
      throw new Error(`${toPosix(COURSE_FILE)} 的 ${label}.number 应为 ${index + 1}，章节按原书顺序从 1 开始连续编号`);
    }
    if (chapterNumbers.has(entry.number)) {
      throw new Error(`${toPosix(COURSE_FILE)} 里章节 number 重复：${entry.number}`);
    }
    if (typeof entry.title !== 'string' || entry.title.trim().length === 0) {
      throw new Error(`${toPosix(COURSE_FILE)} 的 ${label}.title 必须是非空字符串`);
    }
    if (entry.description !== undefined && typeof entry.description !== 'string') {
      throw new Error(`${toPosix(COURSE_FILE)} 的 ${label}.description 必须是字符串`);
    }
    chapterIds.add(entry.id);
    chapterNumbers.add(entry.number);
    chapters.push({
      id: entry.id,
      number: entry.number,
      title: entry.title.trim(),
      description: entry.description?.trim() ?? '',
    });
  });

  return {
    course: { title: raw.title.trim(), description: raw.description?.trim() ?? '', chapters },
    chapterIds,
  };
}

function splitSections(body) {
  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  const sections = new Map();
  const duplicates = [];
  let current = 'stem';
  let buffer = [];
  let fence = null;

  function commit() {
    const value = buffer.join('\n').trim();
    if (sections.has(current)) {
      duplicates.push(current);
    } else {
      sections.set(current, value);
    }
  }

  for (const line of lines) {
    if (fence) {
      buffer.push(line);
      const closing = line.match(/^[ \t]{0,3}(`{3,}|~{3,})[ \t]*$/);
      if (closing && closing[1][0] === fence.char && closing[1].length >= fence.length) {
        fence = null;
      }
      continue;
    }

    const opening = line.match(/^[ \t]{0,3}(`{3,}|~{3,})/);
    if (opening) {
      fence = { char: opening[1][0], length: opening[1].length };
      buffer.push(line);
      continue;
    }

    const heading = line.match(/^##[ \t]+(.+?)[ \t]*$/);
    if (heading) {
      commit();
      current = heading[1].trim();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  commit();
  return { sections, duplicates };
}

function parseOptions(raw, fail) {
  const items = [];
  let current = null;
  for (const line of raw.replace(/\r\n?/g, '\n').split('\n')) {
    if (line.trim().length === 0) {
      if (current) {
        current.push('');
      }
      continue;
    }
    const marker = line.match(/^[-*+][ \t]+(.+?)[ \t]*$/);
    if (marker) {
      if (current) {
        items.push(current);
      }
      current = [marker[1]];
    } else if (current) {
      current.push(line.trim());
    } else {
      fail(`「## 选项」里的内容必须是 Markdown 列表项（以 "- " 开头）：${line.trim()}`);
      return [];
    }
  }
  if (current) {
    items.push(current);
  }

  const options = [];
  for (const item of items) {
    let text = item.join('\n').trim();
    let correct = false;
    const marker = text.match(/[ \t]*\{correct\}[ \t]*$/);
    if (marker) {
      correct = true;
      text = text.slice(0, marker.index).trimEnd();
    }
    if (text.length === 0) {
      fail('存在内容为空的选项');
      continue;
    }
    options.push({ text, correct });
  }
  return options;
}

function parseQuestionFile(source, file, chapterIds, errors) {
  const before = errors.length;
  const fail = (message) => errors.push(`${toPosix(file)}: ${message}`);
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const frontmatter = text.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (!frontmatter) {
    fail('缺少 YAML front matter（文件必须以单独一行的 --- 开始和结束）');
    return null;
  }
  const body = text.slice(frontmatter[0].length);
  if (body.trim().length === 0) {
    fail('题目正文为空');
    return null;
  }

  let data;
  try {
    data = yaml.load(frontmatter[1], { schema: yaml.JSON_SCHEMA });
  } catch (error) {
    fail(`front matter 的 YAML 解析失败：${error.message}`);
    return null;
  }
  if (!isPlainObject(data)) {
    fail('front matter 必须是 YAML 对象');
    return null;
  }

  let metadataOk = true;
  const check = (condition, message) => {
    if (!condition) {
      fail(message);
      metadataOk = false;
    }
  };

  const unknownKeys = Object.keys(data).filter((key) => !QUESTION_KEYS.has(key));
  check(unknownKeys.length === 0, `front matter 包含不支持的字段：${unknownKeys.join('、') || '(空)'}`);
  check(typeof data.id === 'string' && SLUG_PATTERN.test(data.id), 'id 必须是小写字母、数字或连字符组成的标识');
  const chapterOk = typeof data.chapter === 'string' && chapterIds.has(data.chapter);
  check(chapterOk, `chapter "${data.chapter ?? ''}" 不在 content/course.yml 的 chapters 中`);
  const validType = typeof data.type === 'string' && QUESTION_TYPES.includes(data.type);
  check(validType, `type 必须是 ${QUESTION_TYPES.join(' / ')} 之一`);

  let title = '';
  if (data.title !== undefined) {
    check(typeof data.title === 'string' && data.title.trim().length > 0, 'title 如果提供，必须是非空字符串');
    title = typeof data.title === 'string' ? data.title.trim() : '';
  }

  let author = '';
  if (typeof data.author === 'string') {
    author = data.author.trim();
  }
  check(typeof data.author === 'string' && author.length > 0, 'author（命题人）必须是非空字符串');

  let order = null;
  if (data.order !== undefined) {
    check(typeof data.order === 'number' && Number.isFinite(data.order), 'order 必须是有限数字');
    order = typeof data.order === 'number' && Number.isFinite(data.order) ? data.order : null;
  }

  let tags = [];
  if (data.tags !== undefined) {
    if (!Array.isArray(data.tags)) {
      check(false, 'tags 必须是字符串数组');
    } else {
      for (const [index, tag] of data.tags.entries()) {
        check(typeof tag === 'string' && tag.trim().length > 0, `tags[${index}] 必须是非空字符串`);
        if (typeof tag === 'string' && tag.trim().length > 0) {
          tags.push(tag.trim());
        }
      }
      tags = [...new Set(tags)];
    }
  }

  const isChoice = validType && CHOICE_TYPES.includes(data.type);
  let shuffleOptions = false;
  if (validType) {
    if (isChoice) {
      check(
        typeof data.shuffleOptions === 'boolean',
        '选择题（single / multiple / true_false）必须明确写 shuffleOptions: true 或 false',
      );
      shuffleOptions = data.shuffleOptions === true;
    } else {
      check(
        data.shuffleOptions === undefined || data.shuffleOptions === false,
        '简答题没有选项，不能设置 shuffleOptions: true（可省略该字段）',
      );
    }
  }

  let generator = null;
  if (data.generator !== undefined) {
    check(
      typeof data.generator === 'string' && SLUG_PATTERN.test(data.generator),
      'generator 必须是生成器名称（小写字母、数字、连字符，不含路径和 .js 后缀）',
    );
    generator = typeof data.generator === 'string' ? data.generator : null;
  }

  let material = null;
  if (data.material !== undefined) {
    check(
      typeof data.material === 'string' && SLUG_PATTERN.test(data.material),
      'material 必须是材料组 id（小写字母、数字或连字符，不含路径和 .md 后缀）',
    );
    material = typeof data.material === 'string' ? data.material : null;
  }

  if (!metadataOk) {
    return null;
  }

  const { sections, duplicates } = splitSections(body);
  for (const name of new Set(duplicates)) {
    fail(`章节标题重复：「## ${name}」只能出现一次`);
  }
  for (const name of sections.keys()) {
    if (name !== 'stem' && !SECTION_NAMES.has(name)) {
      fail(`不支持的章节标题「## ${name}」；只支持「## 选项」「## 解析」「## 参考答案」`);
    }
  }

  const stem = sections.get('stem') ?? '';
  const analysis = sections.get('解析') ?? '';
  const reference = sections.get('参考答案') ?? '';
  const optionSource = sections.get('选项');

  if (stem.length === 0) {
    fail('题干为空（请在第一个二级标题之前写题干）');
  }
  if (analysis.length === 0) {
    fail('缺少非空的「## 解析」章节');
  }

  let options;
  if (isChoice) {
    if (sections.has('参考答案')) {
      fail('选择题不要使用「## 参考答案」；请把答案解释写进「## 解析」');
    }
    if (generator) {
      if (optionSource !== undefined) {
        fail('使用生成器的选择题由生成器返回选项，正文不要再写「## 选项」');
      }
    } else if (optionSource === undefined) {
      fail('选择题缺少「## 选项」章节');
    } else {
      options = parseOptions(optionSource, fail);
      if (options.length < OPTION_COUNT_MIN || options.length > OPTION_COUNT_MAX) {
        fail(`「## 选项」需要 ${OPTION_COUNT_MIN} 到 ${OPTION_COUNT_MAX} 个选项，当前为 ${options.length} 个`);
      } else {
        const correctCount = options.filter((option) => option.correct).length;
        if ((data.type === 'single' || data.type === 'true_false') && correctCount !== 1) {
          fail('单选题/判断题必须恰好有 1 个选项标记 {correct}');
        }
        if (data.type === 'multiple' && correctCount < 1) {
          fail('多选题至少需要 1 个选项标记 {correct}');
        }
        if (data.type === 'true_false' && options.length !== 2) {
          fail('判断题必须恰好有 2 个选项');
        }
        if (new Set(options.map((option) => option.text.trim())).size !== options.length) {
          fail('选项文本不能重复');
        }
      }
    }
  } else {
    if (sections.has('选项')) {
      fail('简答题不应包含「## 选项」章节');
    }
    if (reference.length === 0) {
      fail('简答题缺少非空的「## 参考答案」章节');
    }
  }

  if (errors.length > before) {
    return null;
  }

  const fields = {
    id: data.id,
    chapter: data.chapter,
    type: data.type,
    title,
    author,
    order,
    tags,
    shuffleOptions,
    generator,
    prompt: stem,
    analysis,
  };
  if (material) {
    fields.material = material;
  }
  if (isChoice) {
    fields.options = options;
    if (!generator) {
      // 静态选择题的 options 写入题库；生成器选择题的选项由生成器返回。
    }
  } else {
    fields.reference = reference;
  }

  return { fields, sourceFile: file, source: toPosix(file) };
}

function parseMaterialFile(source, file, chapterIds, errors) {
  const before = errors.length;
  const fail = (message) => errors.push(`${toPosix(file)}: ${message}`);
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const frontmatter = text.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (!frontmatter) {
    fail('缺少 YAML front matter（文件必须以单独一行的 --- 开始和结束）');
    return null;
  }

  const prompt = text.slice(frontmatter[0].length).trim();
  if (prompt.length === 0) {
    fail('材料正文为空（请在 front matter 之后写共用题干）');
    return null;
  }

  let data;
  try {
    data = yaml.load(frontmatter[1], { schema: yaml.JSON_SCHEMA });
  } catch (error) {
    fail(`front matter 的 YAML 解析失败：${error.message}`);
    return null;
  }
  if (!isPlainObject(data)) {
    fail('front matter 必须是 YAML 对象');
    return null;
  }

  const check = (condition, message) => {
    if (!condition) {
      fail(message);
    }
  };
  const unknownKeys = Object.keys(data).filter((key) => !MATERIAL_KEYS.has(key));
  check(unknownKeys.length === 0, `front matter 包含不支持的字段：${unknownKeys.join('、') || '(空)'}`);
  check(typeof data.id === 'string' && SLUG_PATTERN.test(data.id), 'id 必须是小写字母、数字或连字符组成的标识');
  check(
    typeof data.chapter === 'string' && chapterIds.has(data.chapter),
    `chapter "${data.chapter ?? ''}" 不在 content/course.yml 的 chapters 中`,
  );
  check(typeof data.title === 'string' && data.title.trim().length > 0, 'title 必须是非空字符串');
  check(typeof data.order === 'number' && Number.isFinite(data.order), 'order 必须是有限数字');
  check(data.slots !== undefined && Number.isInteger(data.slots) && data.slots >= 1, 'slots 必须是大于等于 1 的整数');

  let tags = [];
  if (data.tags !== undefined) {
    if (!Array.isArray(data.tags)) {
      check(false, 'tags 必须是字符串数组');
    } else {
      for (const [index, tag] of data.tags.entries()) {
        check(typeof tag === 'string' && tag.trim().length > 0, `tags[${index}] 必须是非空字符串`);
        if (typeof tag === 'string' && tag.trim().length > 0) {
          tags.push(tag.trim());
        }
      }
      tags = [...new Set(tags)];
    }
  }

  if (errors.length > before) {
    return null;
  }
  return {
    fields: {
      id: data.id,
      chapter: data.chapter,
      title: data.title.trim(),
      order: data.order,
      tags,
      slots: data.slots,
      prompt,
    },
    source: toPosix(file),
  };
}

async function loadGenerators(errors) {
  let entries;
  try {
    entries = await readdir(GENERATORS_DIR, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') {
      entries = [];
    } else {
      throw error;
    }
  }

  const files = entries
    .filter((entry) => entry.isFile() && /\.m?js$/.test(entry.name))
    .map((entry) => path.join(GENERATORS_DIR, entry.name))
    .sort((left, right) => compareText(left, right));

  const loaded = new Map();
  const modules = [];
  for (const [index, file] of files.entries()) {
    const name = path.basename(file).replace(/\.m?js$/, '');
    if (!SLUG_PATTERN.test(name)) {
      errors.push(`${toPosix(file)}: 生成器文件名必须是小写字母、数字或连字符；共享工具请放进 content/generators/_lib/`);
      continue;
    }
    let module;
    try {
      module = await import(`${pathToFileURL(file).href}?build=${Date.now()}-${index}`);
    } catch (error) {
      errors.push(`${toPosix(file)}: 加载生成器失败：${error.message}`);
      continue;
    }
    if (typeof module.default !== 'function') {
      errors.push(`${toPosix(file)}: 生成器必须使用 export default function 导出一个函数`);
      continue;
    }
    loaded.set(name, module.default);
    modules.push({ name, relativeFile: path.relative(GENERATED_DIR, file).split(path.sep).join('/') });
  }
  return { loaded, modules };
}

async function hashGeneratorSources() {
  const files = await walkFiles(GENERATORS_DIR, (file) => /\.m?js$/.test(file));
  const chunks = [];
  for (const file of files) {
    const name = path.relative(GENERATORS_DIR, file).split(path.sep).join('/');
    chunks.push(`${name}\0${await readFile(file, 'utf8')}`);
  }
  return hashString(chunks.join('\0'));
}

async function writeGeneratorRegistry(modules) {
  await mkdir(GENERATED_DIR, { recursive: true });
  const lines = ['// Generated by scripts/build.mjs. Do not edit by hand.', ''];
  modules.forEach((module, index) => {
    lines.push(`import generator${index} from ${JSON.stringify(module.relativeFile)};`);
  });
  lines.push('', 'export const generators = {');
  modules.forEach((module, index) => {
    lines.push(`  ${JSON.stringify(module.name)}: generator${index},`);
  });
  lines.push('};', '');
  await writeFile(path.join(GENERATED_DIR, 'generators.js'), lines.join('\n'), 'utf8');
}

async function buildApplication(warnings) {
  await mkdir(DIST_DIR, { recursive: true });
  await cp(PUBLIC_DIR, DIST_DIR, { recursive: true });

  if (await pathExists(MEDIA_DIR)) {
    await cp(MEDIA_DIR, path.join(DIST_DIR, 'media'), { recursive: true });
  }

  const katexCss = path.join(KATEX_DIST_DIR, 'katex.min.css');
  const katexFonts = path.join(KATEX_DIST_DIR, 'fonts');
  if (!(await pathExists(katexCss)) || !(await pathExists(katexFonts))) {
    throw new Error('找不到 KaTeX 的样式文件，请先运行 npm install 安装依赖');
  }
  await mkdir(path.join(DIST_DIR, 'assets', 'katex'), { recursive: true });
  await cp(katexCss, path.join(DIST_DIR, 'assets', 'katex', 'katex.min.css'));
  await cp(katexFonts, path.join(DIST_DIR, 'assets', 'katex', 'fonts'), { recursive: true });

  const bundle = await rollup({
    input: path.join(WEB_ROOT, 'src', 'app.js'),
    plugins: [
      nodeResolve({ browser: true }),
      commonjs(),
    ],
    onwarn(warning) {
      warnings.push(warning.message);
    },
  });
  try {
    await bundle.write({
      file: path.join(DIST_DIR, 'assets', 'app.js'),
      format: 'esm',
      sourcemap: false,
    });
  } finally {
    await bundle.close();
  }
}

async function main() {
  await rm(DIST_DIR, { recursive: true, force: true });
  await rm(GENERATED_DIR, { recursive: true, force: true });

  const errors = [];
  const warnings = [];
  const { course, chapterIds } = await loadCourse();

  const materialFiles = await walkFiles(MATERIALS_DIR, (file) => file.endsWith('.md'));
  const parsedMaterials = [];
  const materialById = new Map();
  for (const file of materialFiles) {
    const parsed = parseMaterialFile(await readFile(file, 'utf8'), file, chapterIds, errors);
    if (!parsed) {
      continue;
    }
    if (materialById.has(parsed.fields.id)) {
      errors.push(`${parsed.source}: 材料题 id "${parsed.fields.id}" 重复（另一处：${materialById.get(parsed.fields.id).source}）`);
      continue;
    }
    materialById.set(parsed.fields.id, parsed);
    parsedMaterials.push(parsed);
  }

  const questionFiles = await walkFiles(CHAPTERS_DIR, (file) => file.endsWith('.md'));
  const parsedQuestions = [];
  const seenIds = new Map();
  for (const file of questionFiles) {
    const parsed = parseQuestionFile(await readFile(file, 'utf8'), file, chapterIds, errors);
    if (!parsed) {
      continue;
    }
    if (seenIds.has(parsed.fields.id)) {
      errors.push(`${parsed.source}: 题目 id "${parsed.fields.id}" 重复（另一处：${seenIds.get(parsed.fields.id)}）`);
      continue;
    }
    seenIds.set(parsed.fields.id, parsed.source);
    parsedQuestions.push(parsed);
  }
  const materialQuestionIds = new Map([...materialById.keys()].map((id) => [id, []]));
  for (const parsed of parsedQuestions) {
    const materialId = parsed.fields.material;
    if (!materialId) {
      continue;
    }
    const material = materialById.get(materialId);
    if (!material) {
      errors.push(`${parsed.source}: 引用了不存在的材料题 "${materialId}"；请在 content/materials/ 中定义`);
      continue;
    }
    if (material.fields.chapter !== parsed.fields.chapter) {
      errors.push(`${parsed.source}: 所属章节 "${parsed.fields.chapter}" 与材料题 "${materialId}" 的章节 "${material.fields.chapter}" 不一致`);
      continue;
    }
    materialQuestionIds.get(materialId).push(parsed);
  }
  const allQuestionIds = new Set(parsedQuestions.map((parsed) => parsed.fields.id));
  const childrenByMaterial = new Map();
  for (const material of parsedMaterials) {
    const { id, slots } = material.fields;
    if (allQuestionIds.has(id)) {
      errors.push(`${material.source}: 材料题 id "${id}" 与一道小题的 id 重复`);
    }
    const children = materialQuestionIds.get(id);
    childrenByMaterial.set(id, children);
    if (children.length === 0) {
      errors.push(`${material.source}: 材料题没有关联任何小题（请在小题 front matter 写 material: ${id}）`);
    } else if (children.length !== slots) {
      errors.push(`${material.source}: slots 为 ${slots}，但关联了 ${children.length} 道小题；slots 必须等于其所占的小题数`);
    }
  }

  const { loaded: generatorFunctions, modules: generatorModules } = await loadGenerators(errors);
  const generatorRegistry = Object.fromEntries(generatorFunctions);
  const generatorDigest = await hashGeneratorSources();
  const usedGenerators = new Set();

  for (const parsed of parsedQuestions) {
    const { fields } = parsed;
    if (fields.generator) {
      usedGenerators.add(fields.generator);
      if (!generatorFunctions.has(fields.generator)) {
        errors.push(
          `${parsed.source}: 引用了不存在的生成器 "${fields.generator}"；请在 content/generators/${fields.generator}.js 中 export default function`,
        );
      }
    }
    if (!fields.generator && fields.options === undefined && fields.reference === undefined) {
      errors.push(`${parsed.source}: 题目缺少 options 或 reference`);
    }
  }

  for (const module of generatorModules) {
    if (!usedGenerators.has(module.name)) {
      warnings.push(`${module.name}: 生成器已加载，但没有被任何题目引用`);
    }
  }

  await writeGeneratorRegistry(generatorModules);

  if (errors.length > 0) {
    throw new Error(`题库校验未通过（${errors.length} 个问题）：\n${errors.map((error) => `- ${error}`).join('\n')}`);
  }

  const questions = [];
  for (const parsed of parsedQuestions) {
    const base = { ...parsed.fields };
    if (base.generator) {
      delete base.options;
    }
    const revisionPayload = {
      engineVersion: ENGINE_VERSION,
      ...base,
      options: base.generator ? null : (base.options ?? null),
      generatorDigest: base.generator ? generatorDigest : null,
    };
    base.revision = hashString(stableStringify(revisionPayload));

    try {
      const seeds = base.generator ? ['build-check-1', 'build-check-2', 'build-check-3'] : ['build-check'];
      for (const seed of seeds) {
        instantiateQuestion(base, { generators: generatorRegistry, seed });
      }
    } catch (error) {
      errors.push(`${parsed.source}: 题目实例化校验失败：${error.message}`);
      continue;
    }

    questions.push({ ...base, source: parsed.source });
  }

  if (errors.length > 0) {
    throw new Error(`题库校验未通过（${errors.length} 个问题）：\n${errors.map((error) => `- ${error}`).join('\n')}`);
  }

  const orderValue = (value) => (value === null ? Number.POSITIVE_INFINITY : value);
  const compareByOrder = (left, right) => {
    const leftOrder = orderValue(left.order);
    const rightOrder = orderValue(right.order);
    if (leftOrder !== rightOrder) {
      return leftOrder - rightOrder;
    }
    return compareText(left.id, right.id);
  };
  questions.sort(compareByOrder);

  const byType = Object.fromEntries(QUESTION_TYPES.map((type) => [type, 0]));
  for (const question of questions) {
    byType[question.type] += 1;
  }

  const questionById = new Map(questions.map((question) => [question.id, question]));
  const chapterOrder = new Map(course.chapters.map((chapter, index) => [chapter.id, index]));
  const items = [];
  for (const question of questions) {
    if (!question.material) {
      items.push({
        kind: 'question',
        id: question.id,
        chapter: question.chapter,
        title: question.title,
        order: question.order,
        tags: question.tags,
        slots: 1,
        questionIds: [question.id],
      });
    }
  }
  for (const material of parsedMaterials) {
    const { id, chapter, title, order, tags, slots, prompt } = material.fields;
    const questionIds = childrenByMaterial.get(id)
      .map((parsed) => questionById.get(parsed.fields.id))
      .sort(compareByOrder)
      .map((question) => question.id);
    items.push({
      kind: 'material',
      id,
      chapter,
      title,
      order,
      tags,
      slots,
      prompt,
      questionIds,
    });
  }
  items.sort((left, right) => {
    const chapterDelta = chapterOrder.get(left.chapter) - chapterOrder.get(right.chapter);
    return chapterDelta !== 0 ? chapterDelta : compareByOrder(left, right);
  });
  const materialCount = items.filter((item) => item.kind === 'material').length;
  const totalSlots = items.reduce((sum, item) => sum + item.slots, 0);

  const bank = {
    schemaVersion: 2,
    engineVersion: ENGINE_VERSION,
    generatorDigest,
    course,
    stats: {
      chapters: course.chapters.length,
      questions: questions.length,
      items: items.length,
      materials: materialCount,
      slots: totalSlots,
      byType,
    },
    questions,
    items,
  };

  await buildApplication(warnings);
  await mkdir(path.join(DIST_DIR, 'data'), { recursive: true });
  await writeFile(path.join(DIST_DIR, 'data', 'bank.json'), `${JSON.stringify(bank, null, 2)}\n`, 'utf8');

  for (const warning of warnings) {
    console.warn(`提示：${warning}`);
  }
  console.log(`构建完成：${questions.length} 道题 / ${items.length} 道大题（${materialCount} 组材料题，共 ${totalSlots} 个槽位），${course.chapters.length} 个章节 → ${toPosix(DIST_DIR)}/`);
}

main().catch((error) => {
  console.error(`\n构建失败：${error.message}\n`);
  process.exitCode = 1;
});

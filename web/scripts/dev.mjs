import { spawn, spawnSync } from 'node:child_process';
import { watch } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const node = process.execPath;

function runCheck(label) {
  console.log(`\n[dev] ${label}`);
  const build = spawnSync(node, [path.join(root, 'scripts', 'build.mjs')], {
    cwd: root,
    stdio: 'inherit',
  });
  if (build.status !== 0) {
    console.error('[dev] 构建失败，继续监听；修复后保存文件即可自动重试。');
    return false;
  }

  const tests = spawnSync(node, [path.join(root, 'tests', 'run.mjs')], {
    cwd: root,
    stdio: 'inherit',
  });
  if (tests.status !== 0) {
    console.error('[dev] 测试失败，继续监听；修复后保存文件即可自动重试。');
    return false;
  }

  console.log('[dev] 构建与测试通过，刷新浏览器即可看到最新版本。');
  return true;
}

runCheck('启动前检查');

const preview = spawn(node, [path.join(root, 'scripts', 'preview.mjs'), ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
});

let stopping = false;
const watchers = [];
let pending = null;

function scheduleCheck(filename) {
  if (stopping) return;
  if (pending !== null) clearTimeout(pending);
  pending = setTimeout(() => {
    pending = null;
    if (filename) console.log(`[dev] 检测到 ${String(filename)} 发生变化。`);
    runCheck('重新构建并测试…');
  }, 250);
}

for (const target of ['content', 'src', 'public', 'scripts/build.mjs']) {
  try {
    const watcher = watch(path.join(root, target), { recursive: target !== 'scripts/build.mjs' }, (event, filename) => {
      scheduleCheck(filename ?? target);
    });
    watcher.on('error', (error) => {
      console.warn(`[dev] 无法监听 ${target}：${error.message}`);
    });
    watchers.push(watcher);
  } catch (error) {
    console.warn(`[dev] 无法监听 ${target}：${error.message}`);
  }
}

console.log('[dev] 正在监听 content、src、public、scripts/build.mjs；保存文件后自动重新构建并测试。按 Ctrl+C 停止。');

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  if (pending !== null) clearTimeout(pending);
  for (const watcher of watchers) watcher.close();
  if (!preview.killed) preview.kill();
  process.exit(exitCode);
}

preview.on('error', (error) => {
  console.error(`[dev] 预览服务器启动失败：${error.message}`);
  stop(1);
});

preview.on('exit', (code, signal) => {
  if (stopping) return;
  console.error(`[dev] 预览服务器已退出（${signal ?? code ?? '未知原因'}）。如果提示端口被占用，请先停止已有的预览，或用 npm run dev -- 4174 换一个端口。`);
  stop(code && code !== 0 ? code : 1);
});

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

// 在同一个 Node 进程里依次登记测试。与 `node --test` 相比，它不依赖测试运行器创建子进程，
// 行为一致，但在禁止子进程的受限环境里也能执行；CI 与日常开发均使用这个入口。
await import('./random.test.mjs');
await import('./engine.test.mjs');
await import('./progress.test.mjs');
await import('./modes.test.mjs');
await import('./content.test.mjs');

---
id: intro-046
chapter: introduction
author: 徐木弦
type: single
order: 46
shuffleOptions: false
---

下列命令没有语法错误的是

## 选项

- `ban 12.169.7.5`
- `pardon Waterman12345 您的账号已解封`
- `save-all flush` {correct}
- `transfer 192.168.0.0 65535 Mu_xian`

## 解析

选项A：`ban 12.169.7.5` 中 `12.169.7.5` 不是玩家游戏档案，如果需要封禁IP，请使用 `/ban-ip`。

选项B：`/pardon` 命令没有理由参数。

选项D：`/transfer` 的语法为：`transfer <hostname> [<port>] [<players>]`，`<hostname>` 是主机名不是IPv4。

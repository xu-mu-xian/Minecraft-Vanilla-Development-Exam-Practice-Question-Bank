---
id: text-005
chapter: text-components-and-chat-types
author: 徐木弦
type: essay
order: 5
shuffleOptions: false
---

使用游戏默认的聊天类型返回下列要求的文本，其中命令执行者为处于队伍 `[Red]` 的玩家 `Mu_xian`。

1. `[Mu_xian] Datapack is loaded.`
2. `* Mu_xian 正在编写数据包`
3. 灰色且倾斜的文本：*你瞧瞧地对Waterman54321说：我正在编写数据包。*
4. `-> [Red] <Mu_xian> Datapack is loaded.`

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

1. `/say Datapack is loaded.`
2. `/me 正在编写数据包`
3. `/msg Waterman54321 我正在编写数据包。`，用 `/tell` 和 `/w` 也行。
4. `/teammsg Datapack is loaded.`，用 `/tm` 也行。

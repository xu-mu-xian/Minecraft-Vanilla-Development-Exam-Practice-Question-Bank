---
id: intro-054
chapter: introduction
type: single
order: 54
shuffleOptions: false
---

一个玩家打开了调试屏幕，如图所示，据此回答下面两题。

![调试屏幕](media/intro-debug-screen.png)

调试屏幕中与游戏刻、帧有关的说法**错误**的是

## 选项

- 当前客户端渲染的帧率为每秒120帧
- 实际MSPT并未达到维持当前刻率允许的MSPT上限
- 若仍需维持当前TPS而更改游戏刻率，则游戏刻率最大应为25 {correct}
- 当前的游戏运行较为流畅

## 解析

当前的MSPT为2.4，因此1秒内最大能容纳$1000 \div 2.4 \approx 416.6667$gt，最大可以把游戏刻率调为416，故C项错误。

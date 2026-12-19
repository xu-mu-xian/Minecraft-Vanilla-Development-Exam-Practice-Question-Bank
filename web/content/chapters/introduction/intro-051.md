---
id: intro-051
chapter: introduction
author: 徐木弦
type: single
order: 51
shuffleOptions: true
---

游戏中某一时刻MSPT的值为70，若由命令 `/tick` 修改的游戏刻频率为10，此时的TPS可能为何值？

## 选项

- 可能小于10
- 固定为10 {correct}
- 在10至14之间（含）
- 可能大于14

## 解析

当最大游戏刻频率被设为10时，由$\text{MSPT} \times \text{TPS} \le 1000$，知若要将实际游戏刻率维持在最大值，MSPT一定不能超过100。本题中的MSPT值为70，小于100，说明计算负载没有到达使游戏刻频率下降的界限，故TPS会稳定在10。

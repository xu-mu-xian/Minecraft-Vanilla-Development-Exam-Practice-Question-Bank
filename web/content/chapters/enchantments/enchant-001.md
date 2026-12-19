---
id: enchant-001
chapter: enchantments
author: 徐木弦
type: essay
order: 1
shuffleOptions: false
---

一个魔咒使用如下所示的魔咒效果组件：

```json
{
  "block_experience": [
    {
      "effect": {
        "type": "minecraft:add",
        "value": {
          "type": "minecraft:lookup",
          "values": [
            1, 2, 3
          ],
          "fallback": {
            "type": "minecraft:clamped",
            "value": {
              "type": "minecraft:linear",
              "base": 2,
              "per_level_above_first": 0.5
            },
            "min": 4,
            "max": 10
          }
        }
      }
    }
  ]
}
```

尝试为这个魔咒所属的原版模组编写Wiki以描述这个魔咒的行为。

## 解析

观察等级依赖函数，等级依赖函数的类型为 `lookup`，较低等级的魔咒使用的值由字段 `values` 输出。可见I级使用的值为1，II级使用的值为2，III级使用的值为3。高于III级的魔咒使用字段 `fallback` 输出的值，子等级依靠函数的类型为 `clamped`，值的范围被钳制在 $[4,10]$ 之间。若值位于钳制范围内，当魔咒等级为 $n$ 时，输出的值为 $2+0.5(n-1)=1.5+0.5n$。因此Wiki上的描述可以为：此魔咒会增加挖掘方块掉落的经验值，增加的经验值和魔咒等级的对应关系见下方参考答案。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

此魔咒会增加挖掘方块掉落的经验值，增加的经验值和魔咒等级的对应关系为

$$
\mathrm{EXP} =
\begin{cases}
n, & 1 \le n \le 4 \\
1.5+0.5n, & 5 \le n \le 17 \\
10, & n \ge 18
\end{cases}
$$

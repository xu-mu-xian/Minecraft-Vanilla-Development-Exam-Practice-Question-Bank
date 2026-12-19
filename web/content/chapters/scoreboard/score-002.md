---
id: score-002
chapter: scoreboard
author: 徐木弦
type: essay
order: 2
shuffleOptions: false
---

用函数设计一套秒表，将时间以 `时 : 分 : 秒` 的格式输出在所有玩家的快捷栏上方标题。。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

### `data\timer\function\load.mcfunction`

```mcfunction
scoreboard objectives add time dummy
scoreboard objectives add hour dummy
scoreboard objectives add minute dummy
scoreboard objectives add second dummy
scoreboard objectives add constant dummy
scoreboard players set #60 constant 60
scoreboard players set #3600 constant 3600
```

### `data\timer\function\main.mcfunction`

```mcfunction
#增加时间刻度
scoreboard players add #time time 1

#计算一次时分秒
scoreboard players operation #time hour = #time time
scoreboard players operation #time hour /= #3600 constant
scoreboard players operation #time second = #time time
scoreboard players operation #time second %= #3600 constant
scoreboard players operation #time minute = #time second
scoreboard players operation #time minute /= #60 constant
scoreboard players operation #time second %= #60 constant

#输出计算的结果
tellraw @a [{score:{objective:"hour",name:"#time"}},":",{score:{objective:"minute",name:"#time"}},":",{score:{objective:"second",name:"#time"}}]

#1秒后循环
schedule function timer:main 1s replace
```

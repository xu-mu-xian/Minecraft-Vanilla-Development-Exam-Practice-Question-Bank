---
id: exec-004
chapter: execute
author: 徐木弦
type: essay
order: 4
shuffleOptions: false
---

对所有拥有狗的玩家输出聊天栏文本：`[提示] 你可以通过狗尾巴的角度判断它的生命值`，其中 `[提示]` 为绿色。

## 解析

先将命令执行者更改为所有的狼，所有已驯服的狼（狗）必有其主人，而对于所有未被驯服的狼，其没有主人，因此不会有任何与之有关系的玩家被选择。这样就可以进一步选择到所有有狗的主人。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

```mcfunction
execute as @e[type=wolf] on owner run tellraw @s ["",{text:"[提示]",color:"green"}," 你可以通过狗尾巴的角度判断它的生命值"]
```

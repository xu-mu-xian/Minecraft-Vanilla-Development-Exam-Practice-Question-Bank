---
id: world-010
chapter: world-save-format
author: 徐木弦
type: essay
order: 10
shuffleOptions: false
---

冒险地图中的密码门有很多种设计思路。有地图作者根据1.20后未涂蜡告示牌可以随时编辑内容的特性，设计了一套基于诡异木告示牌（`minecraft:warped_sign`）的密码验证系统。告示牌正面的原始内容如下图所示，所有内容颜色均为白色，当玩家在告示牌第二行输入特定的文本后，判断该文本是否符合设定的密码。该告示牌位于 $(-173,65,242)$，类型为墙上，朝向为北。

![告示牌密码门示意图](media/world-save-sign-password.png)

1. 用命令在指定位置放置该告示牌。
2. 该密码被设置为 `X294jM2d3Ps0`。若密码输入正确，用命令将该告示牌的第二行文本替换为绿色文本“密码正确”。

## 解析

命令 `/setblock` 的语法为

```
setblock <pos> <block> [destroy|keep|replace]
```

告示牌的相关方块实体数据为：

```
根标签（compound）
└─ front_text（compound）：告示牌正面的文本信息。
   └─ messages（list）：告示牌的文字，含有四个元素，按顺序分别存储告示牌第一行、第二行、第三行和第四行的文本。
      └─ 一行文本，必须使用文本组件。
```

输入正确的密码后，`front_text.messages` 中第二项的值应为 `"X294jM2d3Ps0"`。其中尤其需要判断 `messages[1]` 这一项的值是否为 `"X294jM2d3Ps0"`。但是，`messages` 是列表，在其中NBT路径节点中，并没有一种节点可用于指向特定字符串的数组。因此，只有从 `messages` 的父标签 `front_text` 入手，指定其拥有特定的标签 `messages`，可将NBT路径写为 `front_text{messages:["X294jM2d3Ps0"]}`。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

1. 放置告示牌：

```mcfunction
setblock -173 65 242 warped_wall_sign[facing=north]{front_text:{messages:[{text:"请输入密码：",color:"white"},"",{text:"**********",color:"white"},{text:"**********",color:"white"}]}}
```

2. 校验密码并更新第二行文本：

```mcfunction
execute if data block -173 65 242 front_text{messages:["X294jM2d3Ps0"]} run data modify block -173 65 242 front_text.message[1] set value {text:"密码正确",color:"green"}
```

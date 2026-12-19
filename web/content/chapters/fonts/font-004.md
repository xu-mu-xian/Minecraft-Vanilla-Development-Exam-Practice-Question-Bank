---
id: font-004
chapter: fonts
author: 徐木弦
type: essay
order: 4
shuffleOptions: false
---

某玩家想在文本展示实体中变换不同的字符以实现动画效果，因此他定义了一个位图字体 `minecraft:arrows`，内容如下：

```json
{
  "providers": [
    {
      "type": "bitmap",
      "file": "minecraft:font/arrows.png",
      "chars": [      ],
      "ascent": 0
    }
  ]
}
```

字体实际使用的码位为U+E000至U+E013。应用后预期的效果是一个滚动向上的箭头，位图 `minecraft:font/arrows.png` 如图所示：

![位图字体箭头示意图](media/font-arrows.png)

1. 补全字体文件中的 `chars` 字段。
2. 用 `@e[type=text_display,tag=arrows]` 指代文本展示实体，尝试用命令实现动画中U+E001代表的一帧。
3. 实际应用后，字符U+E003至U+E008的显示总是较其他字符有所偏移、无法对齐，尝试分析可能的原因。

## 解析

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

**1.**

```json
"chars": [
  "\ue000\ue001\ue002\ue003\ue004\ue005\ue006",
  "\ue007\ue008\ue009\ue010\ue011\ue012\ue013"
]
```

**2.**

```mcfunction
execute as @e[type=text_display,tag=arrows] run data modify @s text set value {font:"minecraft:arrows",text:"\ue001"}
```

**3.** 位图字体右侧的透明部分会被自动剔除，因此U+E003至U+E008的字符宽度较其他字符而言更窄。

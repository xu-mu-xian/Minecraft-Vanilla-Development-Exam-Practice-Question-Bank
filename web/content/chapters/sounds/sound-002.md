---
id: sound-002
chapter: sounds
author: 徐木弦
type: essay
order: 2
shuffleOptions: false
---

制作恐怖冒险地图时，需要为玩家播放洞穴环境音效 `minecraft:ambient.cave`，现编写了以下命令：

```mcfunction
playsound minecraft:ambient.cave player @a 0 0 0 5 1
```

1. 为使该声音能被玩家听到，作者需要提醒玩家在选项音乐和声音中需要打开哪一类别的声音？
2. 出于设计需要，在音量衰减率默认的情况下玩家位于 $(-699,-43,57)$ 时也需要听到此声音，先判断命令设置的参数是否合适？若不合适，可以如何修改？
3. 现在对该命令做进一步修改：使得玩家无论在地图的什么位置都能听到此音效播放。写出修改后可行的命令。

## 解析

由 `/playsound` 的语法

```
playsound <sound> [<source>] [<targets>] [<pos>] [<volume>] [<pitch>] [<minVolume>]
```

知此声音以 `player` 的名义播放，则在选项中需要开启玩家类别的声音。

根据命令的参数，此声音的声源为 $(0,0,0)$，则目标位置与声源的距离为

$$
d=\sqrt{(-699)^2+(-43)^2+57^2}\approx 702.64
$$

根据默认衰减率16，音量为5的一个声音在702.64格远位置的音量为

$$
5-\frac{702.64}{16}=-38.915<0
$$

故此处无法听到声音，命令设置的参数不合适。

修改方法可以有两种，第一种是修改命令中的 `[<volume>]` 参数，设这个参数的值为 $v$，当 $(-699,-43,57)$ 的音量大于零时，有

$$
v-\frac{\sqrt{(-699)^2+(-43)^2+57^2}}{16}>0
$$

解之得 $v>43.92$，则命令可以修改为下面的形式；第二种方法是放置补偿音量，补偿音量大于零即可，也可以使用第二条命令。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

**1.** 需要开启玩家类别的声音。

**2.** 原命令设置的参数不合适。可以修改 `[<volume>]` 参数，例如：

```mcfunction
playsound minecraft:ambient.cave player @a 0 0 0 43.92 1
```

也可以放置补偿音量，例如：

```mcfunction
playsound minecraft:ambient.cave player @a 0 0 0 43.92 1 1
```

**3.**

```mcfunction
execute at @a playsound minecraft:ambient.cave player @s 0 0 0 5 1
```

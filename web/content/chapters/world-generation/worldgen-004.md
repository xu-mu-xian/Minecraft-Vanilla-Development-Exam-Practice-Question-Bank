---
id: worldgen-004
chapter: world-generation
author: 徐木弦
type: essay
order: 4
shuffleOptions: false
---

自定义世界生成是一个容易产生错误的模块，在不使用任何外部插件、Mods的情况下某个使用了自定义世界生成的存档出现了“安全模式”错误导致玩家无法进入该存档，查看游戏日志得到如下的部分内容：

```log
[16:15:18] [Render thread/ERROR]: Registry loading errors:
> Errors in registry minecraft:worldgen/biome:
>> Errors in element backrooms:level0_normal:
java.lang.IllegalStateException: Failed to parse backrooms:worldgen/biome/level0_normal.json from pack file/Tape of M.E.G.CN
...
at net.minecraft.client.main.Main.main(SourceFile:276)
Caused by: java.lang.IllegalStateException: Failed to get element ResourceKey[minecraft:sound_event / backrooms:ambient.level0]
...
```

试分析出现“安全模式”错误的原因。

## 解析

游戏日志中说明：发生错误的地方为自定义生物群系 `backrooms:level0_normal`，文件 `backrooms:worldgen/biome/level0_normal.json` 无法解析。日志后文说明了原因：

```
java.lang.IllegalStateException: Failed to get element ResourceKey[minecraft:sound_event / backrooms:ambient.level0]
```

说明声音事件 `backrooms:ambient.level0` 的资源路径未能找到。需要注意的一点是，声音事件是注册表中的一类资源，它虽然能由 `sounds.json` 定义，但是资源包作用的对象是客户端。显然 `backrooms:ambient.level0` 是自定义的声音事件，这些声音事件无法进行数据驱动，也就不能由服务端识别，不存在于注册表内。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

自定义声音事件 `backrooms:ambient.level0` 由客户端资源包中的 `sounds.json` 定义，无法进行数据驱动，也就不能由服务端识别，不存在于服务端注册表内，导致自定义生物群系解析失败并进入“安全模式”。

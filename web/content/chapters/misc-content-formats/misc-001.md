---
id: misc-001
chapter: misc-content-formats
author: 徐木弦
type: single
order: 1
shuffleOptions: true
---

数据包的下列文件中需要匹配资源包中相应文件的内容有：

I. 盔甲纹饰；II. 狼的种类；III. 唱片机曲目；IV. 旗帜图案

## 选项

- `I、II、III、IV` {correct}
- `I、II、IV`
- `I、III、IV`
- `II、III、IV`

## 解析

对于盔甲纹饰：`data\<命名空间>\trim_pattern\<盔甲纹饰>.json` 内的字段 `asset_id` 是一个盔甲纹饰纹理。

对于狼的种类：`data\minecraft\wolf_variant\<狼变种>.json` 内的字段 `angry_texture`、`tame_texture` 和 `wild_texture` 均需要使用纹理。

对于唱片机曲目：`data\<命名空间>\jukebox_song\<唱片机曲目>.json` 内的字段 `sound_event` 需要引用声音事件。

对于旗帜图案：`data\minecraft\banner_pattern\<旗帜图案>.json` 内的字段 `asset_id` 需要解析旗帜图案的资源包纹理文件位置，`translation_key` 需要翻译键名。

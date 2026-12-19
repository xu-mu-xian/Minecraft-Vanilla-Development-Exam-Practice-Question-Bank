---
id: world-003
chapter: world-save-format
author: 徐木弦
type: single
order: 3
shuffleOptions: true
---

制作地图的过程中需要设计一个书架触发事件，点击如图所示的白框位置即可触发机关，该机关是一个交互实体，其大小与书架上该纹理书本的像素完全贴合。则交互实体数据 `height` 字段的值应为

![书架交互实体示意图](media/world-save-bookshelf-interaction.png)

## 选项

- `0.125f`
- `0.25f`
- `0.3125f` {correct}
- `5f`

## 解析

交互实体 `height` 字段的默认值为 `1.0f`，此时交互实体互动箱高度与方块的1格高度一致。本题的交互实体高度需要为5像素，这是方块高度的 ，因此 `height` 的值为 `0.3125f`。

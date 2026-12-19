---
id: world-004
chapter: world-save-format
author: 徐木弦
type: single
order: 4
shuffleOptions: true
---

由于生成错误，末地维度内的 $(15,77,15)$ 处产生了巨量的盔甲架使得游戏崩溃，现需要在存档文件中将这些盔甲架全部删除，则需要使用的文件及其资源路径为

## 选项

- `<存档名称>\dimensions\minecraft\the_end\data\minecraft\region\r.0.0.mca`
- `<存档名称>\dimensions\minecraft\the_end\data\minecraft\entities\r.0.0.mca`
- `<存档名称>\dimensions\minecraft\the_end\region\r.0.0.mca`
- `<存档名称>\dimensions\minecraft\the_end\entities\r.0.0.mca` {correct}

## 解析

末地的Anvil文件存储于 `<存档名称>\dimensions\minecraft\the_end` 文件夹内，又因为删除的内容为实体，故需要使用储存实体数据的Anvil文件，它们存储于 `<存档名称>\dimensions\minecraft\the_end\entities` 文件夹内。故文件的路径为 `<存档名称>\dimensions\minecraft\the_end\entities\r.0.0.mca`。

---
id: model-005
chapter: models
author: 徐木弦
type: essay
order: 5
shuffleOptions: false
---

为某冒险地图制作专用资源包时，将红砂岩楼梯的模型做成了桌子，当它与橡木木板搭建成左图所示的结构后，应用资源包，得到的渲染情况如右图所示。简述这种现象形成的原因。

左图：

![红砂岩楼梯与橡木木板搭建成左图结构](media/model-cullface-left.png)

右图：

![应用资源包后右图的渲染情况](media/model-cullface-right.png)

## 解析

右图的情况是模型面发生了剔除从而不渲染，方块面剔除是由模型 `cullface` 字段定义的，存在 `cullface` 字段时会发生面剔除。

本题为简答题，不计分；请结合下方的参考答案自评。

## 参考答案

模型面发生了剔除从而不再渲染；方块面剔除由模型中的 `cullface` 字段定义，存在该字段时会发生面剔除。

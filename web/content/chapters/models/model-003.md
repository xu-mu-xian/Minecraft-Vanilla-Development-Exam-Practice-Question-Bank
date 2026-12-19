---
id: model-003
chapter: models
author: 徐木弦
type: single
order: 3
shuffleOptions: true
---

原版模型 `minecraft:block/cube` 的内容如下，它是游戏中标准大小方块的父模型：

```json
{
  "parent": "block/block",
  "elements": [
    { "from": [ 0, 0, 0 ],
      "to": [ 16, 16, 16 ],
      "faces": {
        "down":  { "texture": "#down", "cullface": "down" },
        "up":  { "texture": "#up", "cullface": "up" },
        "north": { "texture": "#north", "cullface": "north" },
        "south": { "texture": "#south", "cullface": "south" },
        "west":  { "texture": "#west", "cullface": "west" },
        "east":  { "texture": "#east", "cullface": "east" }
      }
    }
  ]
}
```

现要求所有的标准方块模型沿水平方向往东北斜对角方向平移1格，则上述模型中字段 `to` 的值应改为

## 选项

- `[ 16, 16, 16 ]`
- `[ 0, 16, 32 ]` {correct}
- `[ 32, 16, 16 ]`
- `[ 16, 16, -16 ]`

## 解析

不妨按 $xOz$ 平面绘图。原版的 `minecraft:block/cube` 模型位于位置 $A$，沿东北方向移动后，模型位于位置 $B$。`to` 指定的位置一定位于 `from` 的东南上方，可于下图中指出，这个位置为 `[ 0, 16, 32 ]`。

![方块模型位移示意图](media/model-displacement.png)

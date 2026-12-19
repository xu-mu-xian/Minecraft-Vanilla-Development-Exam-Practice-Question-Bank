---
id: model-004
chapter: models
author: 徐木弦
type: single
order: 4
shuffleOptions: false
---

红石粉的模型使用 `multipart` 方式组合方块状态，一个模型使用如下所示的条件：

```json
{
  "OR": [
    { "AND": [ { "power": "0|1", "north": "!none" }, { "power": "!14|15", "west": "side" } ] },
    { "east": "side" }
  ]
}
```

则下列能够匹配这个模型的红石粉方块状态是

## 选项

- A：`power=0`，`east=none`，`west=none`，`north=up`，`south=side`
- B：`power=8`，`east=side`，`west=up`，`north=none`，`south=none` {correct}
- C：`power=14`，`east=up`，`west=none`，`north=side`，`south=up`
- D：`power=10`，`east=none`，`west=side`，`north=up`，`south=none`

## 解析

条件内有一个OR元素，则 `{"AND":[{"power":"0|1","north":"!none"},{"power":"!14|15","west":"side"}]}` 和 `{ "east": "side" }` 两者只需满足其中一者就可以应用此模型。显然选项B中有一项方块状态就为 `east=side`，满足条件，匹配成功。

下面分析其他三个选项为何不匹配：`OR` 的第一个元素 `AND` 内也有两个元素，`{"power":"0|1","north":"!none"}` 和 `{"power":"!14|15","west":"side"}`，检查 `power` 属性，第一个元素规定 `power` 属性必须为 `0` 或 `1` 的任意一值，第二个元素规定 `power` 属性不能为 `14` 和 `15`。对其取与，则 `power` 属性必须为 `0` 或 `1` 的任意一值，因此C、D两项不匹配。同时，`north` 属性不能为 `none`，`west` 属性必须为 `side`，因此A项不匹配。

---
id: sound-001
chapter: sounds
author: 徐木弦
type: single
order: 1
shuffleOptions: true
---

文件 `assets\minecraft\sounds.json` 定义了一个声音事件：

```json
{
  "custom:title.main":{
    "category":"record",
    "sounds":["minecraft:music/title"],
    "subtitle":"music.title.main"
  }
}
```

则该声音事件的命名空间ID为

## 选项

- `minecraft:music/title`
- `custom:title.main`
- `minecraft:custom:title.main`
- 该声音事件不合法 {correct}

## 解析

声音事件的命名空间由 `sounds.json` 所处的命名空间决定，而不是在 `sounds.json` 文件内定义。本题中文件内又定义了一个命名空间，故该声音事件不合法，不会被识别。

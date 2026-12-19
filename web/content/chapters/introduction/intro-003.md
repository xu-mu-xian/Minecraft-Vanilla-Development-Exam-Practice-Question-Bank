---
id: intro-003
chapter: introduction
author: 徐木弦
type: single
order: 3
shuffleOptions: true
---

为获取菜单按钮点击的声音文件，在散列资源文件中查找得到的对应字段如下所示：

```
"minecraft/sounds/random/click.ogg": {"hash":"3455ca942556c7d5eac7dd5e458e7fb3bad564c9","size": 5468}
```

则该声音文件的地址为

## 选项

- `.minecraft\assets\minecraft\sounds\random\click.ogg`
- `.minecraft\assets\objects\34\click.ogg`
- `.minecraft\assets\objects\34\3455ca942556c7d5eac7dd5e458e7fb3bad564c9` {correct}
- `.minecraft\assets\indexes\34\3455ca942556c7d5eac7dd5e458e7fb3bad564c9`

## 解析

`index` 是查询索引的文件夹， `objects` 才是存放散列资源的地址。

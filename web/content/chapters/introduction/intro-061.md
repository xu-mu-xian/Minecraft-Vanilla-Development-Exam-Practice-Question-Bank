---
id: intro-061
chapter: introduction
author: 徐木弦
type: single
order: 61
shuffleOptions: true
---

已知有A、B、C、D四个玩家依次进入服务器，其中A、C、D位于主世界，B位于下界。在同一游戏刻内，表中各进度触发的先后顺序为

| 玩家 | A | B | C | D |
| --- | --- | --- | --- | --- |
| 玩家受到伤害 | I | II | III | IV |
| 玩家物品栏改变 | V | VI | VII | VIII |

## 选项

- I$\rightarrow$V$\rightarrow$II$\rightarrow$VI$\rightarrow$III$\rightarrow$VII$\rightarrow$IV$\rightarrow$VIII
- I$\rightarrow$II$\rightarrow$III$\rightarrow$IV$\rightarrow$V$\rightarrow$VI$\rightarrow$VII$\rightarrow$VIII
- I$\rightarrow$V$\rightarrow$III$\rightarrow$VII$\rightarrow$IV$\rightarrow$VIII$\rightarrow$II$\rightarrow$VI {correct}
- I$\rightarrow$III$\rightarrow$IV$\rightarrow$II$\rightarrow$V$\rightarrow$VII$\rightarrow$VIII$\rightarrow$VI

## 解析

游戏首先会遍历各个维度，顺序为：主世界在前，下界在后。对于每个维度，会依次遍历其中的实体，顺序为这些实体的生成时间。因此这四个玩家的遍历顺序为：A$\rightarrow$C$\rightarrow$D$\rightarrow$B。对于每一个玩家，受伤的计算流程在前，物品栏改变的流程在后，因此完整的顺序为I$\rightarrow$V$\rightarrow$III$\rightarrow$VII$\rightarrow$IV$\rightarrow$VIII$\rightarrow$II$\rightarrow$VI。

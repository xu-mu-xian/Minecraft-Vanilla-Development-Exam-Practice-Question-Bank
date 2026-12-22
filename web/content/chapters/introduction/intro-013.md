---
id: intro-013
chapter: introduction
author: 徐木弦
type: single
order: 13
shuffleOptions: true
generator: intro-013
---

{{question_text}}无延迟卡顿 MSPT 的值

## 解析

MSPT 和 TPS的关系为 $\text{MSPT} \times \text{TPS} \le 1000$，只有当 MSPT 值不大于 {{max_mspt}} 时才能保证 TPS 维持在 {{tick_rate}}。

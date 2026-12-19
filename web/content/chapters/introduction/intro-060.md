---
id: intro-060
chapter: introduction
author: 徐木弦
type: single
order: 60
shuffleOptions: false
---

下列命令中没有语法错误的是

## 选项

- `/time add -100t`
- `/difficulty hardcore`
- `/xp add @s -12` {correct}
- `/banlist`

## 解析

命令 `/time add` 的语法为

```
time add <time>
```

其中 `<time>` 是介于0和2147483647之间的整数，不可使用负数，故A项有语法错误。`/difficulty`的语法为

```
difficulty [easy|hard|normal|peaceful]
```

没有`hardcore`这个可用值，故B项有语法错误。命令`/banlist`的语法为

```
banlist (ips|players)
```

第二个参数必须在 `ips` 和 `players` 之间指定，不能空缺，故D项有语法错误。

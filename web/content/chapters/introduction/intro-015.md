---
id: intro-015
chapter: introduction
author: 徐木弦
type: single
order: 15
shuffleOptions: true
---

下列有关多人游戏命令的说法正确的是

I. 命令 `/publish` 不能用在服务器中；

II. 设置玩家最长挂机时间为5分钟的命令为 `/setidletimeout 5`；

III. 白名单一旦开启，则只有在白名单上的玩家才能加入游戏；

IV. 因违规使用第三方插件而封禁玩家Alex的命令可以是 `/kick Alex 违规使用第三方插件`。

## 选项

- I、II、III {correct}
- I、II、IV
- I、III、IV
- II、III、IV

## 解析

根据IV的题意，封禁玩家需要的命令为 `/ban` 而不是 `/kick`，正确的命令应为

```
/ban Alex 违规使用第三方插件
```

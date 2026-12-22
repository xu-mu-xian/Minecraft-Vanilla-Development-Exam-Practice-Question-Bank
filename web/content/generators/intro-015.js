const i_correct = [
  "命令 `/publish` 不能用在专用服务器中",
  "命令 `/unpublish` 不能用在专用服务器中"
]
const i_wrong = [
  { content: "命令 `/publish` 能用在专用服务器中", reason: "`/publish` 仅限单人游戏。" },
  { content: "命令 `/unpublish` 能用在专用服务器中", reason: "`/unpublish` 仅限单人游戏。" },
]
const iii_correct = [
  "白名单开启后，不在白名单上的管理员也能加入游戏",
  "在白名单上同时又被封禁的玩家无法加入游戏"
]
const iii_wrong = [
  { content: "服务器白名单开启需要使用命令 `/whitelist`", reason: "服务器启用白名单是依靠 `server.properties` 的 `white-list` 属性，`/whitelist` 只是用于管理白名单上玩家的命令。" }
]
const iv_correct = [
  "因违规使用第三方插件而封禁玩家Alex的命令可以是 `/ban Alex 违规使用第三方插件`"
]
const iv_wrong = [
  { content: "因违规使用第三方插件而封禁玩家Alex的命令可以是 `/kick Alex 违规使用第三方插件`", reason: "根据 IV 的题意，封禁玩家需要的命令为 `/ban` 而不是 `/kick`，正确的命令应为\n\n```\n/ban Alex 违规使用第三方插件\n```" }
]

export default function generateIntro015(rng) {
  const setidletimeout = rng.int(1, 10)
  const ii_correct = [
    "设置玩家最长挂机时间为 " + setidletimeout + " 分钟的命令为 `/setidletimeout " + setidletimeout + "`"
  ]
  const ii_wrong = [
    { content: "设置玩家最长挂机时间为 " + setidletimeout + " 分钟的命令为 `/setidletimeout " + setidletimeout * 60 + "`", reason: "`setidletimeout <minutes>` 中的 `<minutes>` 单位是分钟不是而不是秒。" },
    { content: "设置玩家最长挂机时间为 " + setidletimeout + " 分钟的命令为 `/setidletimeout " + setidletimeout * 1800 + "`", reason: "`setidletimeout <minutes>` 中的 `<minutes>` 单位是分钟不是而不是游戏刻。" }
  ]
  const wrong_number = rng.int(1, 4)
  let i
  let ii
  let iii
  let iv
  let explain
  switch (wrong_number) {
    case 1: {
      i = rng.pick(i_wrong)
      ii = rng.pick(ii_correct)
      iii = rng.pick(iii_correct)
      iv = rng.pick(iv_correct)
      explain = i.reason
      i = i.content
    }
    break
    case 2: {
      i = rng.pick(i_correct)
      ii = rng.pick(ii_wrong)
      iii = rng.pick(iii_correct)
      iv = rng.pick(iv_correct)
      explain = ii.reason
      ii = ii.content
    }
    break
    case 3: {
      i = rng.pick(i_correct)
      ii = rng.pick(ii_correct)
      iii = rng.pick(iii_wrong)
      iv = rng.pick(iv_correct)
      explain = iii.reason
      iii = iii.content
    }
    break
    case 4: {
      i = rng.pick(i_correct)
      ii = rng.pick(ii_correct)
      iii = rng.pick(iii_correct)
      iv = rng.pick(iv_wrong)
      explain = iv.reason
      iv = iv.content
    }
    break
  }
  const options = [
    { text: "I、II、III", correct: false },
    { text: "I、II、IV", correct: false },
    { text: "I、III、IV", correct: false },
    { text: "II、III、IV", correct: false }
  ]
  options[4 - wrong_number].correct = true
  return {
    vars: { i, ii, iii, iv, explain },
    options
  }
}
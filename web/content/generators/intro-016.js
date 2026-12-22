const a_correct = [
  { content: "该命令可以在启用命令的单人游戏的聊天栏中执行", reason: "`/tick` 所需的权限等级为 3，启用命令的单人游戏玩家的权限等级为 4，故可以在聊天栏中执行，A 项正确。" },
  { content: "如果服务器属性设置得当，该命令可以在服务器的函数中执行", reason: "`/tick` 所需的权限等级为 3，`server.properties` 可以调整 `function-permission-level` 的值，如果它被调整为大于等于 3 的值，则函数也能执行 `/tick`，故 A 项正确。" },
  { content: "如果服务器管理员有足够高的权限等级，该命令可以在管理员的聊天栏中执行", reason: "`/tick` 所需的权限等级为 3，如果服务器管理员的权限等级大于等于 3，则管理员能执行这个命令，故 A 项正确。" }
]
const a_wrong = [
  { content: "该命令可以在单人游戏的函数中执行", reason: "`/tick` 所需的权限等级为 3，单人游戏函数的权限等级为 2，故 `/tick` 不能在函数中执行，A 项错误。" },
  { content: "该命令可以在单人游戏的命令方块中执行", reason: "`/tick` 所需的权限等级为 3，命令方块的权限等级为 2，故命令方块无论如何不能执行 `/tick`，A 项错误。" },
  { content: "该命令可以在服务器的命令方块中执行", reason: "`/tick` 所需的权限等级为 3，命令方块的权限等级为 2，故命令方块无论如何不能执行 `/tick`，A 项错误。" }
]

export default function generateIntro016(rng) {
  const tick_rate = rng.pick([5, 8, 10, 20, 25, 40, 50])
  const question = rng.pick(["正确", "错误"])
  const max_mspt = 1000 / tick_rate
  const b_correct = [
    { content: "该命令会修改目标游戏刻率为 " + tick_rate, reason: "命令的作用是使预期的游戏刻频率更改为 " + tick_rate + "，故 B 项正确。" }
  ]
  const b_wrong = [
    { content: "该命令会使游戏步进 " + tick_rate + " 游戏刻", reason: "命令的作用是使预期的游戏刻频率更改为 " + tick_rate + "，故 B 项错误。" },
    { content: "该命令会使游戏快进 " + tick_rate + " 游戏刻", reason: "命令的作用是使预期的游戏刻频率更改为 " + tick_rate + "，故 B 项错误。" }
  ]
  const c_correct = [
    { content: "命令执行后 MSPT 值可以大于 " + max_mspt, reason: "MSPT 表征的是一个游戏刻计算所耗费的毫秒数，如果计算负载较大，则 MSPT 超过" + max_mspt + "也是可能的，这与游戏刻频率为多少无关，故 C 项正确。" },
    { content: "命令执行后 MSPT 值可以大于 " + tick_rate, reason: "MSPT 表征的是一个游戏刻计算所耗费的毫秒数，如果计算负载较大，则 MSPT 超过" + tick_rate + "也是可能的，这与游戏刻频率为多少无关，故 C 项正确。" },
    { content: "命令执行后 MSPT 值可以小于 " + max_mspt, reason: "MSPT 表征的是一个游戏刻计算所耗费的毫秒数，如果计算负载较小，则 MSPT 一般都是小于" + max_mspt + "，这与游戏刻频率为多少无关，故 C 项正确。" },
    { content: "命令执行后 MSPT 值可以小于 " + tick_rate, reason: "MSPT 表征的是一个游戏刻计算所耗费的毫秒数，如果计算负载较小，则 MSPT 小于" + tick_rate + "也是可能的，这与游戏刻频率为多少无关，故 C 项正确。" },
  ]
  const c_wrong = [
    { content: "命令执行后 MSPT 值会固定为 " + max_mspt, reason: "MSPT 表征的是一个游戏刻计算所耗费的毫秒数，与计算量相关，与游戏刻频率为多少无关。MSPT 可以为任意值，故 C 项错误。" },
    { content: "命令执行后 MSPT 值会固定为 " + tick_rate, reason: "MSPT 表征的是一个游戏刻计算所耗费的毫秒数，与计算量相关，与游戏刻频率为多少无关。MSPT 可以为任意值，不会固定为一个值，故 C 项错误。" }
  ]
  const d_correct = [
    { content: "命令执行后 TPS 值不会大于 " + tick_rate, reason: "TPS 表征的是每秒计算的游戏刻数，如果计算负载较大，TPS 可能会小于预期的" + tick_rate + "，绝不会大于此值，故 D 项正确。" }
  ]
  const d_wrong = [
    { content: "命令执行后 TPS 值不会小于 " + tick_rate, reason: "TPS 表征的是每秒计算的游戏刻数，如果计算负载较大，TPS 可能会小于预期的" + tick_rate + "，绝不会大于此值，故 D 项错误。" },
    { content: "命令执行后 TPS 值不会小于 " + max_mspt, reason: "TPS 表征的是每秒计算的游戏刻数，如果计算负载较大，TPS 可能会小于这个值，故 D 项错误。" },
    { content: "命令执行后 TPS 值会固定为 " + tick_rate, reason: "TPS 表征的是每秒计算的游戏刻数，如果计算负载较大，TPS 则不会严格等于" + tick_rate + "，故 D 项错误。" },
    { content: "命令执行后 TPS 值会固定为 " + max_mspt, reason: "TPS 表征的是每秒计算的游戏刻数，如果计算负载较大，TPS 则不会严格等于某个特定的值，故 D 项错误。" }
  ]
  if (max_mspt >= tick_rate) {
    d_correct.push({ content: "命令执行后 TPS 值不会大于 " + max_mspt, reason: "TPS 表征的是每秒计算的游戏刻数，如果计算负载较大，TPS 可能会小于预期的" + tick_rate + "，绝不会大于" + tick_rate + "自然也不会大于 " + max_mspt + "，故 D 项正确。" })
  } else {
    d_wrong.push({ content: "命令执行后 TPS 值不会大于 " + max_mspt, reason: "TPS 表征的是每秒计算的游戏刻数，如果计算负载较大，TPS 可能会小于预期的" + tick_rate + "，也可能会大于 " + max_mspt + "，故 D 项错误。" })
  }
  const answer = rng.int(1, 4)

  // 题目问“正确”时，answer 指向唯一的正确说法；问“错误”时指向唯一的错误说法。
  // 选项按 A/B/C/D 的固定主题顺序排列，因此 shuffleOptions 保持为 false。
  const chooseStatement = (position, correctPool, wrongPool) => {
    const isAnswer = position === answer
    const pickCorrect = question === "正确" ? isAnswer : !isAnswer
    return rng.pick(pickCorrect ? correctPool : wrongPool)
  }

  const statements = [
    chooseStatement(1, a_correct, a_wrong),
    chooseStatement(2, b_correct, b_wrong),
    chooseStatement(3, c_correct, c_wrong),
    chooseStatement(4, d_correct, d_wrong)
  ]
  const explain = statements[answer - 1].reason

  return {
    vars: { question, tick_rate, explain },
    options: statements.map((statement, index) => ({
      text: statement.content,
      correct: index === answer - 1
    }))
  }
}

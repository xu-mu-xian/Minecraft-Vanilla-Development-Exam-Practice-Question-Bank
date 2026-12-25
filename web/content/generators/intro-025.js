const ii_correct = "在聊天栏中可输入的命令字符数小于命令方块的最大字符数"
const ii_wrong = "在聊天栏中可输入的命令字符数大于命令方块的最大字符数"
const iii_correct = "在创建世界时禁用命令，但一些命令在这个存档中仍然可用"
const iii_wrong = "在创建世界时禁用命令意味着所有命令在这个存档中均不可用"
const iv_correct = "生存模式的玩家在启用命令的存档中无法打开命令方块，但可以使用命令"

export default function generateIntro025(rng) {
  const i = rng.pick(
    [
      "26.4 中所有仅适用于专用服务器的命令都需要大于 2 的权限等级",
      "26.4 中所有不适用于专用服务器的命令都需要大于 2 的权限等级"
    ]
  )
  const iv_wrong = rng.pick(
    [
      "生存模式的玩家在启用命令的存档中无法打开命令方块，也无法使用命令",
      "生存模式的玩家在启用命令的存档中可以打开命令方块，也可以使用命令",
      "生存模式的玩家在启用命令的存档中可以打开命令方块，但无法使用命令"
    ]
  )
  var index = 0
  var explain = "I 正确，II "
  var random = rng.int(0, 1)
  const ii = random === 0 ? ii_wrong : ii_correct 
  index += random
  explain = explain + (random === 0 ? "错误" : "正确") + "，III "
  var random = rng.int(0, 1)
  const iii = random === 0 ? iii_wrong : iii_correct 
  index += random
  explain = explain + (random === 0 ? "错误" : "正确") + "，IV "
  var random = rng.int(0, 1)
  const iv = random === 0 ? iv_wrong : iv_correct 
  index += random
  explain = explain + (random === 0 ? "错误" : "正确")
  const answer = index + 1
  const options = [
    { text: "1", correct: false },
    { text: "2", correct: false },
    { text: "3", correct: false },
    { text: "4", correct: false }
  ]
  options[index].correct = true
  return {
    vars: { i, ii, iii, iv, explain, answer },
    options
  }
}
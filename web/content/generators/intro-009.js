import { commands_by_permission } from "./_lib/command_table.js";

const GROUPS = {
  level_0: { level: "0", canRun: true },
  level_2: { level: "2", canRun: true },
  level_0_or_2: { level: "0 或 2", canRun: true },
  level_3: { level: "3", canRun: false },
  level_4: { level: "4", canRun: false }
}

const commandInfo = new Map(
  Object.entries(commands_by_permission).flatMap(([group, list]) =>
    list.map((command) => [command, GROUPS[group]])
  )
)

const canBeExecutedByCommandBlock = [...new Set([
  ...commands_by_permission.level_0,
  ...commands_by_permission.level_2,
  ...commands_by_permission.level_0_or_2
])]
const cannotBeExecutedByCommandBlock = [...new Set([
  ...commands_by_permission.level_3,
  ...commands_by_permission.level_4
])]

export default function generateIntro009(rng) {
  const question = rng.pick(["可以", "无法"])
  const wantsRunnable = question === "可以"
  const correctPool = wantsRunnable ? canBeExecutedByCommandBlock : cannotBeExecutedByCommandBlock
  const wrongPool = wantsRunnable ? cannotBeExecutedByCommandBlock : canBeExecutedByCommandBlock
  const correct_answer = rng.pick(correctPool)
  const wrong_answers = rng.shuffle(wrongPool.filter((command) => command !== correct_answer)).slice(0, 3)
  const options = [
    { text: correct_answer, correct: true },
    ...wrong_answers.map((value) => ({ text: value, correct: false }))
  ]
  const explanation = [
    "命令方块的权限等级为 2。各选项所需权限等级如下：",
    ...options.map((option) => {
      const info = commandInfo.get(option.text)
      return `- \`${option.text}\`：所需权限等级为 ${info.level}，${info.canRun ? "可以" : "无法"}由命令方块执行。`
    })
  ].join("\n")
  return {
    vars: { question, explanation },
    options
  }
}

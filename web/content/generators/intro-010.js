import { commands_by_server } from "./_lib/command_table.js";

const onlyBeUsedByServer = [...new Set([
  ...commands_by_server.only_server
])]
const cannotBeUsedByServer = [...new Set([
  ...commands_by_server.no_server
])]
const canBeUsedBySingle = [...new Set([
  ...commands_by_server.no_server,
  ...commands_by_server.no_restrictions
])]
const canBeUsedByServer = [...new Set([
  ...commands_by_server.no_restrictions,
  ...commands_by_server.only_server
])]

export default function generateIntro009(rng) {
  const question = rng.pick(["仅限于", "仅限于", "不能用于"])
  const wantsRunnable = question === "仅限于"
  const correctPool = wantsRunnable ? onlyBeUsedByServer : cannotBeUsedByServer
  const wrongPool = wantsRunnable ? canBeUsedBySingle : canBeUsedByServer
  const correct_answer = rng.pick(correctPool)
  const wrong_answers = rng.shuffle(wrongPool.filter((command) => command !== correct_answer)).slice(0, 3)
  const options = [
    { text: correct_answer, correct: true },
    ...wrong_answers.map((value) => ({ text: value, correct: false }))
  ]
  return {
    vars: { question },
    options
  }
}
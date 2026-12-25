import { commands_by_permission } from "./_lib/command_table.js";

export default function generateIntro024(rng) {
  const unique_permission = rng.pick([0, 2, 3, 4])
  const other_permission = rng.pick([0, 2, 3, 4].filter(x => x != unique_permission))
  const correct_answer = rng.pick(commands_by_permission[`level_${unique_permission}`])
  const wrong_answers = rng.shuffle(commands_by_permission[`level_${other_permission}`].filter((command) => command !== correct_answer)).slice(0, 3)
  return {
    vars: { correct_answer, unique_permission, other_permission },
    options:  [
      { text: correct_answer, correct: true },
      ...wrong_answers.map((value) => ({ text: value, correct: false }))
    ]
  }
}
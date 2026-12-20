const has_reason = [
  { command: "/ban", syntax: "ban <targets> [<reason>]" },
  { command: "/ban-ip", syntax: "ban-ip <targets> [<reason>]" },
  { command: "/kick", syntax: "kick <targets> [<reason>]" }
]
const no_reason = [
  { command: "/pardon", syntax: "pardon <targets>" },
  { command: "/pardon-ip", syntax: "pardon-ip <targets>" },
  { command: "/op", syntax: "op <targets>" },
  { command: "/deop", syntax: "deop <targets>" },
]

export default function generateIntro007(rng) {
  const question = rng.pick(["能", "不能"])
  const correct_command = question == "能" ? rng.pick(has_reason) : rng.pick(no_reason)
  const correct_answer = correct_command.command
  const correct_syntax = correct_command.syntax
  const exclude_index = rng.int(0, 3)
  const wrong_command = question == "能" ? no_reason.filter((_, i) => i !== exclude_index) : has_reason
  const wrong_answer_1 = wrong_command[0].command
  const wrong_answer_2 = wrong_command[1].command
  const wrong_answer_3 = wrong_command[2].command
  const wrong_syntax_1 = wrong_command[0].syntax
  const wrong_syntax_2 = wrong_command[1].syntax
  const wrong_syntax_3 = wrong_command[2].syntax
  const has = question == "能" ? "有" : "没有"
  return {
    vars: { question, correct_answer, correct_syntax, wrong_syntax_1, wrong_syntax_2, wrong_syntax_3, has },
    options: [
      { text: String(correct_answer), correct: true },
      { text: String(wrong_answer_1), correct: false },
      { text: String(wrong_answer_2), correct: false },
      { text: String(wrong_answer_3), correct: false }
    ]
  }
}
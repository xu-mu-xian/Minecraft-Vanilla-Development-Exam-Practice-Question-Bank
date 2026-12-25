import { toFloat32String } from "./_lib/to_float_32.js"

export default function generateIntro026(rng) {
  const hour = rng.int(0, 5)
  const minute = hour !== 0 ? rng.int(0, 11) * 5 : rng.int(1, 11) * 5
  const time = hour === 0 ? " " + minute + " 分钟" : minute === 0 ? " " + hour + " 小时" : " " + hour + " 小时 " + minute + " 分钟"
  const correct_answer = "`" + (hour * 60 + minute) + "`"
  const options_pool = [
    "`" + toFloat32String(hour + minute / 60) + "`",
    "`" + toFloat32String(hour + minute / 60) + "h`",
    "`" + (hour * 60 + minute) + "m`",
    "`" + (hour * 3600 + minute * 60) + "`",
    "`" + (hour * 3600 + minute * 60) + "s`",
    "`" + (hour * 3600 + minute * 1200) + "`",
    "`" + (hour * 3600 + minute * 1200) + "t`"
  ]
  const wrong_answers = rng.shuffle(options_pool).slice(0, 3)
  return {
    vars: { time },
    options: [
      { text: String(correct_answer), correct: true },
      ...wrong_answers.map((value) => ({ text: value, correct: false })),
    ]
  }
}
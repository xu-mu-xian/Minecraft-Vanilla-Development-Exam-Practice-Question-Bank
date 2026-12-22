export default function generateIntro013(rng) {
  const tick_rate = rng.pick([1, 2, 4, 5, 8, 10, 20, 25, 40, 50])
  const max_mspt = 1000 / tick_rate
  const correct_answer = "不大于 " + max_mspt
  const wrong_pool = [
    "不小于 " + max_mspt,
    "大于 " + max_mspt,
    "小于 " + max_mspt,
    "不大于 " + tick_rate,
    "不小于 " + tick_rate,
    "大于 " + tick_rate,
    "小于 " + tick_rate
  ]
  const wrong_answers = rng.shuffle(wrong_pool.filter((answer) => answer !== correct_answer)).slice(0, 3)
  const question_text = tick_rate === 20 ? "默认游戏刻率下" : "游戏刻率为 " + tick_rate + " 时"
  return {
    vars: { question_text, tick_rate, max_mspt },
    options: [
      { text: correct_answer, correct: true },
      ...wrong_answers.map((value) => ({ text: value, correct: false }))
    ]
  }
}
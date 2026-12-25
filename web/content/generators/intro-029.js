export default function generateIntro029(rng) {
  const options_pool = [
    "0",
    "1",
    "2",
    "3",
    "4",
    "由 `/op` 命令决定"
  ]
  const wrong_answers = rng.shuffle(options_pool).slice(0, 3)
  return {
    options: [
      { text: "由 `server.properties` 决定", correct: true },
      ...wrong_answers.map((value) => ({ text: value, correct: false })),
    ]
  }
}
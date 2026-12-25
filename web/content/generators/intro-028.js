export default function generateIntro028(rng) {
  const options_pool = [
    "1.4.2",
    "1.5",
    "1.6.1",
    "1.7.2",
    "1.8",
    "1.9",
    "1.10",
    "1.11",
    "1.12",
    "1.14",
    "1.15",
    "1.16",
    "1.17",
    "1.18",
    "1.19",
    "1.20",
    "1.21",
    "26.1"
  ]
  const wrong_answers = rng.shuffle(options_pool).slice(0, 3)
  return {
    options: [
      { text: "1.13", correct: true },
      ...wrong_answers.map((value) => ({ text: value, correct: false })),
    ]
  }
}
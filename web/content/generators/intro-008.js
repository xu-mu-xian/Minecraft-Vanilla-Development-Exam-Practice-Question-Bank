export default function generateIntro008(rng) {
  const render_distance = rng.int(2, 30)
  const render_area = 2 * render_distance + 1
  const max_simulation_level = 31 - render_distance
  const correct_answer = render_distance < 5 ? 5 : render_distance
  const wrong_answers = []
  while (wrong_answers.length < 3) {
    let v = rng.int(5, 32)
    if (v === correct_answer) continue
    if (wrong_answers.includes(v)) continue
    wrong_answers.push(v)
  }
  return {
    vars: { render_distance, render_area, max_simulation_level, correct_answer },
    options: [
      { text: String(correct_answer), correct: true },
      ...wrong_answers.map((value) => ({ text: String(value), correct: false })),
    ]
  }
}
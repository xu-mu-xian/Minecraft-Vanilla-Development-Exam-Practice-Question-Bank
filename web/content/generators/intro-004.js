export default function generateIntro004(rng) {
  const xp = rng.int(-400, 400)
  const yp = rng.int(-64, 319)
  const zp = rng.int(-400, 400)
  const xc = rng.int(-400, 400)
  const yc = rng.int(-64, 319)
  const zc = rng.int(-400, 400)
  const xpc = Math.floor(xp / 16)
  const zpc = Math.floor(zp / 16)
  const xcc = Math.floor(xc / 16)
  const zcc = Math.floor(zc / 16)
  const chebyshev_distance = Math.max(Math.abs(xpc - xcc), Math.abs(zpc - zcc))
  const answer = chebyshev_distance < 2 ? 2 : chebyshev_distance < 33 ? chebyshev_distance : "无法调整"
  const answer_text = chebyshev_distance < 2 ? "客户端的渲染距离至少应调为 2" : chebyshev_distance < 33 ? "客户端的渲染距离至少应调为 " + chebyshev_distance : "无法通过调整客户端的渲染距离保证命令顺利执行"
  const wrong_answers = []
  while (wrong_answers.length < 3) {
    let v = rng.int(2, 37)
    if (v > 33) v = "无法调整"
    if (v === answer) continue
    if (wrong_answers.includes(v)) continue
    wrong_answers.push(v)
  }
  return {
    vars: { xp, yp, zp, xc, yc, zc, xpc, zpc, xcc, zcc, chebyshev_distance, answer_text },
    options: [
      { text: String(answer), correct: true },
      ...wrong_answers.map((value) => ({ text: String(value), correct: false })),
    ]
  }
}
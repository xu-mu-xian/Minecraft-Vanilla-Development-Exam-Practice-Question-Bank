export default function generateExec008(rng) {
  const up = rng.int(50, 150)
  const down = rng.int(50, 150)
  const displacement = up - down
  const displacement_option = ( displacement == 0 || displacement == up || displacement == down ) ? "不变"
    : displacement > 0 ? "自己上方 " + displacement + " 格"
    : "自己下方 " + -displacement + " 格"
  return {
    vars: { up, down },
    options: [
      { text: displacement_option, correct: false },
      { text: "自己下方 " + down + " 格", correct: true },
      { text: "自己上方 " + up + " 格", correct: false },
      { text: "世界出生点下方 " + down + " 格", correct: false }
    ]
  }
}
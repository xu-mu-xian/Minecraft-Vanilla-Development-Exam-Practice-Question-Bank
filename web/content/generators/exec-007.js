export default function generateExec007(rng) {
  const pos = rng.pick( [ "0 0 0", "0.0 0.0 0.0" ] )
  const answer = pos == "0 0 0" ? [ false, true, "但是由于中心校准，`0 0 0` 不等同于 `0.0 0.0 0.0`，故 A、B、C 项均不正确。" ] : [ true, false, "故 C 项正确。" ]
  const explain = answer[2]
  return {
    vars: { pos, explain },
    options: [
      { text: '猪眼睛位置', correct: false },
      { text: '(0.0, 0.0, 0.0)上方 $h$ 格，$h$ 为猪眼睛高度', correct: false },
      { text: '(0.0, 0.0, 0.0)上方 $2h$ 格，$h$ 为猪眼睛高度', correct: answer[0] },
      { text: '以上都不对', correct: answer[1] },
    ]
  }
}
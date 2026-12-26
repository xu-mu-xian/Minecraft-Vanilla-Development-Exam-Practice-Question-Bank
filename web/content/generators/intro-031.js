const reload_pool = [
  "`/reload`",
  "`/datapack enable`",
  "`/datapack disable`",
  "玩家进入存档"
]
const cannot_reload_pool = [
  "`F3` + `T`",
  "`F3` + `A`",
  "`F3` + `L`",
  "`F3` + `G`",
  "/datapack list",
  "/datapack create",
  "更改数据包内容",
  "玩家离开存档"
]

export default function generateIntro031(rng) {
  const question = rng.pick(["会", "不会"])
  const correct_answer = rng.int(0, 3)
  const correct_items = question === "会" ? rng.shuffle(reload_pool).slice(0, correct_answer) : rng.shuffle(cannot_reload_pool).slice(0, correct_answer)
  const other_items = question === "会" ? rng.shuffle(cannot_reload_pool).slice(0, 3 - correct_answer) : rng.shuffle(reload_pool).slice(0, 3 - correct_answer)
  const correctSet = new Set(correct_items)
  const confused_items = rng.shuffle([...correct_items, ...other_items])
  const ROMAN = ["I", "II", "III"]
  const confused_text = confused_items.map((item, i) => `${ROMAN[i]}. ${item}`).join("\n\n")
  const explain = correct_answer === 0 ? "没有" + question + "触发数据包加载或重新加载的项。" : question + "触发数据包加载或重新加载的项为：" + confused_items.filter(item => correctSet.has(item)).join("、") + "。"
  const options = [
    { text: "0", correct: false },
    { text: "1", correct: false },
    { text: "2", correct: false },
    { text: "3", correct: false }
  ]
  options[correct_answer].correct = true
  return {
    vars: { question, confused_text, explain },
    options
  }
}
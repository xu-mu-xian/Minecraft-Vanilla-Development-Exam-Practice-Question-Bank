const entity = [
  "浮漂", "潜影弹", "三叉戟", "船", "矿车", "命令方块矿车", "刷怪笼矿车", "区域效果云", "坐垫", "末地水晶", "经验球", "下落的方块", "掉落的物品", "画", "被激活的 TNT", "物品展示框", "方块展示实体", "物品展示实体", "文本展示实体", "交互实体", "标记"
]
const block = [
  "命令方块", "拼图方块", "结构方块", "结构空位", "屏障", "光源方块", "测试方块", "测试实例方块", "TNT", "蛋糕", "刷怪笼", "空气", "移动的活塞", "水", "熔岩", "气泡柱", "末地传送门", "末地折跃门", "火", "灵魂火", "霜冰", "下界传送门"
]

export default function generateIntro022(rng) {
  const question = rng.pick(["实体", "方块"])
  const answer = rng.int(1, 4)
  const items = []
  const items_related_to_question = question === "实体" ? rng.shuffle(entity).slice(0, answer) : rng.shuffle(block).slice(0, answer)
  const explain = items_related_to_question.join("、")
  const items_not_related_to_question = question === "实体" ? rng.shuffle(block).slice(0, 4 - answer) : rng.shuffle(entity).slice(0, 4 - answer)
  items.push(...items_related_to_question, ...items_not_related_to_question)
  const i = items[0]
  const ii = items[1]
  const iii = items[2]
  const iv = items[3]
  const options = [
    { text: "1", correct: false },
    { text: "2", correct: false },
    { text: "3", correct: false },
    { text: "4", correct: false }
  ]
  options.forEach(option => {option.correct = option.text === String(answer)})
  return {
    vars: { question, explain, i, ii, iii, iv },
    options
  }
}
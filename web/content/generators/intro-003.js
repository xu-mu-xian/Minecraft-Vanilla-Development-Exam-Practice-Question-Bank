const assets = [
  { name: "minecraft/sounds/random/click.ogg", description: "菜单按钮点击的声音文件", size: 5468, path: "sounds\\random\\click.ogg", file: "click.ogg" },
  { name: "minecraft/lang/zh_cn.json", description: "简体中文的语言文件", size: 555676, path: "lang\\zh_cn.json", file: "zh_cn.json" },
  { name: "minecraft/sounds/random/levelup.ogg", description: "经验升级的声音文件", size: 16694, path: "sounds\\random\\levelup.ogg", file: "levelup.ogg" }
]

export default function generateIntro003(rng) {
  const random_asset = rng.pick(assets)
  const name = random_asset.name
  const description = random_asset.description
  const size = random_asset.size
  const path = random_asset.path
  const file = random_asset.file
  const head = rng.int(0, 255).toString(16).padStart(2, '0')
  let s = "";
  while (s.length < 38) {
    s += rng.int(0, 255).toString(16).padStart(2, '0');
  }
  const hash = head + s
  const options_pool = [
    "`.minecraft\\assets\\minecraft\\" + path + "`",
    "`.minecraft\\assets\\indexs\\" + head + "\\" + file + "`",
    "`.minecraft\\assets\\objects\\" + head + "\\" + file + "`",
    "`.minecraft\\assets\\skins\\" + head + "\\" + file + "`",
    "`.minecraft\\assets\\log_configs\\" + head + "\\" + file + "`",
    "`.minecraft\\assets\\indexes\\" + head + "\\" + hash +"`",
    "`.minecraft\\assets\\skins\\" + head + "\\" + hash +"`",
    "`.minecraft\\assets\\log_configs\\" + head + "\\" + hash +"`",
    "`.minecraft\\assets\\indexes\\" + hash +"`",
    "`.minecraft\\assets\\objects\\" + hash +"`",
    "`.minecraft\\assets\\skins\\" + hash +"`",
    "`.minecraft\\assets\\log_configs\\" + hash +"`"
  ]
  const chosen = rng.shuffle(options_pool).slice(0, 3);
  return {
    vars: { hash, name, description, size },
    options: [
      { text: "`.minecraft\\assets\\objects\\" + head + "\\" + hash +"`", correct: true },
      ...chosen.map((value) => ({ text: value, correct: false })),
    ]
  }
}
const levels = [
  [
    "未启用命令的单人游戏中在文本组件内触发点击事件的玩家",
    "专用服务器内一名既不是服主也不是管理员的普通玩家",
    "未启用命令的单人游戏中在创造模式下的玩家",
    "未启用命令的单人游戏中在生存模式下的玩家",
    "未启用命令的单人游戏中在冒险模式下的玩家",
    "未启用命令的单人游戏中在旁观模式下的玩家",
    "未启用命令局域网世界的所有者",
    "未启用命令局域网世界的非所有者",
    "在启用命令但未对其他玩家开放命令的局域网世界中游玩的非所有者",
  ],
  [
    "在 `server.properties` 中定义 `function-permission-level` 值为 1 的函数",
    "当 `op-permission-level` 值为 1 时被设为服务器管理员的玩家",
  ],
  [
    "命令方块",
    "命令方块矿车",
    "当 `op-permission-level` 值为 2 时被设为服务器管理员的玩家",
    "领域服的拥有者或管理员",
    "在单人游戏存档中使用的函数",
    "在 `server.properties` 中定义 `function-permission-level` 值为 2 的函数",
    "`#load` 调用的函数",
    "`#tick` 调用的函数",
    "`/schedule` 计划执行的函数",
    "由进度奖励的函数",
    "魔咒实体效果调用的函数",
    "在未启用命令的单人游戏中由告示牌执行点击事件",
    "在启用命令的单人游戏中由告示牌执行点击事件",
    "在专用服务器中由告示牌执行点击事件",
  ],
  [
    "在 `server.properties` 中定义 `function-permission-level` 值为 3 的函数",
    "当 `op-permission-level` 值为 3 时被设为服务器管理员的玩家",
  ],
  [
    "单人游戏中开启命令的生存模式玩家",
    "单人游戏中开启命令的创造模式玩家",
    "单人游戏中开启命令的冒险模式玩家",
    "单人游戏中开启命令的旁观模式玩家",
    "在启用命令且对其他玩家开放命令的局域网世界中游玩的非所有者",
    "在 `server.properties` 中定义 `function-permission-level` 值为 4 的函数",
    "当 `op-permission-level` 值为 4 时被设为服务器管理员的玩家",
  ],
];

function clean(arr) {
  return arr.filter((item) => typeof item === "string" && item.length > 0);
}

function collectRange(levels, from, to) {
  const entries = [];
  for (let lv = from; lv < to; lv++) {
    for (const text of clean(levels[lv])) {
      entries.push({ text, level: lv });
    }
  }
  return entries;
}

export default function generatePermissionLevel(rng) {
  const question = rng.pick(["大", "小"]);
  const max_permission = question === "大" ? rng.int(1, 4) : rng.int(0, 3);

  // 正确答案：从对应等级数组里抽一个
  const answer = rng.pick(clean(levels[max_permission]));

  // 干扰项候选池（带权限等级）：
  // 选“大” -> 从比它低的所有等级里抽
  // 选“小” -> 从比它高的所有等级里抽
  const distractorPool =
    question === "大"
      ? collectRange(levels, 0, max_permission)
      : collectRange(levels, max_permission + 1, levels.length);

  const distractorEntries = rng.shuffle(distractorPool).slice(0, 3);

  // 合并正确答案和干扰项，每个选项都带内部 level
  const optionEntries = [
    { text: answer, correct: true, level: max_permission },
    ...distractorEntries.map((e) => ({ text: e.text, correct: false, level: e.level })),
  ];

  // 生成器自己打乱选项，题目里写 shuffleOptions: false
  const shuffled = rng.shuffle(optionEntries);

  // 按打乱后的选项顺序拼解析
  const analysis =
    shuffled.map((e) => `${e.text}权限等级为 ${e.level}`).join("；") + "。";

  return {
    vars: {
      question,
      analysis
    },
    options: shuffled.map(({ text, correct }) => ({ text, correct })),
  };
}
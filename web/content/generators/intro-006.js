// Java 版游戏规则表，整理自中文 Minecraft Wiki 的「游戏规则」页面（只取 Java 版）：
// https://zh.minecraft.wiki/w/游戏规则
// 表中共 59 条规则：47 条布尔型、12 条整型。
export const JAVA_GAME_RULES = Object.freeze([
  { id: 'advance_time', name: '游戏内时间流逝', category: '世界更新', kind: 'boolean', defaultValue: true },
  { id: 'advance_weather', name: '天气更替', category: '世界更新', kind: 'boolean', defaultValue: true },
  { id: 'allow_entering_nether_using_portals', name: '允许进入下界', category: '杂项', kind: 'boolean', defaultValue: true },
  { id: 'block_drops', name: '方块掉落', category: '掉落', kind: 'boolean', defaultValue: true },
  { id: 'block_explosion_drop_decay', name: '在方块交互爆炸中，一些方块不会掉落战利品', category: '掉落', kind: 'boolean', defaultValue: true },
  { id: 'command_block_output', name: '广播命令方块输出', category: '聊天', kind: 'boolean', defaultValue: true },
  { id: 'command_blocks_work', name: '启用命令方块', category: '杂项', kind: 'boolean', defaultValue: true },
  { id: 'drowning_damage', name: '溺水伤害', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'elytra_movement_check', name: '启用鞘翅移动检测', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'ender_pearls_vanish_on_death', name: '掷出的末影珍珠在死亡时消失', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'entity_drops', name: '非生物实体掉落', category: '掉落', kind: 'boolean', defaultValue: true },
  { id: 'fall_damage', name: '摔落伤害', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'fire_damage', name: '火焰伤害', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'fire_spread_radius_around_player', name: '火焰蔓延半径', category: '世界更新', kind: 'integer', defaultValue: 128 },
  { id: 'forgive_dead_players', name: '宽恕死亡玩家', category: '生物', kind: 'boolean', defaultValue: true },
  { id: 'freeze_damage', name: '冰冻伤害', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'global_sound_events', name: '全局声音事件', category: '杂项', kind: 'boolean', defaultValue: true },
  { id: 'immediate_respawn', name: '立即重生', category: '玩家', kind: 'boolean', defaultValue: false },
  { id: 'keep_inventory', name: '死亡后保留物品栏', category: '玩家', kind: 'boolean', defaultValue: false },
  { id: 'lava_source_conversion', name: '允许流动熔岩转化为熔岩源', category: '世界更新', kind: 'boolean', defaultValue: false },
  { id: 'limited_crafting', name: '合成需要配方', category: '玩家', kind: 'boolean', defaultValue: false },
  { id: 'locator_bar', name: '启用玩家定位栏', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'log_admin_commands', name: '通告管理员命令', category: '聊天', kind: 'boolean', defaultValue: true },
  { id: 'max_block_modifications', name: '命令修改方块数量限制', category: '杂项', kind: 'integer', defaultValue: 32768 },
  { id: 'max_command_forks', name: '命令上下文数量限制', category: '杂项', kind: 'integer', defaultValue: 65536 },
  { id: 'max_command_sequence_length', name: '命令连锁执行数量限制', category: '杂项', kind: 'integer', defaultValue: 65536 },
  { id: 'max_entity_cramming', name: '实体挤压上限', category: '生物', kind: 'integer', defaultValue: 24 },
  { id: 'max_minecart_speed', name: '矿车最大速度', category: '杂项', kind: 'integer', defaultValue: 8, experimental: true },
  { id: 'max_snow_accumulation_height', name: '积雪厚度', category: '世界更新', kind: 'integer', defaultValue: 1 },
  { id: 'mob_drops', name: '生物战利品掉落', category: '掉落', kind: 'boolean', defaultValue: true },
  { id: 'mob_explosion_drop_decay', name: '在生物爆炸中，一些方块不会掉落战利品', category: '掉落', kind: 'boolean', defaultValue: true },
  { id: 'mob_griefing', name: '允许破坏性生物行为', category: '生物', kind: 'boolean', defaultValue: true },
  { id: 'natural_health_regeneration', name: '生命值自然恢复', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'player_movement_check', name: '启用玩家移动检测', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'players_nether_portal_creative_delay', name: '创造模式下玩家在下界传送门中等待的时间', category: '玩家', kind: 'integer', defaultValue: 0 },
  { id: 'players_nether_portal_default_delay', name: '非创造模式下玩家在下界传送门中等待的时间', category: '玩家', kind: 'integer', defaultValue: 80 },
  { id: 'players_sleeping_percentage', name: '入睡占比', category: '玩家', kind: 'integer', defaultValue: 100 },
  { id: 'projectiles_can_break_blocks', name: '弹射物能否破坏方块', category: '掉落', kind: 'boolean', defaultValue: true },
  { id: 'pvp', name: '启用PvP', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'raids', name: '启用袭击', category: '生物', kind: 'boolean', defaultValue: true },
  { id: 'random_tick_speed', name: '随机刻速率', category: '世界更新', kind: 'integer', defaultValue: 3 },
  { id: 'reduced_debug_info', name: '简化调试信息', category: '杂项', kind: 'boolean', defaultValue: false },
  { id: 'respawn_radius', name: '重生点半径', category: '玩家', kind: 'integer', defaultValue: 10 },
  { id: 'send_command_feedback', name: '发送命令反馈', category: '聊天', kind: 'boolean', defaultValue: true },
  { id: 'show_advancement_messages', name: '进度通知', category: '聊天', kind: 'boolean', defaultValue: true },
  { id: 'show_death_messages', name: '显示死亡消息', category: '聊天', kind: 'boolean', defaultValue: true },
  { id: 'spawn_mobs', name: '生成生物', category: '生成', kind: 'boolean', defaultValue: true },
  { id: 'spawn_monsters', name: '生成怪物', category: '生成', kind: 'boolean', defaultValue: true },
  { id: 'spawn_patrols', name: '生成灾厄巡逻队', category: '生成', kind: 'boolean', defaultValue: true },
  { id: 'spawn_phantoms', name: '生成幻翼', category: '生成', kind: 'boolean', defaultValue: true },
  { id: 'spawn_wandering_traders', name: '生成流浪商人', category: '生成', kind: 'boolean', defaultValue: true },
  { id: 'spawn_wardens', name: '生成监守者', category: '生成', kind: 'boolean', defaultValue: true },
  { id: 'spawner_blocks_work', name: '启用刷怪笼方块', category: '杂项', kind: 'boolean', defaultValue: true },
  { id: 'spectators_generate_chunks', name: '允许旁观者生成地形', category: '玩家', kind: 'boolean', defaultValue: true },
  { id: 'spread_vines', name: '藤蔓蔓延', category: '世界更新', kind: 'boolean', defaultValue: true },
  { id: 'tnt_explodes', name: '允许TNT被点燃并爆炸', category: '杂项', kind: 'boolean', defaultValue: true },
  { id: 'tnt_explosion_drop_decay', name: '在TNT爆炸中，一些方块不会掉落战利品', category: '掉落', kind: 'boolean', defaultValue: false },
  { id: 'universal_anger', name: '无差别愤怒', category: '生物', kind: 'boolean', defaultValue: false },
  { id: 'water_source_conversion', name: '允许流动水转化为水源', category: '世界更新', kind: 'boolean', defaultValue: true },
]);

const BOOLEAN_DISTRACTORS = [
  '0', '1', '2', '3', '4', 'yes', 'no', 'on', 'off', '1.5', 'random', 'always', 'never',
];

const INTEGER_DISTRACTORS = [
  'true', 'false', 'yes', 'no', 'on', 'off', 'fast', 'high', '1.5', '2.5', '0.5',
  'random', 'maximum', 'many',
];

function mark(text) {
  return '`' + text + '`';
}

export default function generateIntro006(rng) {
  const rule = rng.pick(JAVA_GAME_RULES);
  const isBoolean = rule.kind === 'boolean';
  const answerText = isBoolean ? rng.pick(['true', 'false']) : String(rule.defaultValue);
  const wrongPool = isBoolean ? BOOLEAN_DISTRACTORS : INTEGER_DISTRACTORS;
  const distractors = rng.shuffle(wrongPool).slice(0, 3);

  const entries = [
    {
      value: answerText,
      correct: true,
      why: isBoolean
        ? '布尔型游戏规则只接受 `true` 或 `false`，这里给出的是合法布尔值。'
        : '整型游戏规则接受整数；这里给出的是该规则的默认值，属于合法整数。',
    },
    ...distractors.map((value) => ({
      value,
      correct: false,
      why: isBoolean
        ? '布尔型游戏规则只接受 `true` 或 `false`，这里给出的不是布尔值。'
        : '整型游戏规则需要整数，这里给出的不是整数。',
    })),
  ];

  const kindLabel = isBoolean ? '布尔型' : '整型';
  const accepted = isBoolean ? '只接受 `true` 或 `false`' : '接受整型值';
  const ruleNote = rule.experimental ? '该规则标记为仅实验性内容“矿车改进”。' : '';
  const explanation = [
    '在 Java 版中，游戏规则 `' + rule.id + '`（' + rule.name + '）属于“' + rule.category + '”分类，是'
      + kindLabel + '游戏规则，' + accepted + '，默认值为 `' + String(rule.defaultValue) + '`。' + ruleNote,
    '',
    ...entries.map((entry) => `- ${mark(entry.value)}：${entry.correct ? '合法' : '非法'}。${entry.why}`),
  ].join('\n');

  return {
    vars: {
      ruleId: rule.id,
      ruleName: rule.name,
      explanation,
    },
    options: entries.map((entry) => ({ text: mark(entry.value), correct: entry.correct })),
  };
}

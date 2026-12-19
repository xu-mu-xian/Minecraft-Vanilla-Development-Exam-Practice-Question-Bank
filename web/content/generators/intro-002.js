const MODES = ['survival', 'creative', 'adventure', 'spectator'];
const TARGETS = ['@p', '@s', '@a'];

function mark(text) {
  return '`' + text + '`';
}

function buildGamemodeOptions() {
  const valid = [];
  const invalid = [];

  for (const mode of MODES) {
    valid.push({
      text: mark(`gamemode ${mode}`),
      why: '`gamemode` 的语法允许省略目标选择器；这里的游戏模式名也是四种合法名称之一。',
    });
    for (const target of TARGETS) {
      valid.push({
        text: mark(`gamemode ${mode} ${target}`),
        why: '`gamemode` 的语法是模式名后最多接一个目标选择器；这里的模式名与目标选择器都合法。',
      });
    }
  }

  for (const value of [0, 1, 2, 3]) {
    invalid.push({
      text: mark(`gamemode ${value}`),
      why: '数字不是合法的游戏模式名；`gamemode` 只接受 survival、creative、adventure、spectator。',
    });
    for (const target of TARGETS) {
      invalid.push({
        text: mark(`gamemode ${value} ${target}`),
        why: '数字不是合法的游戏模式名；`gamemode` 只接受 survival、creative、adventure、spectator。',
      });
    }
  }

  invalid.push({
    text: mark('gamemode'),
    why: '`gamemode` 缺少必需的游戏模式参数。',
  });
  for (const [mode, first, second] of [
    ['creative', '@p', '@s'],
    ['survival', '@p', '@a'],
    ['adventure', '@s', '@p'],
    ['spectator', '@a', '@p'],
  ]) {
    invalid.push({
      text: mark(`gamemode ${mode} ${first} ${second}`),
      why: '`gamemode` 最多只能接受一个目标选择器，这里多写了目标参数。',
    });
  }

  return { valid, invalid };
}

function buildGameruleOptions() {
  const valid = [];
  const invalid = [];
  const integerRules = {
    randomTickSpeed: [0, 1, 3, 10, 20, 50],
    playersSleepingPercentage: [0, 25, 50, 100],
    maxCommandChainLength: [1, 1000, 65536],
  };
  const booleanRules = ['doDaylightCycle', 'keepInventory', 'doMobSpawning', 'doWeatherCycle'];

  for (const [rule, values] of Object.entries(integerRules)) {
    for (const value of values) {
      valid.push({
        text: mark(`gamerule ${rule} ${value}`),
        why: `\`${rule}\` 是整数型游戏规则，这里给出的是整数；\`gamerule\` 的规则名与值类型相匹配。`,
      });
    }
    for (const value of ['true', 'fast', '1.5']) {
      invalid.push({
        text: mark(`gamerule ${rule} ${value}`),
        why: `\`${rule}\` 需要整数，这里给出的值不是整数。`,
      });
    }
  }

  for (const rule of booleanRules) {
    for (const value of ['true', 'false']) {
      valid.push({
        text: mark(`gamerule ${rule} ${value}`),
        why: `\`${rule}\` 是布尔型游戏规则，只接受 true 或 false，这里写法合法。`,
      });
    }
    for (const value of ['1', '0', 'yes']) {
      invalid.push({
        text: mark(`gamerule ${rule} ${value}`),
        why: `\`${rule}\` 是布尔型游戏规则，只能使用 true 或 false，这里给出的值不是布尔值。`,
      });
    }
  }

  for (const [rule, value, extra] of [
    ['randomTickSpeed', '3', '4'],
    ['keepInventory', 'true', 'false'],
    ['playersSleepingPercentage', '50', '60'],
    ['doDaylightCycle', 'false', 'true'],
    ['maxCommandChainLength', '65536', '1'],
  ]) {
    invalid.push({
      text: mark(`gamerule ${rule} ${value} ${extra}`),
      why: '`gamerule` 一次只接受一个规则和一个值，这里多写了参数。',
    });
  }

  return { valid, invalid };
}

function buildTimeOptions() {
  const valid = [];
  const invalid = [];

  for (const query of ['day', 'daytime', 'gametime']) {
    valid.push({
      text: mark(`time query ${query}`),
      why: '`time query` 后只能使用 day、daytime 或 gametime，这里使用的是合法查询项。',
    });
  }
  for (const preset of ['day', 'noon', 'night', 'midnight']) {
    valid.push({
      text: mark(`time set ${preset}`),
      why: '`time set` 可以直接使用 day、noon、night 或 midnight，这里写法符合语法。',
    });
  }
  for (const value of [0, 1000, 6000, 12000, 18000]) {
    valid.push({
      text: mark(`time set ${value}`),
      why: '`time set` 后也可以直接写整数时间值，这里给出的是整数。',
    });
  }
  for (const value of [1, 20, 100, 1000, 24000]) {
    valid.push({
      text: mark(`time add ${value}`),
      why: '`time add` 后需要整数游戏刻数，这里给出的是整数。',
    });
  }

  for (const preset of ['morning', 'afternoon', 'evening']) {
    invalid.push({
      text: mark(`time set ${preset}`),
      why: '`time set` 的预设值只有 day、noon、night、midnight，或者直接写整数时间值。',
    });
  }
  for (const query of ['time', 'clock', '1000']) {
    invalid.push({
      text: mark(`time query ${query}`),
      why: '`time query` 后只能跟 day、daytime 或 gametime，不能跟这里的参数。',
    });
  }
  for (const value of ['day', 'fast']) {
    invalid.push({
      text: mark(`time add ${value}`),
      why: '`time add` 后需要整数游戏刻数，这里给出的不是整数。',
    });
  }
  invalid.push({
    text: mark('time add'),
    why: '`time add` 缺少必需的游戏刻数。',
  });
  for (const command of ['time add 100 ticks', 'time set 1000 ticks']) {
    invalid.push({
      text: mark(command),
      why: '`time` 的时间参数应写成一个整数游戏刻数，这里多写了一个词。',
    });
  }
  for (const command of ['time set day extra', 'time query daytime extra']) {
    invalid.push({
      text: mark(command),
      why: '`time` 的子命令已经接收了完整参数，这里多出了额外的词。',
    });
  }

  return { valid, invalid };
}

function buildXpOptions() {
  const valid = [];
  const invalid = [];

  for (const target of TARGETS) {
    for (const amount of [1, 5, 10, 30]) {
      valid.push({
        text: mark(`xp add ${target} ${amount}`),
        why: '`xp add` 的数量是整数，单位可以省略，省略时按 points 计。',
      });
    }
    for (const [amount, unit] of [[5, 'points'], [10, 'points'], [2, 'levels'], [3, 'levels']]) {
      valid.push({
        text: mark(`xp add ${target} ${amount} ${unit}`),
        why: '`xp add` 接受整数数量和 points 或 levels 单位，这里写法合法。',
      });
    }
    for (const [amount, unit] of [[10, 'points'], [3, 'levels'], [0, 'points']]) {
      valid.push({
        text: mark(`xp set ${target} ${amount} ${unit}`),
        why: '`xp set` 必须写明整数数量和 points 或 levels 单位，这里写法合法。',
      });
    }
    for (const unit of ['points', 'levels']) {
      valid.push({
        text: mark(`xp query ${target} ${unit}`),
        why: '`xp query` 的查询目标只有 points 或 levels，这里写法合法。',
      });
    }
  }

  for (const command of [
    'xp add @p 1 level',
    'xp add @s 3 level',
    'xp add @p 1.5 points',
    'xp add @p',
    'xp add @p 1 points extra',
    'xp set @p 10',
    'xp set @s 10 points extra',
    'xp query @p level',
    'xp remove @p 1',
    'xp give @p 1',
    'xp add @p fast',
  ]) {
    let why;
    if (command === 'xp add @p') {
      why = '`xp add` 缺少必需的数量参数。';
    } else if (command.includes('1.5')) {
      why = '`xp add` 的数量必须是整数，不能写小数。';
    } else if (command === 'xp set @p 10') {
      why = '`xp set` 必须写明 points 或 levels 单位，不能省略。';
    } else if (command === 'xp remove @p 1' || command === 'xp give @p 1') {
      why = '`xp` 没有这个子命令；可用的是 add、set、query。';
    } else if (command === 'xp add @p fast') {
      why = '`xp add` 的数量必须是整数，这里不是整数。';
    } else if (command.includes('extra')) {
      why = '`xp` 的子命令已经接收了完整参数，这里多出了额外的词。';
    } else {
      why = '`xp` 的单位只能是 points 或 levels，不能写成单数 level。';
    }
    invalid.push({ text: mark(command), why });
  }

  return { valid, invalid };
}

function withMark(entries) {
  return entries.map((entry) => ({ text: mark(entry.text), why: entry.why }));
}

function buildHelpOptions() {
  const valid = withMark([
    { text: 'help', why: '`help` 不带参数时会列出全部可用命令，省略可选参数是合法的。' },
    { text: 'help give', why: '`help ＜command＞` 的 `＜command＞` 是命令名字符串，这里传入 `give` 可以显示它的用法。' },
    { text: 'help tp', why: '`help ＜command＞` 可以接命令名，`tp` 是有效命令名。' },
    { text: 'help execute', why: '`help ＜command＞` 可以接命令名，`execute` 是有效命令名。' },
    { text: 'help scoreboard add', why: 'Java 版的 `＜command＞` 是贪婪字符串，可以继续写出子命令，例如查询 `scoreboard` 的 `add` 用法。' },
    { text: 'help data get', why: '`help` 后可以跟一个命令及其更具体的子命令路径，这里的 `data get` 写法合法。' },
  ]);
  const invalid = withMark([
    { text: 'help page 2', why: '`/help` 的可选参数是命令名，Java 版没有页码参数；`page 2` 并不是有效的帮助用法。' },
    { text: 'help page 1', why: 'Java 版没有 `help ＜page＞` 这种分页参数，不能把数字当作帮助页码。' },
    { text: 'help 1', why: '`/help` 后不是页码；这里的数字不能构成有效的命令名用法。' },
    { text: 'help /give', why: '`help ＜command＞` 中的命令名不带开头的斜杠，应写 `help give`。' },
  ]);
  return { valid, invalid };
}

function buildDatapackOptions() {
  const valid = withMark([
    { text: 'datapack list', why: '`datapack list` 可以省略可选参数，列出全部数据包。' },
    { text: 'datapack list available', why: '`datapack list` 只接受可选的 `available` 或 `enabled`，这里写法合法。' },
    { text: 'datapack list enabled', why: '`datapack list enabled` 列出已启用的数据包，参数合法。' },
    { text: 'datapack enable tutorial_pack', why: '`datapack enable ＜name＞` 只需要数据包名；`tutorial_pack` 是合法的单词形式包名。' },
    { text: 'datapack enable tutorial_pack first', why: '`datapack enable ＜name＞ first` 表示放到最前面，`first` 与 `last` 二选一。' },
    { text: 'datapack enable tutorial_pack last', why: '`datapack enable ＜name＞ last` 表示放到所有包之后，参数位置正确。' },
    { text: 'datapack enable tutorial_pack before other_pack', why: '`datapack enable ＜name＞ before ＜existing＞` 是合法形式，位置关键字后面还应接一个已有的包名。' },
    { text: 'datapack enable tutorial_pack after other_pack', why: '`datapack enable ＜name＞ after ＜existing＞` 是合法形式，参数个数与顺序都正确。' },
    { text: 'datapack enable other_pack first', why: '`other_pack` 同样是合法的单词形式包名，可以放在 `first` 前。' },
    { text: 'datapack disable tutorial_pack', why: '`datapack disable ＜name＞` 只接收一个包名参数。' },
    { text: 'datapack create other_pack OtherPack', why: '`datapack create` 接受编号和描述两个字符串参数；`OtherPack` 是合法的单词形式描述。' },
    { text: 'datapack create tutorial_pack TutorialPack', why: '`datapack create` 的描述也可以是单个不带空格的词，参数完整。' },
  ]);
  const invalid = withMark([
    { text: 'datapack list all', why: '`datapack list` 的可选参数只有 `available` 或 `enabled`，没有 `all`。' },
    { text: 'datapack list enabled available', why: '`datapack list` 最多只接一个列表范围参数，这里多写了一个。' },
    { text: 'datapack enable', why: '`datapack enable` 缺少必需的数据包名。' },
    { text: 'datapack enable tutorial_pack first last', why: '`first` 与 `last` 是互斥的位置参数，不能同时出现。' },
    { text: 'datapack enable tutorial_pack before', why: '使用 `before` 或 `after` 时必须再给出一个已有的数据包名。' },
    { text: 'datapack enable before tutorial_pack', why: '位置关键字放在包名后面，正确形式是 `datapack enable ＜name＞ before ＜existing＞`。' },
    { text: 'datapack enable tutorial_pack between other_pack', why: '数据包顺序关键字只有 `first`、`last`、`before` 和 `after`，没有 `between`。' },
    { text: 'datapack disable', why: '`datapack disable` 缺少必需的数据包名。' },
    { text: 'datapack disable tutorial_pack other_pack', why: '`datapack disable` 一次只能禁用一个数据包，这里多写了包名。' },
    { text: 'datapack create tutorial_pack', why: '`datapack create` 需要同时给出数据包编号和描述，这里缺少描述。' },
    { text: 'datapack create tutorial_pack TutorialPack extra', why: '`datapack create ＜id＞ ＜description＞` 只接收编号和描述，这里多出了参数。' },
  ]);
  return { valid, invalid };
}

function buildPublishOptions() {
  const valid = withMark([
    { text: 'publish', why: '`publish` 的两个参数都可省略，直接执行是合法形式。' },
    { text: 'publish true', why: '`publish [＜allowCommands＞] [＜port＞]` 可以只给出是否允许命令的布尔值。' },
    { text: 'publish false', why: '`allowCommands` 接受 `true` 或 `false`，这里只给出第一个可选参数。' },
    { text: 'publish true 25565', why: '`publish ＜allowCommands＞ ＜port＞` 依次接收布尔值和端口整数，这里两者都合法。' },
    { text: 'publish false 25565', why: '`allowCommands` 为 `false`、端口为 `25565`，参数类型与顺序正确。' },
    { text: 'publish true 0', why: '端口可以是 0 到 65535 的整数，`0` 也是合法端口值。' },
    { text: 'publish true 65535', why: '端口 `65535` 位于允许范围的闭区间端点上。' },
    { text: 'publish false 12345', why: '`publish` 接受布尔值后跟一个端口整数，`12345` 在 0 到 65535 之间。' },
  ]);
  const invalid = withMark([
    { text: 'publish 25565', why: '`publish` 的第一个参数是 `allowCommands` 布尔值，不是端口；不能只写端口数字。' },
    { text: 'publish 1 25565', why: '`allowCommands` 只能写 `true` 或 `false`，`1` 不是布尔值。' },
    { text: 'publish 0 25565', why: '`allowCommands` 只能写 `true` 或 `false`，`0` 不是布尔值。' },
    { text: 'publish yes 25565', why: '`allowCommands` 只接受 `true` 或 `false`，不接受 `yes`。' },
    { text: 'publish true 65536', why: '端口必须在 0 到 65535 之间，`65536` 超出了上限。' },
    { text: 'publish true -1', why: '端口必须在 0 到 65535 之间，负数不是合法端口。' },
    { text: 'publish true 25565 extra', why: '`publish` 只有 `allowCommands` 和 `port` 两个可选参数，这里多写了一个参数。' },
    { text: 'publish creative 25565', why: '26.3 的 `publish` 没有游戏模式参数，第一个参数只能是布尔值。' },
  ]);
  return { valid, invalid };
}

function buildTickOptions() {
  const valid = withMark([
    { text: 'tick query', why: '`tick query` 查询当前刻状态和目标刻率，不需要额外参数。' },
    { text: 'tick rate 20', why: '`tick rate ＜rate＞` 接受 1.0 到 10000.0 的数值，`20` 合法。' },
    { text: 'tick rate 1.5', why: '目标刻率可以是小数，`1.5` 位于允许范围内。' },
    { text: 'tick rate 10000', why: '`10000` 是目标刻率允许范围的上限。' },
    { text: 'tick freeze', why: '`tick freeze` 是冻结游戏刻的完整子命令。' },
    { text: 'tick unfreeze', why: '`tick unfreeze` 是解冻游戏刻的完整子命令。' },
    { text: 'tick step', why: '`tick step [＜time＞]` 的时间可省略，不写参数时默认步进 1 刻。' },
    { text: 'tick step 20', why: '`tick step` 的时间可以是不带单位的游戏刻数，`20` 不少于 1 游戏刻。' },
    { text: 'tick step 1s', why: '`tick step` 的时间参数支持 `s` 单位，`1s` 等于 20 游戏刻。' },
    { text: 'tick step 5t', why: '`t` 是游戏刻单位，`tick step 5t` 符合时间参数语法。' },
    { text: 'tick step .5d', why: '时间参数可以带 `d` 单位并使用小数，`.5d` 等于 12000 游戏刻，合法。' },
    { text: 'tick step stop', why: '`tick step stop` 是停止当前步进并重新冻结的完整形式。' },
    { text: 'tick sprint', why: '`tick sprint [＜time＞]` 的时间可省略，直接写 `tick sprint` 合法。' },
    { text: 'tick sprint 100', why: '`tick sprint` 的时间写法与 `tick step` 相同，不带单位的 `100` 合法。' },
    { text: 'tick sprint 2s', why: '`tick sprint` 接受带 `s` 单位的时间，`2s` 合法。' },
    { text: 'tick sprint stop', why: '`tick sprint stop` 是停止冲刺并恢复之前刻状态的完整形式。' },
  ]);
  const invalid = withMark([
    { text: 'tick rate 0', why: '`tick rate` 的目标刻率必须在 1.0 到 10000.0 之间，`0` 不在范围内。' },
    { text: 'tick rate 10001', why: '目标刻率最大为 10000.0，`10001` 超出了上限。' },
    { text: 'tick rate 20t', why: '`tick rate` 的 `＜rate＞` 是纯数值，不接受时间单位后缀。' },
    { text: 'tick rate fast', why: '`tick rate` 需要 1.0 到 10000.0 的数值，`fast` 不是数值。' },
    { text: 'tick rate', why: '`tick rate` 缺少必需的 `＜rate＞` 数值。' },
    { text: 'tick rate 20 30', why: '`tick rate` 只接收一个目标刻率数值，这里多写了一个参数。' },
    { text: 'tick step 0', why: '`tick step` 的时间不能少于 1 游戏刻，`0` 不合法。' },
    { text: 'tick step .5t', why: '`tick step` 的时间换算后不能少于 1 游戏刻，`.5t` 小于下限。' },
    { text: 'tick step 10 ticks', why: '时间参数的单位只能是 `t`、`s` 或 `d`，不能写成单词 `ticks`。' },
    { text: 'tick sprint 0', why: '`tick sprint` 的时间同样不能少于 1 游戏刻，`0` 不合法。' },
    { text: 'tick step stop extra', why: '`tick step stop` 已经是完整形式，后面不能再接参数。' },
    { text: 'tick pause', why: '`/tick` 没有 `pause` 子命令；暂停用 `tick freeze`。' },
    { text: 'tick resume', why: '`/tick` 没有 `resume` 子命令；恢复用 `tick unfreeze`。' },
    { text: 'tick stop', why: '`/tick` 没有单独的 `stop` 子命令；停止步进或冲刺要用 `tick step stop` 或 `tick sprint stop`。' },
  ]);
  return { valid, invalid };
}

function buildDifficultyOptions() {
  const valid = withMark([
    { text: 'difficulty', why: 'Java 版 `difficulty` 可以不写参数，用来查询当前难度。' },
    { text: 'difficulty peaceful', why: '`peaceful` 是 Java 版 `/difficulty` 接受的四个难度名之一。' },
    { text: 'difficulty easy', why: '`easy` 是合法的难度名称。' },
    { text: 'difficulty normal', why: '`normal` 是合法的难度名称。' },
    { text: 'difficulty hard', why: '`hard` 是合法的难度名称。' },
  ]);
  const invalid = withMark([
    { text: 'difficulty 0', why: 'Java 版 `/difficulty` 只接受难度名称，不接受数字；数字形式是基岩版的写法。' },
    { text: 'difficulty 1', why: 'Java 版 `/difficulty` 的难度名不能写成数字 `1`。' },
    { text: 'difficulty 2', why: 'Java 版 `/difficulty` 的难度名不能写成数字 `2`。' },
    { text: 'difficulty 3', why: 'Java 版 `/difficulty` 的难度名不能写成数字 `3`。' },
    { text: 'difficulty p', why: 'Java 版 `/difficulty` 不接受单字母缩写，`p` 是基岩版写法之一。' },
    { text: 'difficulty e', why: 'Java 版 `/difficulty` 不接受缩写 `e`，应写完整名称。' },
    { text: 'difficulty n', why: 'Java 版 `/difficulty` 不接受缩写 `n`，应写完整名称。' },
    { text: 'difficulty h', why: 'Java 版 `/difficulty` 不接受缩写 `h`，应写完整名称。' },
    { text: 'difficulty medium', why: '难度名称中没有 `medium`，普通难度对应的名称是 `normal`。' },
    { text: 'difficulty hard extra', why: '`difficulty` 最多只接受一个难度名参数，这里多写了一个参数。' },
  ]);
  return { valid, invalid };
}

function buildDefaultGamemodeOptions() {
  const valid = withMark(MODES.map((mode) => ({
    text: `defaultgamemode ${mode}`,
    why: `\`defaultgamemode ＜gamemode＞\` 接受四种游戏模式名之一，\`${mode}\` 是合法的默认模式。`,
  })));
  const invalid = withMark([
    ...['0', '1', '2', '3'].map((value) => ({
      text: `defaultgamemode ${value}`,
      why: '`defaultgamemode` 的 `＜gamemode＞` 必须是四个英文模式名之一，不能写数字。',
    })),
    { text: 'defaultgamemode', why: '`defaultgamemode` 缺少必需的游戏模式参数。' },
    { text: 'defaultgamemode survival Alex', why: '`defaultgamemode` 只接受游戏模式，不像 `gamemode` 那样还能接目标玩家。' },
    { text: 'defaultgamemode creative @s', why: '`defaultgamemode` 的参数表里没有目标选择器，多写了第二个参数。' },
    { text: 'defaultgamemode hardcore', why: '`hardcore` 不是有效游戏模式名；四种合法值是 survival、creative、adventure、spectator。' },
    { text: 'defaultgamemode spectator extra', why: '`defaultgamemode` 一次只接受一个游戏模式参数，这里多出了参数。' },
  ]);
  return { valid, invalid };
}

function buildSpectateOptions() {
  const valid = withMark([
    { text: 'spectate', why: '`spectate` 可以不带参数，表示停止旁观并回到自身视角。' },
    { text: 'spectate @s', why: '`spectate ＜target＞` 只给目标时默认由执行者旁观，`@s` 是单一实体选择器。' },
    { text: 'spectate @p', why: '`spectate ＜target＞ [＜player＞]` 的 `＜target＞` 必须是单一实体，`@p` 符合要求。' },
    { text: 'spectate Alex', why: '`spectate` 的 `＜target＞` 可以是玩家名，给出一个目标并省略执行者参数是合法的。' },
    { text: 'spectate @e[type=pig,limit=1]', why: '`@e[type=pig,limit=1]` 是单一实体选择器，可以作为 `spectate` 的目标。' },
    { text: 'spectate Alex @p', why: '`spectate ＜target＞ ＜player＞` 依次接收被旁观的实体和旁观的玩家，`Alex` 与 `@p` 都符合类型要求。' },
    { text: 'spectate @e[type=pig,limit=1] @p', why: '目标选择器带有 `limit=1`，是单一实体；第二个参数是单一玩家选择器，合法。' },
    { text: 'spectate Notch @s', why: '`spectate` 可以指定玩家名作为目标，再用 `@s` 指定执行者为旁观的玩家。' },
  ]);
  const invalid = withMark([
    { text: 'spectate @a', why: '`spectate` 的 `＜target＞` 必须是单一实体，`@a` 会选择多名玩家，不合法。' },
    { text: 'spectate @e', why: '`@e` 不是单一实体选择器，不能作为 `spectate` 的目标。' },
    { text: 'spectate @p @a', why: '第二个参数 `＜player＞` 必须是单一玩家，`@a` 会选择多名玩家。' },
    { text: 'spectate @p @e[type=player]', why: '旁观的 `＜player＞` 必须是单一玩家选择器，裸 `@e` 不限定单人。' },
    { text: 'spectate @p[limit=2]', why: '`spectate` 的 `＜target＞` 必须限制为一个实体，`limit=2` 不合法。' },
    { text: 'spectate Alex @p extra', why: '`spectate` 最多接收目标和旁观玩家两个参数，这里多写了一个。' },
    { text: 'spectate @p @s @a', why: '`spectate` 没有第三个参数，这里多写了参数且最后一个是多目标选择器。' },
  ]);
  return { valid, invalid };
}

const FAMILIES = [
  { name: 'gamemode', ...buildGamemodeOptions() },
  { name: 'gamerule', ...buildGameruleOptions() },
  { name: 'time', ...buildTimeOptions() },
  { name: 'xp', ...buildXpOptions() },
  { name: 'help', ...buildHelpOptions() },
  { name: 'datapack', ...buildDatapackOptions() },
  { name: 'publish', ...buildPublishOptions() },
  { name: 'tick', ...buildTickOptions() },
  { name: 'difficulty', ...buildDifficultyOptions() },
  { name: 'defaultgamemode', ...buildDefaultGamemodeOptions() },
  { name: 'spectate', ...buildSpectateOptions() },
];

export default function generateIntro002(rng) {
  const askInvalid = rng.next() < 0.5;
  const errorPhrase = askInvalid ? '有语法错误' : '无语法错误';
  const chosenFamilies = rng.shuffle(FAMILIES).slice(0, 4);
  const answerFamily = rng.pick(chosenFamilies);

  const entries = chosenFamilies.map((family) => {
    const isAnswer = family === answerFamily;
    const shouldBeValid = isAnswer ? !askInvalid : askInvalid;
    const chosen = rng.pick(shouldBeValid ? family.valid : family.invalid);
    return {
      text: chosen.text,
      correct: isAnswer,
      isValid: shouldBeValid,
      why: chosen.why,
    };
  });

  const explanation = [
    askInvalid ? '题干要求选出有语法错误的命令。' : '题干要求选出没有语法错误的命令。',
    '',
    ...entries.map((entry) => `- ${entry.text}：${entry.isValid ? '语法正确' : '语法错误'}。${entry.why}`),
  ].join('\n');

  return {
    vars: { errorPhrase, explanation },
    options: entries.map((entry) => ({ text: entry.text, correct: entry.correct })),
  };
}

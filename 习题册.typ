#import "模板.typ": *
#show: template-style
#theme.update(blue)
#let theme_basic = blue

#outline(title:"目  录",indent: 2em)

= 绪论
+ 下列命名空间ID中书写*无语法问题*的是
  #auto-choices(
    [`minecraft:Stone`],
    [`minecraft/texture:block/stone`],
    [`stone:minecraft`],
    [`minecraft:block:stone`]
  )
+ 下列命令中*有语法错误*的是
  #auto-choices(
    `gamemode 1`,
    `gamerule randomTickSpeed 0`,
    `time query day`,
    `xp add @p 1`
  )
+ 为获取菜单按钮点击的声音文件，在散列资源文件中查找得到的对应字段如下所示：
  #codebox("\"minecraft/sounds/random/click.ogg\": {\"hash\":\"3455ca942556c7d5eac7dd5e458e7fb3bad564c9\",\"size\": 5468}")
  则该声音文件的地址为
  #auto-choices(
    `.minecraft\assets\minecraft\sounds\random\click.ogg`,
    `.minecraft\assets\objects\34\click.ogg`,
    `.minecraft\assets\objects\34\3455ca942556c7d5eac7dd5e458e7fb3bad564c9`,
    `.minecraft\assets\indexes\34\3455ca942556c7d5eac7dd5e458e7fb3bad564c9`
  )
+ 在一张自定义冒险地图中，玩家位于(120,75,38)，而有命令需要在(300,80,300)执行，为了使该命令能顺利执行，客户端的渲染距离至少应调整为
  #auto-choices(11, 14, 16, 20)
+ 某个资源包中文件 `splashes.txt` 的所有内容如下：
  #codefile(
    lang: "txt",
    title: "splashes.txt",
    "\\n"
  )
  则游戏中所有能出现的闪烁标语为
  #auto-choices(
    "一条内容为空的闪烁标语",
    "两条内容为空的闪烁标语",
    "一条有换行但内容为空的闪烁标语",
    [一条文本为 `\n` 的闪烁标语]
  )
+ 游戏规则 `max_command_sequence_length` 接受的值可以是
  #auto-choices(`true`, `38916`, `-12837`, `yes`)
+ 下列服务器命令中对服务器玩家进行处理的同时不能给予一定理由的是
  #auto-choices(`/pardon`, `/ban`, `/ban-ip`, `/kick`)
+ 一个玩家的渲染距离被设置为15，为了使被渲染的区域内的区块均为强加载区块，其模拟距离应至少被设为
  #auto-choices(15, 16, 17, 18)
+ 下列命令*无法*由命令方块执行的是
  #auto-choices(`/kill`, `/kick`, `/setworldspawn`, `/help`)
+ 下列命令仅限于多人游戏的是
  #auto-choices(`/debug`, `/seed`, `/team`, `/stop`)
+ 下列有关扁平化的说法正确的是

  I. 扁平化删除了所有的Damage值；

  II. 扁平化前已有方块状态这一概念；

  III. 扁平化前已部分启用了英文ID；

  IV. 英文ID的出现标志着扁平化的开始。
  #auto-choices("I、II", "II、III", "III、IV", "II、IV")
+ 在如图所示的区域中，部分区块的加载等级已给出，不存在其他影响加载等级的因素，则区块$A$的加载等级为 <introduction:load_level>
  #question_figure(
    question: [@introduction:load_level],
    image("图片/加载等级.png", width: 10em)
  )
  #auto-choices(30, 31, 32, 33)
+ 默认游戏刻率下无延迟卡顿的情况下MSPT的值
  #auto-choices("不小于50", "小于50", "大于50", "不大于50")
+ 数据包中路径为 `minecraft\tags\function\tick.json` 的标签所用的指定方式为
  #auto-choices(`minecraft:tick`, `minecraft:function:tick`, `#minecraft:tick`, `#minecraft:function:tick`)
+ 下列有关多人游戏命令的说法正确的是

  I. 命令 `/publish` 不能用在服务器中；

  II. 设置玩家最长挂机时间为5分钟的命令为 `/setidletimeout 5`；

  III. 白名单一旦开启，则只有在白名单上的玩家才能加入游戏；

  IV. 因违规使用第三方插件而封禁玩家Alex的命令可以是 `/kick Alex 违规使用第三方插件`。
  #auto-choices("I、II、III", "I、II、IV", "I、III、IV", "II、III、IV")
+ 关于以下命令的说法正确的是
  #codebox("tick rate 50")
  #auto-choices("该命令可以在单人游戏的函数中执行", "该命令会使游戏步进50游戏刻", "命令执行后MSPT值可以大于20", "命令执行后TPS会固定为50")
+ 下列命令中需要权限等级最低的是
  #auto-choices(`/weather`, `/kill`, `/kick`, `/help`)
+ Realms的实质是
  #auto-choices("专用服务器", "物理客户端", "内置服务器", "物理服务端")
+ 当TPS为33、游戏规则 `random_tick_speed` 为16时，理想状态下一个区块3秒内由随机刻选中的方块总数为
  #auto-choices(176, 1584, 25344, 38016)
+ 以下关于 `server.properties` 部分属性项的解释错误的是
  #auto-choices(
    [`simulation-distance` ——模拟距离],
    [`resource-pack` ——服务器指定资源包的URI],
    [`force-gamemode` ——玩家在服务器中仅能以该游戏模式游玩],
    [`motd` ——服务器名称，显示于服务器列表中]
  )
+ 专用服务器中，能使用 `/seed` 而不能使用 `/kick` 的管理员的权限等级是
  #auto-choices(4, 3, 2, 1)
+ 下列属于实体的个数是

  I. 掉落的物品；II. 物品展示框；III. 火；IV. 方块展示实体
  #auto-choices(1, 2, 3, 4)
+ 下列命名空间ID无效的是
  #auto-choices(`main`, `cpp/main`, `main:cpp`, `cpp/main:main`)
+ 下列命令所需权限等级与其他三者不同的一项是
  #auto-choices(`/stop`, `/save-on`, `/transfer`, `/publish`)
+ 下列说法正确的条数为

  I. 所有的仅适用于多人游戏的命令都需要大于2的权限等级

  II. 在聊天栏中可输入的命令字符数小于命令方块的最大字符数

  III. 在创建世界时禁用命令意味着所有命令在这个存档中均不可用

  IV. 生存模式的玩家在启用命令的存档中无法打开命令方块，也无法使用命令
  #auto-choices(1, 2, 3, 4)
+ 设置服务器最长挂机时间为10分钟时使用以下的命令：
  #codebox("setidletimeout <time>")
  则参数 `<time>` 可用的值为
  #auto-choices(`10`, `600`, `600s`, `1200`)
+ 一块告示牌使用的文本组件中使用了点击事件，则要执行命令内的 `@s` 指的是
  #auto-choices("告示牌", "点击告示牌的玩家", "距离告示牌最近的玩家", "不指向任何实体")
+ 进行扁平化的版本为
  #auto-choices("1.9", "1.11", "1.13", "1.16")
+ 命令 `/op` 赋予玩家的管理员权限等级为
  #auto-choices(2, 3, 4, [由 `server.properties` 决定])
+ 一个世界仅有一名位于$(170,85,40)$的玩家，其渲染距离和模拟距离均为5，则以下属于强加载区块的是
  #auto-choices($[5,-1]$, $[7,2]$, $[10,9]$, $[4,6]$)
+ 下列命令所需权限等级与其他三项不同的是
  #auto-choices(`/list`, `/jfr`, `/help`, `/me`)
+ 玩家游玩某服务器时发现画面很流畅，而与世界中的方块或实体互动时，总是要过一段时间游戏才有反应，则此时出现的情况是：
  #auto-choices(
    "掉帧",
    "掉刻",
    "掉帧和掉刻同时发生",
    "显示器刷新率过低"
  )
+ 对于在单人游戏中制作并运行正常的数据包函数，要使其能在专用服务器中正常运行，则 `server.properties` 下列属性不可行的是
  #auto-choices(
    `function-permission-level=1`,
    `function-permission-level=2`,
    `function-permission-level=3`,
    `function-permission-level=4`
  )
+ 在下面的命令中，类型为贪婪词组的参数是
  #codebox("say Hello World!")
  #auto-choices("无", `World!`,`Hello`,`Hello World!`)
+ 下列上下文中拥有的权限等级最大者为
  #auto-choices("命令方块矿车", "单人游戏中开启命令的生存模式玩家", [在 `server.properties` 中定义 `function-permission-level` 值为3的函数], "未开启命令的单人游戏中在文本组件内触发点击事件的玩家")
+ 下列与资源路径 `tne/minecraft` 指向的注册项一致的是
  #auto-choices(`tne`, `minecraft`, `tne:minecraft`, `minecraft:tne/minecraft`)
+ 默认游戏刻率下8.7秒最多包含的游戏刻数为
  #auto-choices(87, 174, 261, 435)
+ 下列命令中仅适用于服务器的有 #blank 个。

  I. `/jfr`；II. `/kick`；III. `/perf`；IV. `/list`
  #auto-choices(0, 1, 2, 3)
+ 下列参数可以使用目标选择器的是
  #auto-choices(
    [`ban-ip <target> [reason]` 中的 `<target>`],
    [`pardon-ip <target>` 中的 `<target>`],
    [`whitelist remove <targets>` 中的 `<targets>`],
    [`save-all [flush]` 中的 `[flush]`]
  )
+ 在下列命令中，需要在命令名后面书写其他参数的是
  #auto-choices(`/seed`, `/stop`, `/banlist`, `/reload`)
+ 下列服务器地址写法无误的是
  #auto-choices(`255 255 255 255:65536`, `10b.10b.10b.10b:10b`, `192.168.132.123:25565`, `192;168;132;123:1000`)
+ 在权限等级为2的情况下，下列何种情况判定命令执行失败？
  #auto-choices(
    [在命令方块内执行命令 `/testfor @e[type=sheep]`],
    [在聊天栏执行命令 `/data get entity @s`],
    [游戏中不存在任何标记时执行命令 `/execute as @e[type=marker] run data remove @s data.test`],
    [执行命令 `/clear @e[type=villager]`]
  )
  _一个数据包内的文件结构如下所示，据此回答第@introduction:tne_namespaced_id_1 \~@introduction:tne_namespaced_id_2 题。_
  #tree(
    (0, [#icon("folder") *data*]),
    (1, [#icon("folder") *tne*]),
    (2, [#icon("folder") *function*]),
    (3, [#icon("folder") *chair*]),
    (4, [#icon("mcfunction") *main.mcfunction*]),
    (2, [#icon("folder") *tags*]),
    (3, [#icon("folder") *function*]),
    (4, [#icon("json") *tick.json*])
  )
+ 函数 `data\tne\function\chair\main.mcfunction` 的命名空间ID为 <introduction:tne_namespaced_id_1>
  #auto-choices(`main`, `chair/main`, `tne:main`, `tne:chair/main`)
+ 函数标签 `data\tne\tags\function\tick.json` 的命名空间ID为 <introduction:tne_namespaced_id_2>
  #auto-choices(`#tick`, `#tne:tick`, `#function/tick`, [`#tne:function/tick`#h(1em)])
+ 在局域网多人游戏中负责运行该世界游戏逻辑的服务器是
  #auto-choices("主机的专用服务器", "主机的内置服务器", "访客各自的专用服务器", "访客各自的内置服务器")
+ 下列命令没有语法错误的是
  #auto-choices(
    `ban 12.169.7.5`,
    `pardon Waterman12345 您的账号已解封`,
    `save-all flush`,
    `transfer 192.168.0.0 65535 Mu_xian`
  )
+ 在游戏刻率为40的情况下步进5gt需要的命令可以是
  #auto-choices(
    `tick step 5`,
    `tick sprint 5`,
    `tick step 10`,
    `tick sprint 10`
  )
+ 下列游戏资源可以由数据驱动的个数为

  I. 物品；II. 画的种类	；III. 生物群系；IV. 物品堆叠组件
  #auto-choices(1, 2, 3, 4)
+ 下列命令中仅限多人模式且无法在命令方块中执行的是
  #auto-choices(`/stop`, `/tick`, `/kick`, `/debug`)
+ 下列游戏规则所需的值不是布尔值的是
  #auto-choices(`command_block_output`, `mob_explosion_drop_decay`, `max_entity_cramming`, `universal_anger`)
+ 游戏中某一时刻MSPT的值为70，若由命令 `/tick` 修改的游戏刻频率为10，此时的TPS可能为何值？
  #auto-choices("可能小于10", "固定为10", "在10至14之间（含）", "可能大于14")
+ 在同一游戏刻内服务端下列计算流程的顺序为

  I. 调用 `#tick` 内的函数；II. 执行 `/schedule` 所调用的函数；III. 计算下界的方块实体；IV. 计算主世界的实体
  #auto-choices("I、II、III、IV", "I、III、II、IV", "II、III、IV、I", "I、II、IV、III")
  _一个玩家打开了调试屏幕，如图所示，据此回答第@introduction:debug_screen_1 \~@introduction:debug_screen_2 题。_
  #question_figure(
    question: [@introduction:debug_screen_1 \~@introduction:debug_screen_2],
    image("图片/调试屏幕.png")
  )
+ 关于图示调试信息说法*错误*的是 <introduction:debug_screen_1>
  #auto-choices(
    "游戏版本为24w33a，原版",
    "这是一个单人游戏，是否开放至局域网未知",
    "当前渲染的区块数量为196，渲染的实体有3个",
    "当前客户端接收了16个封包，发送了23个封包"
  )
+ 调试屏幕中与游戏刻、帧有关的说法*错误*的是 <introduction:debug_screen_2>
  #auto-choices(
    "当前客户端渲染的帧率为每秒120帧",
    "实际MSPT并未达到维持当前刻率允许的MSPT上限",
    "若仍需维持当前TPS而更改游戏刻率，则游戏刻率最大应为25",
    "当前的游戏运行较为流畅"
  )
+ 下列有关未启用命令的局域网游戏说法错误的是
  #auto-choices(
    [若创建世界时允许命令，则局域网世界所有者可用使用 `/kick`],
    [若创建世界时未启用命令，则局域网世界所有者无法使用 `/op`],
    [若创建世界时允许命令，则局域网世界非所有者无法使用 `/seed`],
    [若创建世界时未启用命令，则局域网世界非所有者无法使用 `/give`]
  )
+ 当TPS为8时，16 gt的时长为
  #auto-choices("2 s", "3 s", "3.75 s", "128 s")
  _如图所示，一个世界中有P1、P2两个玩家，其中P1为世界所有者。已知P1的渲染距离为5，模拟距离为4；P2的渲染距离为4，模拟距离为6。据此回答第@introduction:players_load_integrated_server \~@introduction:players_load_dedicated_server 题。_
  #question_figure(
    question: [@introduction:players_load_integrated_server \~@introduction:players_load_dedicated_server],
    image("图片/双玩家加载等级.png", width: 15em)
  )
+ 若该世界为内置服务器世界，则区块C的加载类型为 <introduction:players_load_integrated_server>
  #auto-choices("强加载", "弱加载", "其他类型", "无法确定")
+ 若该世界为专用服务器世界，则区块C的加载类型为 <introduction:players_load_dedicated_server>
  #auto-choices("强加载", "弱加载", "其他类型", "无法确定")
+ 下列有关命令 `/publish` 的说法正确的条数为

  I. 命令 `/publish` 所需的权限等级为4；

  II. 在关闭命令的单人游戏中无法使用 `/publish` 对局域网开放；

  III. 已对局域网开放的、允许命令的单人游戏无法再使用`/publish`。
  #auto-choices(0, 1, 2, 3)
+ 下列命令中没有语法错误的是
  #auto-choices(
    `/time add -100t`,
    `/difficulty hardcore`,
    `/xp add @s -12`,
    `/banlist`
  )
+ 已知有A、B、C、D四个玩家依次进入服务器，其中A、C、D位于主世界，B位于下界。在同一游戏刻内，表中各进度触发的先后顺序为
  #general-table(
    caption: "",
    columns: 5,
    header: ([玩家], [A], [B], [C], [D]),
    [玩家受到伤害], [I], [II], [III], [IV],
    [玩家物品栏改变], [V], [VI], [VII], [VIII]
  )
  #auto-choices(
    [I$arrow.r$V$arrow.r$II$arrow.r$VI$arrow.r$III$arrow.r$VII$arrow.r$IV$arrow.r$VIII],
    [I$arrow.r$II$arrow.r$III$arrow.r$IV$arrow.r$V$arrow.r$VI$arrow.r$VII$arrow.r$VIII],
    [I$arrow.r$V$arrow.r$III$arrow.r$VII$arrow.r$IV$arrow.r$VIII$arrow.r$II$arrow.r$VI],
    [I$arrow.r$III$arrow.r$IV$arrow.r$II$arrow.r$V$arrow.r$VII$arrow.r$VIII$arrow.r$VI]
  )
+ 写出下列命名空间ID指向的包内容的文件路径：
  + 进度 `minecraft:story/obtain_armor.json`；
  + 模型 `minecraft:item/diamond_hoe`；
  + 方块标签 `#custom:test/minerable`；
  + 生物群系标签 `#the_backrooms:the_complex`。
+ 编写一个版本号为101.1的数据包元数据文件，使之屏蔽原版的所有配方。
+ 编写一个数据包的元数据，要求数据包适配从1.21（版本号48）至26.2（版本号107.1）的所有版本。
+ 填空：
  + 当TPS为25时，50 gt$=$ #blank s$=$ #blank（保留六位有效数字）d。
  + 当TPS为10时，7 h 45 min 25 s 100 ms$=$ #blank gt$=$ #blank rt$=$ #blank（保留六位有效数字）d。
  + 已知740 gt实际时长为14 s 800 ms，在此期间没有掉刻，则MSPT的最大值可以为 #blank 。
  + 游戏刻率设为50时，若游戏没有出现掉刻，则MSPT的最大值可以为 #blank；若MSPT的值为40，则30 gt为 #blank 游戏日，实际时长为 #blank s #blank ms。
+ 某玩家位于区块$[33,22]$，要使区块$[45,10]$为强加载区块，则渲染距离和模拟距离的要求的值范围是什么？
+ 指出下列情况的命令执行者和命令执行位置：
  + 玩家点击聊天栏中出现的具有点击事件的文本；
  + 玩家在聊天栏中输入命令放置了一个控制台内有命令的命令方块，该命令方块执行控制台内的命令；
  + 在服务器控制台中执行 `/execute` 命令。
+ 以服务器管理员的名义写出下列命令：
  + 封禁 `tititi` 和 `wwwwww` 两位玩家。
  + 将上述两位玩家解封。
  + 将玩家 `tititi` 以“蓄意破坏他人建筑”的理由踢出服务器；
  + 设置最长挂机时间为180秒。
+ 已知一个局域网世界所有者位于区块$[17,39]$，他的渲染距离为17，模拟距离为15。另有一名访客位于区块$[−1,2]$，他客户端上的渲染距离和模拟距离为16。则区块$[10,20]$的加载等级和计算等级分别为多少？
+ 回答以下和 `/tick` 有关的问题：
  + 命令 `/tick` 能否在命令方块内执行？为什么？
  + 阐述以下命令的作用，并指出执行这条命令的限制：`/tick step`。
  + 现执行以下的命令：`/tick rate 40`。在不发生掉刻的情况下，MSPT的最大值为多少？若此时游戏规则 `random_tick_speed` 的值为5，则一个区段在10秒内执行随机刻的方块个数为多少（被选取多次的同一方块重复计算）？
+ 按要求写出下列命令：
  + 设置默认游戏模式为冒险模式；
  + 将游戏难度设为困难；
  + 使玩家 `Mu_xian` 旁观 `Waterman54321` 的视角；
  + 将当前玩家的游戏模式改为创造模式。
+ 回答下列与内置服务器有关的问题：
  + 阐述单人游戏对局域网开放的方式。若玩家不在同一局域网内，在不使用专用服务器的前提下可通过什么方式进行联机？
  + 局域网世界所有者在世界中添加的数据包和资源包是否对其他玩家有效？为什么？
  + 局域网世界所有者设置的渲染距离和模拟距离和访客的渲染距离和模拟距离有什么联系？
+ 对于一个专用服务器，要求设置启用白名单、禁用出生点保护、服务器渲染距离为15、模拟距离设为16、默认游戏模式为生存模式。试编写 `server.properties` 的相应属性项。
+ 在一个专用服务器世界内有两个玩家分别位于坐标$(175,88,-322)$和$(203,90,-275)$。该服务器 `view-distance` 的值为16，`simulation-distance` 的值为15。
  + 判断区块$[8,-10]$是否为强加载区块。
  + 计算此情况下强加载区块需要满足的条件。

= 坐标
+ 下列坐标格式在运行过程中有效的是
  #auto-choices(`~2 ^3 3`, `-2 4 ^3`, `~3 ~-2 ~`, `^6 ^ ~6`)
+ 坐标$(17,70,32)$大致位于$(-14,70,55)$的 #blank 方向。
  #auto-choices("东南", "东北", "西南", "西北")
+ 俯仰角和偏航角的增大方向分别为
  #auto-choices("从上到下；俯视顺时针", "从上到下；俯视逆时针", "从下到上；俯视顺时针", "从下到上；俯视逆时针")
+ 出于某种需要，现生成一个标记并使该标记的俯仰角固定为9.6，偏航角以每秒1度的速度每游戏刻连续均匀增大。将此标记以 `@n[type=marker,tag=perspective]` 选定，需要高频运行的命令为 <perspective>
  #codebox("execute as @n[type=marker,tag=perspective] at @s run rotate @s <yaw> 9.6")
  在游戏刻速率为默认值的情况下，`<yaw>` 处应填入的内容为
  #auto-choices(
    [`^1`],
    [`^0.05`],
    [`~1`],
    [`~0.05`]
  )
+ 某玩家用命令
  #codebox("/spawnpoint @s 124 74 166 56 19")
  设置自己的出生点，随后又使用命令
  #codebox("/setworldspawn 214 80 214 -45 45")
  设置世界出生点，若该玩家死亡，则其重生的位置为
  #auto-choices($(124,74,166)$, $(166,56,19)$, $(214,80,214)$, $(214,-45,45)$)
+ 下列命令中执行失败的是
  #auto-choices(
    `spawnpoint ~ ~ ~`,
    `clone 1 11 110 2 22 120 1 15 115`,
    `tp @s ~ ~ ~ facing @p`,
    `worldborder center 1.1 1.1`
  ) 
+ 命令 `/tp 45 67.1 72.4` 传送的实际坐标为
  #auto-choices(`45.0 67.0 72.0`, `44.5 67.0 72.5`, `45.5 67.1 72.4`, `45.5 67.1 72.9`)
+ 南偏东$25 degree$对应的偏航角参数为
  #auto-choices(25, -25, 75, -75)
+ 将当前玩家传送至$(0.0,0.0,0.0)$，并使其视线对准坐标$(3.0,7.0,0.0)$所需的命令可以是
  #auto-choices(
    `tp 0.0 0.0 0.0 3.0 7.0 0.0`,
    `tp 0.0 0.0 0.0 facing 3 7 0`,
    `tp @s 0.0 0.0 0.0 facing 3.0 7.0 0.0`,
    `execute anchored eyes run tp @s 0.0 0.0 0.0 facing 3.0 7.0 0.0`
  )
+ 下列属于无效坐标参数的是
  #auto-choices(`^1 ^2 ^3`, `~7 4 ~-6`, `4 ^2 3`, `16 16 16`)
+ 假设命令 `/forceload add 2154 -609 2163 -595` 作用的区域周围没有其他降低加载等级的因素，则下列哪个区块中的命令方块不会运行？
  #auto-choices($[135,-39]$, $[134,-38]$, $[134,-39]$, $[133,-40]$)
+ 若命令执行位置为$(914,-4,845)$，则相对坐标 `-42 78 -94` 对应的绝对坐标为
  #auto-choices($(956,74,939)$, $(872,74,939)$, $(956,74,751)$, $(872,74,751)$)
+ 一个拥有标签 `MX` 的玩家位于坐标$(98,57,-124)$，以另一个玩家$A$为执行者执行命令
  #codebox("tp @s ~ ~ ~ facing entity @p[tag=MX] eyes")
  则该玩家$A$眼睛朝向的实际坐标为
  #auto-choices($(98, 57, -124)$, $(98, 58.62, -124)$, $(98, 59.62, -124)$, $(98, 60.24, -124)$)
+ 不使用着色器，在一些冒险地图中使客户端画面边框变红可以使用命令
  #auto-choices(`/datapack`, `/spectate`, `/worldborder`, `/particle`)
+ 下列有关 `/spawnpoint` 和 `/setworldspawn` 的说法正确的是
  #auto-choices(
    [`/spawnpoint` 可以使用浮点数坐标],
    [`/setworldspawn` 可以使用浮点数坐标],
    [`/spawnpoint` 可以设置重生时的朝向],
    [`/setworldspawn` 无法设置出生时的朝向]
  )
+ 相对于玩家右手边10格的局部坐标为
  #auto-choices(`^ ^ ^10`, `^10 ^ ^`, `^ ^ ^-10`, `^-10 ^ ^`)
+ 在下图中，方块坐标为$(0,0,0)$的方块为 <pos:block_pos_000>
  #question_figure(
    question: [@pos:block_pos_000],
    image("图片/方块坐标000.png", width: 10em)
  )
+ 命令
  #codebox("fill ~-3 9 ~ ~6 18 ~2 sea_lantern hollow")
  占用的命令修改方块数量为
  #auto-choices(500, 300, 236, 192)
+ 以下关于命令 `/setblock ~-3.7 ~2.9 ~9.4 air destroy` 的说法*错误*的条数是

  I. 若该命令在位于$(0,80,-9)$的命令方块中执行，则空气会被放置在$(-3,82,0)$

  II. 若该命令由位于$(7.6,65,10.8)$的玩家执行，则空气会被放置在$(4,67,20)$

  III. 若被替换的位置原本是一个石头，则空气被放置会掉落一个实体物品石头
  #auto-choices(0, 1, 2, 3)
+ 俯视$30 degree$对应的的俯仰角参数为
  #auto-choices(`30`, `-30`, `60`, `120`)
+ 使命令 `/fill 133 50 90 155 75 80 stone outline` 成功执行所要求的 `max_block_modifications` 最小值为
  #auto-choices(594, 2042, 4536, 6578)
+ 一个实体的偏航角为 `-80`，俯仰角为 `-24`，则对于该实体而言，`/rotate @s ~-225 ~-135` 旋转到的目标偏航角和俯仰角分别为
  #auto-choices([55；$-69$], [$-125$；111], [55；111], "参数无效")
+ 命令 `/tp ~ ~5 ~` 会让命令执行者向 #blank 方移动。
  #auto-choices("上", "下", "东", "南")
+ 命令 `/clone` 的 `masked` 模式为
  #auto-choices("移动源区域至目标区域", "仅复制源区域中的非空气方块", "复制无重叠部分的源区域和目标区域", "在源区域中选定需要被复制的方块")
+ 对于一个方块坐标为$(9,56,77)$、朝向为东的命令方块，其控制台内坐标 `^3.3 ^5 ^3.3` 所指的绝对坐标为
  #auto-choices($(12.3, 61.0, 80.3)$, $(12.8, 61.5, 80.8)$, $(5.7, 61.0, 73.7)$, $(12.8, 61.5, 74.2)$)
+ 在下图中，三维坐标参数 `-20 71 4.5` 所指的点为 <pos:3vec>
  #question_figure(
    question: [@pos:3vec],
    image("图片/三维坐标点.png", width: 14em)
  )
+ 已知基准点为三维坐标$(-41.875, 75.53939, 61.809)$，则用相对坐标 `~-10.7 ~-8.9 ~28.6` 表示的方块坐标为
  #auto-choices($(-52,66,90)$, $(-53,66,90)$, $(-52,66,89)$, $(-53,66,89)$)
+ “色盲派对”是常见的服务器小游戏：在一块平台上会有不同颜色的方块，每轮都会给出一种颜色的方块，倒计时结束时，不是该颜色的方块就会消失，届时位于上面的玩家就会掉入虚空。假如游戏平台位于$(0,0,0)$和$(31,0,31)$之间，平台上会出现棕、红、橙、黄、黄绿、绿、青、淡蓝、蓝、紫、品红、粉红这几种颜色的混凝土。假如一轮游戏中不是红色混凝土的方块都会消失，尝试实现这个效果。
+ 设计一系列命令，用海晶灯（`sea_lantern`）从执行位置起向东南上方生成一个$16 times 20 times 16$的长方体棱，棱内的其他方块保留原样。
+ 围绕执行位置水平生成一圈交互实体，交互实体离中心点的距离均为2格，相邻交互实体与中心点连线的夹角为$30 degree$，因此一共需要生成12个交互实体。
  + 尝试直接手动计算坐标以生成这些交互实体；
  + 尝试利用执行位置上的辅助标记以生成这些交互实体。
+ 一个建筑群将某一个结构单位以10（$x$方向）$times 8$（$z$方向）的规模重复格状排列，一个结构单位大小为10（$x$方向）$times 7$（$y$方向）$times 6$（$z$方向），相邻结构单位之间间隔1格。现以完成一个结构单位的建造，应用 `/clone` 将该结构单位向$x$和$z$正方向复制以形成建筑群，执行位置为该结构单位的西北下角方块。
  + 将该结构单位向$z$正方向复制一个所需的命令为何？
  + 执行 (1) 的命令后，将2个结构单位一起向$z$正方向复制从而得到4个已排列的结构单位，写出将2个结构单位一起向$z$正方向复制的命令，并判断该命令是否需要修改游戏规则 `max_block_modifications` 的默认值。
  + 根据 (2) 的思路，在 (1)、(2) 的基础上，完成该结构群的复制，写出可行的命令链。

= UUID与目标选择器
+ 可用于选择获得过黑曜石的玩家的目标选择器为
  #auto-choices(
    `@a[item=obsidian]`,
    `@a[advancements={story/form_obsidian=true}]`,
    `@a[nbt={Inventory:[{id:"minecraft:obsidian"}]}]`,
    "无法通过目标选择器完成"
  )

= NBT格式
  _命令存储 `minecraft:game` 存储了如图所示的二维数组：_
  #tree(
    (0, [#icon("nbt-compound") 根标签]),
    (1, [#icon("nbt-list") *scores*]),
    (2, [#icon("nbt-int_array") `[ I; 23, -47, 0, 198 ]`]),
    (2, [#icon("nbt-int_array") `[ I; 9, 18, -3, -12 ]`]),
    (2, [#icon("nbt-int_array") `[ I; -67, 5, -300, 0 ]`])
  )
  _现需要将其中所有的数据按行列地址存储为记分板分数，为此建立三个记分项 `[row.0]`、`[row.1]` 和 `[row.2]`，并使用假名 `#column0`、`#column1`、`#column2`、`#column3` 以存储分数。存储使用的其中一条命令为：_
  #codebox("execute store result score <score> run data get storage minecraft:game scores[2][1]")
  _据此回答第@nbt:row_column_1 \~ @nbt:row_column_2 题。_
+ 该命令存储的分数为 <nbt:row_column_1>
  #auto-choices(5, -47, -3, 9)
+ 命令中参数 `<score>` 应为 <nbt:row_column_2>
  #auto-choices(
    `#column2 row.1`,
    `#column1 row.2`,
    `#column0 row.1`,
    `#column1 row.0`
  )

= 文本组件与聊天类型
+ 以下转义序列或变量在语言 `.json` 文件中使用后无法在本地化文本中显示对应操作的是
  #auto-choices(
    [`\n` ——换行],
    [`%s` ——译文变量],
    [`\u0001` ——码位为U0001的字符],
    [`%1%s` ——第1个译文变量]
  )
+ 与下面的文本组件输出文本格式相同的格式化代码可以是
  #codebox[["",{"text":"1","color":"red"}," | ",{"text":"2","color":"gold"}," | ",{"text":"3","color":"yellow"}," | ",{"text":"4","color":"green"}]"]
  #auto-choices(
    `§c1§f | §62§f | §e3§f | §a4`,
    `§c1§r | §62§r | §e3§r | §a4`,
    `§r1§c | §r2§6 | §r3§e | §r4`,
    `§c1 §r|§6 2 §r|§e 3 §r|§a 4`
  )
+ 默认情况下命令 `/say @e` 的效果是
  #auto-choices(
    [命令执行者说 #text_component("@e",shadow-offset: (0.1em, -0.25em))],
    [命令执行者说出所有实体的名字],
    [所有实体说执行者的名字],
    [没有任何返回内容]
  )
+ 使用默认聊天类型在聊天栏中返回不带任何其他文本的 #text_component("* * *")，具体的操作办法可以是
  #auto-choices(
    [在命令方块中输入命令 `/say * * *`],
    [在命令方块中输入命令 `/tell * * *`],
    [在命名为 #text_component("*",shadow-offset: (0.1em, -0.25em)) 的命令方块中输入命令 `/me`],
    [在命名为 #text_component("*",shadow-offset: (0.1em, -0.25em)) 的命令方块中输入命令 `/me *`]
  )
+ 使用游戏默认的聊天类型返回下列要求的文本，其中命令执行者为处于队伍 `[Red]` 的玩家 `Mu_xian`。
  + #text_component("[Mu_xian] Datapack is loaded.")
  + #text_component("* Mu_xian 正在编写数据包")
  + #text_component(text(gray)[#skew(ax:-12deg,"你瞧瞧地对Waterman54321说：我正在编写数据包。")])
  + #text_component("-> [Red] <Mu_xian> Datapack is loaded.")

= 存档格式
+ 使用命令让B骑乘A，下列有关说法正确的是
  #auto-choices(
    [需要的命令为 `/ride A mount B`],
    [实体A不能为玩家],
    [实体B不能为展示实体],
    [要成功执行命令 `/ride`，实体B可以正在骑乘其他实体]
  )
+ 已知当前玩家的经验值总量为102，将此玩家的经验值提升到该等级的最大经验值所需的命令为
  #auto-choices(`xp add @s 9 points`, `xp set @s 102 points`, `xp add @s 1 levels`, `xp set @s 22 points`)
+ 制作地图的过程中需要设计一个书架触发事件，点击如图所示的白框位置即可触发机关，该机关是一个交互实体，其大小与书架上该纹理书本的像素完全贴合。则交互实体数据 #icon("nbt-float") `height` 字段的值应为
  #figure(
    caption: "",
    image("图片/书架交互实体.png", width: 6em)
  )
  #auto-choices(
    [`0.125f`],
    [`0.25f`],
    [`0.3125f`],
    [`5f`]
  )
+ 由于生成错误，末地维度内的$(15,77,15)$处产生了巨量的盔甲架使得游戏崩溃，现需要在存档文件中将这些盔甲架全部删除，则需要使用的文件及其资源路径为
  #auto-choices(
    [`<存档名称>\dimensions\minecraft\the_end\data\minecraft\region\r.0.0.mca`],
    [`<存档名称>\dimensions\minecraft\the_end\data\minecraft\entities\r.0.0.mca`],
    [`<存档名称>\dimensions\minecraft\the_end\region\r.0.0.mca`],
    [`<存档名称>\dimensions\minecraft\the_end\entities\r.0.0.mca`]
  )
+ 将展示实体在渲染上同时沿$x$、$y$和$z$轴镜像需要的仿射变换矩阵为
  #auto-choices(
    box(inset:(y:0.5em),$display(mat(-1,0,0,0;0,1,0,0;0,0,-1,0;0,0,0,-1))$),
    box(inset:(y:0.5em),$display(mat(-1,0,0,0;0,-1,0,0;0,0,-1,0;0,0,0,-1))$),
    box(inset:(y:0.5em),$display(mat(-1,0,0,0;0,-1,0,0;0,0,-1,0;0,0,0,1))$),
    box(inset:(y:0.5em),$display(mat(-1,0,0,0;0,-1,0,0;0,0,1,0;0,0,0,-1))$)
  )
+ 将命令执行者的经验值变为112点所需的命令可以是
  #auto-choices(
    `xp set @s 112 points`,
    `xp set @s 112 levels`,
    `xp set @s 8 levels`,
    `xp set @s 6 levels`
  )
+ 按要求写出下列命令：
  + 生成范围在0和9之间（含）的随机数；
  + 为当前玩家手上的物品附魔锋利V；
  + 给予玩家红石中继器（`minecraft:repeater`）的配方；
  + 使当前玩家骑乘最近的牛；
  + 将天气设为雷暴天气。
+ 尝试获取当前玩家的经验值总量，并将此数据存储于命令存储 `io` 的字段 `temp`。
+ 赋予当前玩家总量为12345的经验值，试设计需要的命令。
+ 冒险地图中的密码门有很多种设计思路。有地图作者根据1.20后未涂蜡告示牌可以随时编辑内容的特性，设计了一套基于诡异木告示牌（`minecraft:warped_sign`）的密码验证系统。告示牌正面的原始内容如下图所示，所有内容颜色均为白色，当玩家在告示牌第二行输入特定的文本后，判断该文本是否符合设定的密码。该告示牌位于$(-173,65,242)$，类型为墙上，朝向为北。
  #figure(
    caption: "",
    image("图片/告示牌密码门.png", width: 10em)
  )
  + 用命令在指定位置放置该告示牌。
  + 该密码被设置为 `X294jM2d3Ps0`，若密码输入正确，用命令将该告示牌的第二行文本替换为绿色的#text_component(text(green)[密码正确])，
+ 一个玩家在快照24w06a中使用风弹时，游戏立刻崩溃，相应崩溃日志的部分内容如下所示：
  #codefile(
    lang: "txt",
    title: ".minecraft/crash-reports/crash-2024-02-08_21.59.18-server.txt",
    read("文件/crash-reports/crash-2024-02-08_21.59.18-server.txt")
  )
  提出可行的解决办法。

= 记分板
+ 现需要在一张小游戏地图中建立一个记分板系统，使之在侧边栏显示所有玩家当前在记分项 `[defeat]` 上的分数，一旦分数达到11，则将显示的分数改为 `⚐`（Unicode码U2690），则以下所需命令中<command>应有的内容为
  #codebox("execute as @a if score @s defeat matches 11.. run <command>")
  #auto-choices(
    `scoreboard objectives modify defeat numberformat fixed "\u2690"`,
    `scoreboard objectives modify defeat numberformat styled "\u2690"`,
    `scoreboard players display numberformat @s defeat fixed "\u2690"`,
    `scoreboard players display numberformat @s defeat styled "\u2690"`
  )
+ 用函数设计一套秒表，将时间以 `时 : 分 : 秒` 的格式输出在所有玩家的快捷栏上方标题。。

= 命令/execute
+ 对于该命令执行结果的说法正确的是
  #codebox("execute as @a
  if predicate disease:van_door_tip
  unless entity @e[type=text_display,tag=tip.van_door]
  as @n[type=interaction,tag=van_door_interactable]
  at @s
  run function disease:story/0.load/van_door/main")
  #auto-choices(
    [如果谓词 `disease:van_door_tip` 对所有玩家都未通过，则命令执行失败],
    [如果存在拥有标签 `tip.van_door` 的文本展示实体，则命令执行中断],
    [如果不存在拥有标签 `van_door_interactable` 的交互实体，则命令执行失败],
    [如果函数 `disease:story/0.load/van_door/main` 不存在，则命令执行结果为Void]
  )
+ 若原先存在2个标记，执行下面的命令后，标记的总数为：
  #codebox("execute as @e[type=marker] as @e[type=marker] as @e[type=marker] run summon marker")
  #auto-choices(8, 10, 256, 1806)
+ 以下子命令无法创建新分支的是
  #auto-choices(`summon`, `at`, `positioned`, `rotated`)
+ 对所有拥有狗的玩家输出聊天栏文本：#text_component([#text(fill:green)[[提示]] 你可以通过狗尾巴的角度判断它的生命值])。
+ 统计当前服务器内的游戏人数，把结果存入记分项。
+ 对于两个有标签 `swap` 的玩家，交换他们的位置。

= 纹理
+ 出于制作地图的需要，一些自定义的物品纹理需要位于特定的文件夹内，有一个动态纹理的路径为 `assets\minecraft\textures\custom\may.png`，这是一个$16 times 128$大小的纹理。因特殊需要，纹理动画的帧需要从下往上读取，每帧动画应为边长16的正方形、持续2游戏刻。
  + 编写对应的 `may.png.mcmeta` 文件。
  + 为使该位置的纹理能被读取，`assets\minecraft\atlases` 路径下需要修改的文件是哪一个？需要修改的内容是什么？

= 模型
+ 有一张$24 times 24$像素的纹理，某一个模型体素面需要使用第6行从左到右整行像素，则该体素面 `uv` 字段的值应为
  #auto-choices(`[0, 5, 24, 6]`, `[0, 3.33333, 16, 4]`, `[0, 0.20833, 1, 0.25]`, `[0, 7.5, 24, 9]`)
+ 对于一个最大堆叠数量为64的钻石物品堆叠，若堆叠数量大于9，则使用物品模型 `minecraft:item/more_diamonds`；若堆叠数大于31，使用模型 `minecraft:item/even_more_diamonds`。在相应的映射文件中，当字段 #icon("nbt-float") `scale` 值为1、#icon("nbt-bool") `normalize` 为 `true` 时，列表 `entries` 内以下阈值与映射对应关系正确的是
  #general-table(
    caption: "",
    columns: (auto, auto, auto),
    [选项], text(black)[`model`], text(black)[`threshold`],
    [A], [`minecraft:item/more_diamonds`], [`0.140625`],
    [B], [`minecraft:item/more_diamonds`], [`10`],
    [C], [`minecraft:item/even_more_diamonds`], [`0.5`],
    [D], [`minecraft:item/even_more_diamonds`], [`31`]
  )
+ 原版模型 `minecraft:block/cube` 的内容如下，它是游戏中标准大小方块的父模型：
  #codefile(
    lang: "json",
    title: "assets > minecraft > models > block > cube.json",
    read("文件/models/block/cube.json")
  )
  现要求所有的标准方块模型沿水平方向往东北斜对角方向平移1格，则上述模型中字段 `to` 的值应改为
  #auto-choices(
    `[ 16, 16, 16 ]`,
    `[ 0, 16, 32 ]`,
    `[ 32, 16, 16 ]`,
    `[ 16, 16, -16 ]`
  )
+ 红石粉的模型使用 `multipart` 方式组合方块状态，一个模型使用如下所示的条件：
  #codefile(
    lang: "json",
    title: "",
    read("文件/blockstates/redstone_wire.json")
  )
  则下列能够匹配这个模型的红石粉方块状态是
  #general-table(
    caption: "",
    columns: (auto, auto, auto, auto, auto, auto),
    [选项], text(black)[`power`], text(black)[`east`], text(black)[`west`], text(black)[`north`], text(black)[`south`],
    [A], [`0`], [`none`], [`none`], [`up`], [`side`],
    [B], [`8`], [`side`], [`up`], [`none`], [`none`],
    [C], [`14`], [`up`], [`none`], [`side`], [`up`],
    [D], [`10`], [`none`], [`side`], [`up`], [`none`]
  )
+ 为某冒险地图制作专用资源包时，将红砂岩楼梯的模型做成了桌子，当它与橡木木板搭建成左图所示的结构后，应用资源包，得到的渲染情况如右图所示。简述这种现象形成的原因。
  #sub-figure(
    caption: "",
    [#image("图片/cullface左.png", height: 6em)],
    [#image("图片/cullface右.png", height: 6em)]
  )

= 字体
  _出于特殊需要，一个字符Ue000需要使用GNU Unifont字体，该字体被存储于 #icon("file") `assets\minecraft\font\special.zip\e000.hex` 中。#icon("file") `e000.hex` 的内容如下，据此回答第@font:hex_font_1 \~ @font:hex_font_3 题。_
+ 该自定义字体 `.json` 文件内 `hex_file` 字段的值应为 <font:hex_font_1>
  #auto-choices(
    `"minecraft:special"`,
    `"minecraft:e000"`,
    `"minecraft:e000.hex"`,
    `"minecraft:special\e000"`
  )
+ 此GNU Unifont字体的像素宽度为
  #auto-choices(64, 32, 16, 8)
+ 使用该字体的Ue000字符从上往下第6行像素的字形为 <font:hex_font_3>
  #auto-choices(`00011000`, `0000001111000000`, `00100100`, `0000110000110000`)
+ 某玩家想在文本展示实体中变换不同的字符以实现动画效果，因此他定义了一个位图字体`minecraft:arrows`，内容如下：
  #codefile(
    lang: "json",
    title: "assets > minecraft > font > arrows.json",
    read("文件/font/arrows.json")
  )
  字体实际使用的码位为U+E000至U+E013。应用后预期的效果是一个滚动向上的箭头，位图 `minecraft:font/arrows.png` 如图所示：
  #figure(
    caption: "",
    image("图片/位图字体箭头.png", width: 12em)
  )
  + 补全字体文件中的 `chars` 字段。
  + 用 `@e[type=text_display,tag=arrows]` 指代文本展示实体，尝试用命令实现动画中U+E001代表的一帧。
  + 实际应用后，字符U+E003至U+E008的显示总是较其他字符有所偏移、无法对齐，尝试分析可能的原因。

= 声音
+ 文件 `assets\minecraft\sounds.json` 定义了一个声音事件：
  #codefile(
    lang: "json",
    title: "assets\minecraft\sounds.json",
    read("文件/声音事件/1.json")
  )
  则该声音事件的命名空间ID为
  #auto-choices(
    [`minecraft:music/title`], [`custom:title.main`], [`minecraft:custom:title.main`], [该声音事件不合法]
  )
+ 制作恐怖冒险地图时，需要为玩家播放洞穴环境音效 `minecraft:ambient.cave`，现编写了以下命令：
  #codebox("playsound minecraft:ambient.cave player @a 0 0 0 5 1")
  + 为使该声音能被玩家听到，作者需要提醒玩家在选项音乐和声音中需要打开哪一类别的声音？
  + 出于设计需要，在音量衰减率默认的情况下玩家位于$(-699,-43,57)$时也需要听到此声音，先判断命令设置的参数是否合适？若不合适，可以如何修改？
  + 现在对该命令做进一步修改：使得玩家无论在地图的什么位置都能听到此音效播放。写出修改后可行的命令。

= 函数
+ 以下函数的运行结果为：
  #codefile(
    lang: "txt",
    title: "",
    "tellraw @a \"\\\\\"\\
\\\\\"
\\\""
  )
  #auto-choices(
    [返回不带换行的文本 `\\"\\\"\`],
    [返回带换行的文本 `\"\"\`],
    [返回不带换行的文本 `\"\\"\`],
    [没有运行结果]
  )
+ 世界中存在10个标记，且函数 `cpp:marker` 中命令的连锁执行数量为5，则此命令执行时：
  #codebox("execute as @e[type=marker] at @s run function cpp:marker")
  连锁执行命令的数量为
  #auto-choices(52, 62, 70, 80)
+ 有一套函数的内容如下所示：
  #codefile(
    lang: "mcfunction",
    title: "data > minecraft > function > main.mcfunction",
    "execute if score #player i matches 12.. run return run function minecraft:rank_high
execute if score #player i matches ..5 run return 0
return run function minecraft:rank_medium"
  )
  #codefile(
    lang: "mcfunction",
    title: "data > minecraft > function > rank_high.mcfunction",
    "scoreboard players add #player i 6
function minecraft:rank_medium
scoreboard players remove #player i 3
return run scoreboard players get #player i"
  )
  #codefile(
    lang: "mcfunction",
    title: "data > minecraft > function > rank_medium.mcfunction",
    "scoreboard players set #2 i 2
scoreboard players operation #player i /= #2 i
return run scoreboard players get #player i"
  )
  + 若 `#player` 在 `[i]` 上的初始分数为15，计算函数 `minecraft:main` 返回值。
  + 简述 `#player` 在 `[i]` 上的初始分数与函数 `minecraft:main` 返回值的关系。

= 谓词
+ 

= 进度
+ 一个进度仅使用了一个触发器为 `minecraft:tick` 的准则，此进度达成后，奖励内容是一个函数，其命名空间ID为 `minecraft:reload`。函数中含有撤销该进度的命令，则该进度的触发情况可能为

  I. 若游戏刻速率为10，则进度每秒触发10次。

  II. 若游戏刻被冻结，则进度在冻结期间不会触发。

  III. 若游戏刻步进40刻，则进度在步进时会触发40次。

  IV. 若游戏刻忽略速率快进执行，则快进期间进度每秒仍触发20次。
  #auto-choices(
    "III、IV",
    "I、III",
    "I、II、III",
    "I、II、IV"
  )
+ 一个恶魂刷怪蛋拥有以下的组件数据：
  #codebox("{
  \"minecraft:item_model\":\"minecraft:elevator_screen\",
  \"minecraft:item_name\":<name>,
  \"minecraft:entity_data\":{
    id:\"minecraft:item_display\",
    Item:{
      id:\"minecraft:jigsaw\",
      components:{
        \"minecraft:item_model\":\"minecraft:elevator_screen\"
      }
    },
    Tags:[\"decorations\",\"elevator_screen\"]
  },
  \"minecraft:custom_data\":\"{decorations:true}\"
}")
  + 为使该物品的名称显示为翻译文本 `item.minecraft:elevator_screen`，补全 `<name>`。
  + 现需要编写进度检测玩家使用了该刷怪蛋，判断依据是物品的 `custom_data`，尝试编写此进度。

= 配方
+ 一个自定义配方的输出物品是一个使用物品模型 `custom:apple` 的金苹果，则相应配方 `.json` 文件中 `result` 字段内的 `components` 值为
  #auto-choices(
    `{"custom_model_data":"custom:apple"}`,
    `{"item_model":"custom:apple"}`,
    `[custom_model_data="custom:apple"]`,
    `[item_model="custom:apple"]`
  )

= 魔咒
+ 一个魔咒使用如下所示的魔咒效果组件：
  #codefile(
    lang: "json",
    title: "",
    read("文件/enchantment/value_effect.json")
  )
  尝试为这个魔咒所属的原版模组编写Wiki以描述这个魔咒的行为。

= 杂项游戏内容定义格式
+ 数据包的下列文件中需要匹配资源包中相应文件的内容有：

  I. 盔甲纹饰；II. 狼的种类；III. 唱片机曲目；IV. 旗帜图案
  #auto-choices(
    "I、II、III、IV", "I、II、IV", "I、III、IV", "II、III、IV"
  )
+ 在原版数据包中与命令 `/time set night` 等效的命令可以是
  #auto-choices(
    `/time set 12000`,
    `/time query night`,
    `/time set 13000`,
    `/time add 13000`
  )
+ 将游戏时间调整至下一月相周期的相同时间所需的命令可以是
  #auto-choices(
    `time set 192000`,
    `time add 8d`,
    `time add 9600s`,
    `time add 160`
  )
+ 一份CTM地图定义了新的伤害类型 `redemption:curse`，这种伤害由地图中名为 `???` 的幻术师发射的箭造成，伤害量总是会随着游戏难度而发生变化，饥饿消耗度为2，死亡消息使用翻译文本 `death.attack.curse`。
  + 使用命令作用11点该伤害至当前玩家，伤害实际来源的幻术师为附近的一个幻术师。
  + 编写这个伤害类型定义文件。
+ 对于默认情况下的命令 `/time set noon`。
  + 写出这条命令的等效命令；
  + 写出关闭游戏内时间流逝的命令；
  + 在游戏内时间流逝被关闭的情况下，使用命令 `/time query day`，则返回的结果数值为何？

= 自定义世界生成
+ 对于数据包文件 `data\minecraft\structure\forest_house.nbt` 所存储的结构，将其放置在$(0,0,0)$所需的命令为
  #auto-choices(
    `place feature minecraft:forest_house 0 0 0`,
    `place jigsaw minecraft:forest_house 1 0 0 0`,
    `place template minecraft:forest_house 1 0 0 0`,
    `place structure minecraft:forest_house 0 0 0`
  )
+ 下列说法与自定义世界生成各文件种类的引用关系有关，其中错误的一项是
  #auto-choices(
    "噪声可以被密度函数引用",
    "密度函数可以被噪声设置引用",
    "雕刻器可以被生物群系引用",
    "噪声设置可以被维度类型引用"
  )
+ 在结构方块的加载模式中与应用旋转 `180`、翻转 `↑↓` 变换后结构的位置、方向一致的变换是
  #auto-choices(
    [不作任何变换],
    [旋转 `270`、翻转 `←→`],
    [旋转 `0`、翻转 `←→`],
    [旋转 `90`、不翻转]
  )
+ 自定义世界生成是一个容易产生错误的模块，在不使用任何外部插件、Mods的情况下某个使用了自定义世界生成的存档出现了“安全模式”错误导致玩家无法进入该存档，查看游戏日志得到如下的部分内容：
  #codefile(
    lang: "txt",
    title: "",
    read("文件/logs/自定义世界生成.txt")
  )
  试分析出现“安全模式”错误的原因。
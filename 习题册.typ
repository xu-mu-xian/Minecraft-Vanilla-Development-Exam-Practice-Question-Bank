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
+ 下列服务器命令中对服务器玩家进行处理的同时不能给予一定理由的是
  #auto-choices(`/pardon`, `/ban`, `/ban-ip`, `/kick`)
+ 编写一个版本号为101.1的数据包元数据文件，使之屏蔽原版的所有配方。

= 坐标
+ 出于某种需要，现生成一个标记并使该标记的俯仰角固定为9.6，偏航角以每秒1度的速度增大。将此标记以 `@n[type=marker,tag=perspective]` 选定，需要高频运行的命令为 <perspective>
  #codebox("execute as @n[type=marker,tag=perspective] at @s run rotate @s <yaw> 9.6")
  在游戏刻速率为默认值的情况下，`<yaw>` 处应填入的内容为
  #auto-choices(
    [`^1`],
    [`^0.05`],
    [`~1`],
    [`~0.05`]
  )
+ “色盲派对”是常见的服务器小游戏：在一块平台上会有不同颜色的方块，每轮都会给出一种颜色的方块，倒计时结束时，不是该颜色的方块就会消失，届时位于上面的玩家就会掉入虚空。假如游戏平台位于$(0,0,0)$和$(31,0,31)$之间，平台上会出现棕、红、橙、黄、黄绿、绿、青、淡蓝、蓝、紫、品红、粉红这几种颜色的混凝土。假如一轮游戏中不是红色混凝土的方块都会消失，尝试实现这个效果。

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

= 文本组件
+ 以下转义序列或变量在语言 `.json` 文件中使用后无法在本地化文本中显示对应操作的是
  #auto-choices(
    [`\n` ——换行],
    [`%s` ——译文变量],
    [`\u0001` ——码位为U0001的字符],
    [`%1%s` ——第1个译文变量]
  )

= 存档格式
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
+ 冒险地图中的密码门有很多种设计思路。有地图作者根据1.20后未涂蜡告示牌可以随时编辑内容的特性，设计了一套基于诡异木告示牌（`minecraft:warped_sign`）的密码验证系统。告示牌正面的原始内容如下图所示，所有内容颜色均为白色，当玩家在告示牌第二行输入特定的文本后，判断该文本是否符合设定的密码。该告示牌位于$(-173,65,242)$，类型为墙上，朝向为北。
  #figure(
    caption: "",
    image("图片/告示牌密码门.png", width: 10em)
  )
  + 用命令在指定位置放置该告示牌。
  + 该密码被设置为 `X294jM2d3Ps0`，若密码输入正确，用命令将该告示牌的第二行文本替换为绿色的#text_component(text(green)[密码正确])，

= 记分板
+ 现需要在一张小游戏地图中建立一个记分板系统，使之在侧边栏显示所有玩家当前在记分项 `[defeat]` 上的分数，一旦分数达到11，则将显示的分数改为 `⚐`（Unicode码U2690），则以下所需命令中<command>应有的内容为
  #codebox("execute as @a if score @s defeat matches 11.. run <command>")
  #auto-choices(
    `scoreboard objectives modify defeat numberformat fixed "\u2690"`,
    `scoreboard objectives modify defeat numberformat styled "\u2690"`,
    `scoreboard players display numberformat @s defeat fixed "\u2690"`,
    `scoreboard players display numberformat @s defeat styled "\u2690"`
  )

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
+ 对所有拥有狗的玩家输出聊天栏文本：#text_component([#text(fill:green)[[提示]] 你可以通过狗尾巴的角度判断它的生命值])。
+ 统计当前服务器内的游戏人数，把结果存入记分项。

= 模型
+ 对于一个最大堆叠数量为64的钻石物品堆叠，若堆叠数量大于9，则使用物品模型 `minecraft:item/more_diamonds`；若堆叠数大于31，使用模型 `minecraft:item/even_more_diamonds`。在相应的映射文件中，当字段 #icon("nbt-float") `scale` 值为1、#icon("nbt-bool") `normalize` 为 `true` 时，列表 `entries` 内以下阈值与映射对应关系正确的是
  #general-table(
    caption: "",
    colspan: 3,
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
+ 一份CTM地图定义了新的伤害类型 `redemption:curse`，这种伤害由地图中名为 `???` 的幻术师发射的箭造成，伤害量总是会随着游戏难度而发生变化，饥饿消耗度为2，死亡消息使用翻译文本 `death.attack.curse`。
  + 使用命令作用11点该伤害至当前玩家，伤害实际来源的幻术师为附近的一个幻术师。
  + 编写这个伤害类型定义文件。

= 自定义世界生成
+ 对于数据包文件 `data\minecraft\structure\forest_house.nbt` 所存储的结构，将其放置在$(0,0,0)$所需的命令为
  #auto-choices(
    `place feature minecraft:forest_house 0 0 0`,
    `place jigsaw minecraft:forest_house 1 0 0 0`,
    `place template minecraft:forest_house 1 0 0 0`,
    `place structure minecraft:forest_house 0 0 0`
  )
+ 自定义世界生成是一个容易产生错误的模块，在不使用任何外部插件、Mods的情况下某个使用了自定义世界生成的存档出现了“安全模式”错误导致玩家无法进入该存档，查看游戏日志得到如下的部分内容：
  #codefile(
    lang: "txt",
    title: "",
    read("文件/logs/自定义世界生成.txt")
  )
  试分析出现“安全模式”错误的原因。
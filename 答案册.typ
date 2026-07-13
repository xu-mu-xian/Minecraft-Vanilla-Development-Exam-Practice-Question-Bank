#import "模板.typ": *
#show: template-style
#theme.update(blue)
#let theme_basic = blue

= 绪论
+ C

  A项含有非法字符 `S`，B项命名空间内有非法字符 `/`，D项有两个冒号，故A、B、D项均错误。虽然C项与常见的命名空间ID有差异，但不妨有将 `stone` 设为命名空间、`minecraft` 设为ID的情况。
+ C

  #icon("folder") `index` 是查询索引的文件夹，#icon("folder") `objects` 才是存放散列资源的地址。
+ C

  首先计算得坐标$(120,75,38)$所在的区块坐标为$[7,2]$，$(300,80,300)$所在的区块坐标为$[18,18]$，这两个区块坐标的切比雪夫距离为16。因此客户端的渲染距离至少应调为16。
+ D

  #icon("text") `splash.txt` 中 `\n` 不能作为行分隔符以分隔闪烁标语，只作为纯文本。
+ A

  四条命令的语法分别为：
  #codebox("pardon <targets>")
  #codebox("ban <targets> [<reason>]")
  #codebox("ban-ip <target> [<reason>]")
  #codebox("kick <target> [<reason>]")
  可见，只有 `/pardon` 的语法中没有理由这一可用参数。
+ 如下所示：
  #codefile(
    lang: "json",
    title: "pack.mcmeta",
    read("文件/元数据/pack.mcmeta")
  )

= 坐标
+ D

  偏航角不存在局部朝向的说法，因此一律使用相对朝向的 `~`。题目要求每秒增大1度，即每游戏刻增大$1 div 20 = 0.05$度，故 `<yaw>` 这个参数为 `~0.05`。
+ 不妨可以使用 `/fill` 命令的filter模式，将所有的非红色混凝土替换为空气。首先需要在数据包内定义一个方块标签，将所有会在平台上出现的非红色混凝土写进去：
  #codefile(
    lang: "json",
    title: "data > pixel_party > tags > block > not_red_concrete.json",
    "{
  \"values\": [
    \"minecraft:brown_concrete\",
    \"minecraft:orange_concrete\",
    \"minecraft:yellow_concrete\",
    \"minecraft:lime_concrete\",
    \"minecraft:green_concrete\",
    \"minecraft:cyan_concrete\",
    \"minecraft:light_blue_concrete\",
    \"minecraft:blue_concrete\",
    \"minecraft:purple_concrete\",
    \"minecraft:magenta_concrete\",
    \"minecraft:pink_concrete\"
  ]
}"
  )
  于是命令可以写为：
  #codebox("fill 0 0 0 31 0 31 air replace #pixel_party:not_red_concrete")

= UUID与目标选择器
+ B

  获得过黑曜石的玩家当前不一定正在物品栏中拥有黑曜石，原版拥有冰桶挑战这一个进度，取得进度的条件为获得黑曜石，保险起见，可以用进度条件选择玩家。

= NBT格式
+ A
  
  命令存储的分数由 `run` 子命令决定，`run` 子命令为：
  #codebox("data get storage minecraft:game scores[2][1]")
  对于路径 `scores[2][1]`，首先查询 `scores` 的第2个元素`[I;-67,5,-300,0]`，然后查询子数组中第1个元素，得到的结果为5。
+ B

  按地址存储的过程可列于下表：
  #general-table(
    caption: "",
    colspan: 5,
    columns: (auto, auto, auto, auto, auto),
    [记分项], text(black)[`#column0`], text(black)[`#column1`], text(black)[`#column2`], text(black)[`#column3`],
    [`[row.0]`], [23], [-47], [0], [198],
    [`[row.1]`], [9], [18], [-3], [-12],
    [`[row.2]`], [-67], [5], [-300], [0]
  )
  由此可见被存储的数据需要为假名 `#column1` 在 `[row.2]` 上的分数，故B项符合要求。

= 文本组件
+ D

  第1个译文变量的写法应为 `%1$s`。

= 存档格式
+ C

  交互实体 #icon("nbt-float") `height` 字段的默认值为 `1.0f`，此时交互实体互动箱高度与方块的1格高度一致。本题的交互实体高度需要为5像素，这是方块高度的 ，因此 #icon("nbt-float") `height` 的值为 `0.3125f`。
+ D

  末地的Anvil文件存储于 #icon("folder") `<存档名称>\dimensions\minecraft\the_end` 文件夹内，又因为删除的内容为实体，故需要使用储存实体数据的Anvil文件，它们存储于 #icon("folder") `entities` 文件夹内。故文件的路径为 `<存档名称>\dimensions\minecraft\the_end\entities\r.0.0.mca`。
+ C

  将一个展示实体沿$x$、$y$和$z$轴同时作镜像变换，变换方程可写作：
  $ cases(
    display(
      mat(
        delim: #none,
        column-gap: #0.3em,
        -, x_0, , , , , , = x;
        , , -, y_0, , , , = y;
        , , , , -, z_0, , = z;
        , , , , , ,1, = 1;
      )
    )
  ) $
  将其写成矩阵的形式
  $ mat(-1, , , ; , -1, , ; , , -1, ; , , , 1)mat(x_0; y_0; z_0; 1) = mat(x; y; z; 1) $
  由此可得变换矩阵。
+ + 命令 `/setblock` 的语法为
    #codebox("setblock <pos> <block> [destroy|keep|replace]")
    告示牌的相关方块实体数据为
    #tree(
      (0, [#icon("nbt-compound") 根标签]),
      (1, [#icon("nbt-compound") *front_text*: 告示牌正面的文本信息。]),
      (2, [#icon("nbt-list") *#underline[messages]*: 告示牌的文字，含有四个元素，按顺序分别存储告示牌第一行、第二行、第三行和第四行的文本。]),
      (3, [#icon("nbt-string")#icon("nbt-list")#icon("nbt-compound") 一行文本，必须使用文本组件。])
    )
    由题意，命令为
    #codebox("setblock -173 65 242 warped_wall_sign[facing=north]{front_text:{messages:[{text:\"请输入密码：\",color:\"white\"},\"\",{text:\"**********\",color:\"white\"},{text:\"**********\",color:\"white\"}]}}")
  + 显然可以使用 `/execute if` 完成对告示牌方块实体数据的判断。输入正确的密码后，告示牌的数据应为
    #tree(
      (0, [#icon("nbt-compound") 根标签]),
      (1, [#icon("nbt-compound") *front_text*]),
      (2, [#icon("nbt-list") *#underline[messages]*: ]),
      (3, [#icon("nbt-compound")]),
      (4, [#icon("nbt-string") *text*: `请输入密码`]),
      (4, [#icon("nbt-string") *color*: `white`]),
      (3, [#icon("nbt-string") `X294jM2d3Ps0`]),
      (3, [#icon("nbt-compound")]),
      (4, [#icon("nbt-string") *text*: `**********`]),
      (4, [#icon("nbt-string") *color*: `white`]),
      (3, [#icon("nbt-compound")]),
      (4, [#icon("nbt-string") *text*: `**********`]),
      (4, [#icon("nbt-string") *color*: `white`])
    )
    其中尤其需要判断 `messages[1]` 这一项的值是否为 `"X294jM2d3Ps0"`。但是，#icon("nbt-list") `messages` 是列表，在其中NBT路径节点中，并没有一种节点可用于指向特定字符串的数组。因此，只有从 #icon("nbt-list") `messages` 的父标签 #icon("nbt-compound") `front_text` 入手，指定其拥有特定的标签 #icon("nbt-list") `messages`，可将NBT路径写为 `front_text{messages:["X294jM2d3Ps0"]}`。

    因此，完整的命令为
    #codebox("execute if data block -173 65 242 front_text{messages:[\"X294jM2d3Ps0\"]} run data modify block -173 65 242 front_text.message[1] set value {text:\"密码正确\",color:\"green\"}")

= 记分板
+ C

  注意修改的应为玩家的数字格式而不是整个变量的数字格式，同时使用 `fixed` 模式。

= 命令/execute
+ B

  A项会使 `if predicate disease:van_door_tip` 判断不通过，视为分支执行中断，故A项错误。同理，B项是正确的。C项会使 `as @n[type=interaction,tag=van_door_interactable]` 无法选中任何实体，因此无法创造分支，视为执行中断，故C项错误。函数不存在会使 `run` 子命令执行失败，故D项错误。
+ 先将命令执行者更改为所有的狼，所有已驯服的狼（狗）必有其主人，而对于所有未被驯服的狼，其没有主人，因此不会有任何与之有关系的玩家被选择。这样就可以进一步选择到所有有狗的主人：
  #codebox("execute as @e[type=wolf] on owner run tellraw @s [\"\",{text:\"[提示]\",color:\"green\"},\" 你可以通过狗尾巴的角度判断它的生命值\"]")
+ *方法一*#h(1em)`if entity` 的执行结果是存在的符合要求的实体数量，因此 `if entity @a` 能够返回玩家总数，命令为：
    #codebox("execute store result score #player_count var if entity @a")
    *方法二*#h(1em)命令 `/list` 的执行结果是玩家总数，因此命令可以是
    #codebox("execute store result score #player_count var run list")

= 模型
+ C

  #icon("nbt-bool") `normalize` 为 `true` 时，返回的是物品数量和最大堆叠数之比。堆叠数大于等于10时，使用 `minecraft:item/more_diamonds` 这个模型，此时 #icon("nbt-float") `threshold` 的值是$10 div 64 = 0.15625$。堆叠数大于等于32时，使用 `minecraft:item/even_more_diamonds` 这个模型，此时 #icon("nbt-float") `threshold` 的值是$32 div 64 = 0.5$。故C项是正确的。
+ B

  不妨按$x O z$平面绘图。原版的 `minecraft:block/cube` 模型位于位置$A$，沿东北方向移动后，模型位于位置$B$。`to` 指定的位置一定位于 `from` 的东南上方，可于下图中指出，这个位置为`[ 0, 16, 32 ]`。
  #figure(
    caption: "",
    image("图片/方块模型位移.png", width: 16em)
  )
+ 右图的情况是模型面发生了剔除从而不渲染，方块面剔除是由模型 `cullface` 字段定义的，存在 `cullface` 字段时会发生面剔除。

= 字体
+ A

  GNU Unifont字体文件必须为 `.zip` 文件，压缩包内存放储存码位及字形的 `.hex` 文件。字段 `hex_file` 使用字体 `.zip` 文件而不必精确到 `.hex` 文件，故资源路径只要精确到 `.zip` 文件，值应为 `"minecraft:special"`。
+ D

  `.hex` 文件内每一行的格式 `<16进制码位>:<16进制字形格式>` 中，十六进制字符串 `<16进制字形格式>` 的长度决定该码位的字体宽度。本题中的字符串长度为32，所以像素宽度为$32 div 4 = 8$。
+ C

  由上一题知该字符宽度为8，因此以2个十六进制位为一行像素。为了获取第6行像素，可找到字符串中第11、12位，即24，将十六进制转换为二进制得`00100100`，此即为这一行的像素。
+ + #codebox("\"chars\": [
  \"\ue000\ue001\ue002\ue003\ue004\ue005\ue006\",
  \"\ue007\ue008\ue009\ue010\ue011\ue012\ue013\"
]")
  + #codebox("execute as @e[type=text_display,tag=arrows] run data modify @s text set value {font:\"minecraft:arrows\",text:\"\ue001\"}")
  + 位图字体右侧的透明部分会被自动剔除，因此U+E003至U+E008的字符宽度较其他字符而言更窄。

= 函数
+ D

  在函数中，`\` 符可以识别换行，使换行前后识别为同一条命令。本题中的函数有三行，第一行末尾有 `\`，第二行末尾没有 `\`，则第一条命令被识别为
  #codebox("tellraw @a \"\\\\\"\\\\\"")
  检查该命令发现无语法错误，返回的文本为 `\"\\`。然而第三行不是一条合法的命令，故此函数不会被识别，没有运行结果。
+ B

  `/execute` 每一个执行到的非 `run` 子命令算1条，因此计2条。`run` 子命令的条数等于成功执行的分支数量，此处一共有10个标记，会产生10个正常执行的分支，因此计10条。这些分支每个分别运行了一次连锁执行数量为5的函数，计50条。故连锁执行命令的数量为62。
+ + 由于 `#player` 在 `[i]` 上的分数为15，因此执行 `minecraft:rank_high` 这个函数。在 `minecraft:rank_high` 内部，首先给这个分数加6，$15+6=21$，随后执行函数 `minecraft:rank_medium`，将这个分数除以2，得到10。接下来回到 `minecraft:rank_high` 中，给这个分数减去3，得到7。于是 `minecraft:main` 的返回值为7。
  + 设初始分数为$i$，当$i gt.eq.slant 12$的时候，返回值为#box(baseline: 30%, inset: (y: 0.5em))[$display(floor((i+6)/2)-3)$]；
  
    当 $i lt.eq.slant 5$的时候，返回值为0；

    当 $6 lt.eq.slant i lt.eq.slant 11$的时候，返回值为#box(baseline: 30%, inset: (y: 0.5em))[$display(floor(i/2))$]。

= 进度
+ B

  `minecraft:tick` 触发器会每游戏刻尝试触发一次，所以I的说法是正确的。但是，当游戏刻被冻结的时候，它仍然会以原游戏刻速率每游戏刻尝试触发一次，所以II的说法是错误的。步进多少游戏刻时，它也会随之尝试触发多少次，所以III的说法是正确的。当游戏刻快进执行时，它会随之快速触发，忽略原本的游戏刻速率，故IV的说法是错误的。综上所述，正确的说法有I、III。
+ + `{translate:"item.minecraft.elevator_screen"}`
  + 进度如下所示：
    #codefile(
      lang: "json",
      title: "",
      read("文件/advancement/ghast_spawn_egg.json")
    )

= 配方
+ B

  物品模型使用的组件为 `item_model`。注意本题所需的格式为JSON，需要将SNBT转换为JSON。

= 魔咒
+ 观察等级依赖函数，等级依赖函数的类型为 `lookup`，较低等级的魔咒使用的值由字段`values` 输出。可见I级使用的值为1，II级使用的值为2，III级使用的值为3。高于III级的魔咒使用字段 `fallback` 输出的值，子等级依靠函数的类型为 `clamped`，值的范围被钳制在$[4,10]$之间。若值位于钳制范围内，当魔咒等级为$n$时，输出的值为$2+0.5(n-1)=1.5+0.5n$。因此Wiki上的描述可以为：

  此魔咒会增加挖掘方块掉落的经验值，增加的经验值和魔咒等级的对应关系为
  $ "EXP" = cases(
    n &"," 1 lt.eq.slant n lt.eq.slant 4,
    1.5+0.5n &"," 5 lt.eq.slant n lt.eq.slant 17,
    10 &"," n gt.eq.slant 18
  ) $

= 杂项游戏内容定义格式
+ + 最合理的设计是将幻术师发射的箭作为伤害的直接来源，幻术师作为伤害的实际来源。命令为
    #codebox("execute at @s run damage @s 11 redemption:curse by @n[type=arrow] from @n[type=illusioner]")
  + 文件如下所示：
    #codefile(
      lang: "json",
      title: "data > redemption > damage_type > curse.json",
      read("文件/damage_type/curse.json")
    )

= 自定义世界生成
+ C

  数据包命名空间下 #icon("folder") `structure` 存储的是结构模板，放置结构模板的命令为 `/place template`
+ 游戏日志中说明：发生错误的地方为自定义生物群系 `backrooms:level0_normal`，文件 #icon("json") `backrooms:worldgen/biome/level0_normal.json` 无法解析。日志后文说明了原因：
  #codefile(
    lang: "txt",
    title: "",
    "java.lang.IllegalStateException: Failed to get element ResourceKey[minecraft:sound_event / backrooms:ambient.level0]"
  )
  说明声音事件 `backrooms:ambient.level0` 的资源路径未能找到。需要注意的一点是，声音事件是注册表中的一类资源，它虽然能由 #icon("json") `sounds.json` 定义，但是资源包作用的对象是客户端。显然 `backrooms:ambient.level0` 是自定义的声音事件，这些声音事件无法进行数据驱动，也就不能由服务端识别，不存在于注册表内。

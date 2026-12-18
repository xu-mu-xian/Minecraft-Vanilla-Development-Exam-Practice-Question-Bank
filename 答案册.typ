#import "模板.typ": *
#show: template-style
#theme.update(blue)
#let theme_basic = blue

= 绪论
+ C

  A项含有非法字符 `S`，B项命名空间内有非法字符 `/`，D项有两个冒号，故A、B、D项均错误。虽然C项与常见的命名空间ID有差异，但不妨有将 `stone` 设为命名空间、`minecraft` 设为ID的情况。
+ A

  命令 `/gamemode` 的语法为：
  #codebox("gamemode <mode> [<targets>]")
  `<mode>` 参数只有 `survival`、`creative`、`adventure` 和 `spectator` 四种可用参数，使用数字表示游戏模式是扁平化前的语法，现已失效。

+ C

  #icon("folder") `index` 是查询索引的文件夹，#icon("folder") `objects` 才是存放散列资源的地址。
+ C

  首先计算得坐标$(120,75,38)$所在的区块坐标为$[7,2]$，$(300,80,300)$所在的区块坐标为$[18,18]$，这两个区块坐标的切比雪夫距离为16。因此客户端的渲染距离至少应调为16。
+ D

  #icon("text") `splash.txt` 中 `\n` 不能作为行分隔符以分隔闪烁标语，只作为纯文本。
+ B

  游戏规则 `max_command_sequence_length` 描述的是命令连锁执行的最大数量，显然它不能用布尔值表示，也不能用小于0的数字表示。
+ A

  四条命令的语法分别为：
  #codebox("pardon <targets>")
  #codebox("ban <targets> [<reason>]")
  #codebox("ban-ip <target> [<reason>]")
  #codebox("kick <target> [<reason>]")
  可见，只有 `/pardon` 的语法中没有理由这一可用参数。
+ A

  由题意及相关游戏机制，渲染区域是一个边长为$2d_r + 1 = 31$的正方形，这个正方形区域内的所有区块的加载等级均为31。要想这些区块均为强加载区块，其计算等级也必须小于等于31。模拟距离直接影响的区块是玩家所在的区块，设模拟距离为$d_s$，则这个区块被赋予的计算等级为$L_s = max(0, 31 - d_s)$。根据等级传播的规则，区域内最外侧区块至少需要有31级的计算等级，最外圈区块与玩家所在的区块的切比雪夫距离为15，则玩家所在的区块最多只能有$31 - 15 = 16$的计算等级。因此$max(0, 31 - d_s) lt.eq.slant 16$，解得$d_s gt.eq.slant 15$，模拟距离应至少被设为15。
+ B

  命令方块的权限等级为2，四个选项中命令 `/kick` 需要的权限等级为3。
+ D

  命令 `/stop` 用于关闭服务器。
+ B

  扁平化只是取消了Damage值作为区分方块物品的功能，但它依旧在工具类物品中作为损害值使用，故I错误。方块状态在14w11a就已加入，即使彼时它还不能在命令中被调用，而扁平化开始的快照为17w45a，故II正确。自1.7.2快照13w37a起，命令接受数字ID的同时也开始接受英文ID，故III正确、IV错误。
+ C <introduction:load_level>

  在图上简单标一下数字即可，重叠部分取较小值。结果如图所示。
  #question_figure(
    question: [@introduction:load_level],
    image("图片/加载等级答案.png", width: 10em)
  )
  或者由切比雪夫距离公式计算，加载等级为
  $ L_"z" = min(31+max(1,2),30+max(3,3),29+max(1,3),31+max(1,2)) = 32 $
+ D

  MSPT和TPS的关系为$"MSPT" times "TPS" lt.eq.slant 1000$，只有当MSPT值不大于50时才能保证TPS维持在20。
+ C

  数据包中标签一类资源的路径比较特殊，`tags` 层级代表这种资源是数据包标签，`function` 层级代表这是函数标签。但是数据包标签一般只会在它定义的资源类型中有意义，例如本题中的 `#minecraft:tick` 只会在函数相关的命令参数中使用，因此 `function` 也层级也需要省略。不要忘了它同时也是一个数据包标签，因此 `#` 字符不能少，故选C。
+ A

  根据IV的题意，封禁玩家需要的命令为 `/ban` 而不是 `/kick`，正确的命令应为
  #codebox("/ban Alex 违规使用第三方插件")
+ C

  `/tick` 所需的权限等级为3，单人游戏函数的权限等级为2，故 `/tick` 不能在函数中执行，A项错误。命令的作用是使游戏刻频率更改为50，故B项错误。MSPT表征的是一个游戏刻计算所耗费的毫秒数，如果计算负载较大，则MSPT超过20也是可能的，这与游戏刻频率为多少无关，故C项正确。TPS表征的是每秒执行的游戏刻刻数，若负载较大，平均每个游戏刻计算耗费的时间较长，则TPS会出现小于50的情况，故D项错误。
+ D

  命令 `/help` 是对各命令的指引，因此需要给它设计足够低的权限等级。事实上命令 `/help` 的权限等级为0，任何玩家都能执行此命令。
+ A

  Realms是由Mojang Studios官方托管的专用服务器。玩家购买服务后，官方会分配一个独立的服务器实例来运行该玩家的世界。物理客户端：下载游戏版本得到的 `<version>.jar` 文件。内置服务器：单人游戏时在本地电脑后台运行的服务器进程。物理服务端：包含专用服务器的物理硬件。
+ D

  题目给定游戏运行了3秒，且 TPS（每秒刻数）为33，所以总刻数为$33 times 3 = 99$gt。游戏规则 `random_tick_speed` 为16，这意味着一个区段内每刻选中16个方块，一个区块包含24个区段，因此选中的方块总数为$9 times 16 times 24 = 38016$。
+ C

  `force-gamemode` 控制的内容为是否强制玩家以默认游戏模式进入服务器。
+ C

  `/kick` 所需权限等级为3，专用服务器中 `/seed` 所需权限等级为2，故管理员权限等级只可能是2。
+ C

  属于实体的有：掉落的物品、物品展示框、方块展示实体。
+ D

  D项中命名空间内含有非法字符 `/`，故D项不是一个有效的命名空间ID。
+ C

  `/transfer` 需要的权限等级为3，其他三个选项均为4。
+ B

  所有仅适用于多人游戏的命令所需权限等级如下：
  #split-table(
    original-cols: (auto, auto),
    seperator: (3,),
    header: ([命令], [权限等级]),
    data: (
      [`/ban`], [3],
      [`/ban-ip`], [3],
      [`/banlist`], [3],
      [`/deop`], [3],
      [`/op`], [3],
      [`/pardon`], [3],
      [`/pardon-ip`], [3],
      [`/save-all`], [4],
      [`/save-off`], [4],
      [`/save-on`], [4],
      [`/setidletimeout`], [3],
      [`/stop`], [4],
      [`/transfer`], [3],
      [`/whitelist`], [3]
    )
  )
  可见这些命令所需权限等级均大于2，所以说法I正确。

  在聊天栏中可输入的命令字符数为256，在聊天栏中可输入的命令字符数为32500，故说法II正确。

  若在创建世界时禁用命令，所需权限等级为0的命令仍可以使用，故说法III错误。

  生存模式的玩家在启用命令的存档中无法打开命令方块，但可以使用命令，故说法IV错误。

  综上所述，说法正确的条数为2。
+ A

  `<time>` 这个参数的单位是分钟。
+ B

  玩家点击告示牌执行命令时，命令执行者为点击告示牌的玩家。
+ C
+ D
+ B

  强加载要求该区块和玩家所在区块之间的切比雪夫距离不大于5，玩家所在的区块$P$坐标为#box(inset: (y: 0.5em))[$[floor(display(170 / 16)),floor(display(40 / 16))]=[10,2]$]。计算选项四个区块到此区块的切比雪夫距离：$ d_∞(P,A)=max(abs(11-5),abs(2+1))=6 $$ d_∞(P,B)=max(abs(10-7),abs(2-2))=3 $$ d_∞(P,C)=max(abs(10-10),abs(2-9))=7 $$ d_∞(P,D)=max(abs(10-4),abs(2-6))=6 $
+ B

  `/jfr` 需要的权限等级为4，其他均为0。
+ B

  画面流畅说明未发生掉帧。
+ A

  数据包函数默认的权限等级为2，放到专用服务器中时，一定要保证 `function-permission-level` 的值不小于2，所以A项的属性值是不可行的。
+ D

  贪婪字符通常位于命令的末尾，将命令的剩余部分全部作为字符串参数。
+ B

  命令方块矿车的权限等级为2；单人游戏中开启命令的生存模式玩家权限等级为4；在 `server.properties` 中定义 `function-permission-level` 值为3的函数权限等级为3；未开启命令的单人游戏中在文本组件内触发点击事件的玩家权限等级为0。
+ D

  `tne/minecraft` 缺省了命名空间 `minecraft`。
+ B

  每秒最大刻率为20，不发生卡顿的情况下最多有$8.7 times 20 = 174$刻。
+ A
+ C

  `ban-ip <target> [reason]` 和 `pardon-ip <target>` 中的 `<target>` 需要是玩家名称或IP地址，并不支持目标选择器，故A、B项不符合。`save-all [flush]` 中的 `[flush]` 是一个字面量参数，D项不符合。
+ C

  命令 `/banlist` 的语法为：
  #codebox("banlist (ips|players)")
+ C

  A项：IPv4四段之间必须使用 `.`，不能用空格，且 `65536` 超出了允许的端口号范围，因此书写错误。
  
  B项：IPv4地址的每一段和端口号必须是十进制数字，不能包含 `b`，因此书写错误。

  D项：IPv4地址各段之间必须使用 `.`，不能使用 `;`，因此书写错误。
+ D

  命令 `/testfor @e[type=sheep]` 是已被移除的命令，故无法解析；在聊天栏执行命令 `/data get entity @s`，显然可以执行成功；游戏中不存在任何标记时，命令 `/execute as @e[type=marker] run data remove @s data.test` 的所有分支均为执行中断；命令 `/clear @e[type=villager]` 的 `<targets>` 非玩家，故执行失败。
+ D
+ B

  `function` 层级为资源类型，故不应写在标签内。
+ B

  主机并没有启动一个独立的专用服务器，而是由主机客户端内部运行内置服务器，故A项错误、B项正确。访客不具备专用服务器，故C项错误。每个访客的客户端不会提供该世界服务，游戏逻辑全部在主机内置服务器中执行，故D项错误。
+ C

  选项A：`ban 12.169.7.5` 中 `12.169.7.5` 不是玩家游戏档案，如果需要封禁IP，请使用 `/ban-ip`。

  选项B：`/pardon` 命令没有理由参数。

  选项D：`/transfer` 的语法为：`transfer <hostname> [<port>] [<players>]`，`<hostname>` 是主机名不是IPv4。
+ A

  `/tick sprint` 是快进游戏刻，`/tick step` 才是步进游戏刻，故B、D项错误。虽然游戏刻速率翻倍了，但是需要步进的量还是固定的量，与游戏刻速率无关，因此不能认为游戏刻速率从20增加到40、相应的步进量要从5增加到10，C项错误。
+ B

  画的种类、生物群系可由数据驱动。
+ A

  无法在命令方块中执行的命令需要的权限等级至少为3，而四个选项命令的权限等级均不小于3，于是考查四个选项的限制条件，只有 `/stop` 仅限于多人游戏，故A项符合要求。
+ C

  `max_entity_cramming` 是实体挤压上限。
+ B

  当最大游戏刻频率被设为10时，由$"MSPT" times "TPS" lt.eq.slant 1000$，知若要将实际游戏刻率维持在最大值，MSPT一定不能超过100。本题中的MSPT值为70，小于100，说明计算负载没有到达使游戏刻频率下降的界限，故TPS会稳定在10。
+ D

  `#load`、`#tick` 在游戏刻流程中排在靠前的位置，故I项应放在第一位。`/schedule` 函数事实上是维度遍历的一部分，且在主世界中执行，并在实体计算之前执行，因此接下来的顺序是II、IV。下界在主世界之后计算，故III排在最后。
+ C

  `C` 表征的是渲染的子区块数量 / 已加载的子区块总数，因此当前渲染的子区块数量为196，这个196不是区块数量，C项错误。
+ C

  当前的MSPT为2.4，因此1秒内最大能容纳$1000 div 2.4 approx 416.6667$gt，最大可以把游戏刻率调为416，故C项错误。
+ D

  若创建世界时允许命令，则局域网世界所有者的权限等级为4，因此可用使用 `/kick`，则A项正确。局域网世界无法使用 `/op`，则B项正确。对于局域网世界非所有者而言，其权限等级由开放局域网游戏时是否启用命令决定，`/seed` 在专用服务器中需要的权限等级为2，在单人游戏和内置服务器中需要的权限等级为0，因此局域网世界非所有者可以使用 `/seed`，无法使用 `/give`，故C错误、D正确。
+ A

  $16 div 8 = 2$s。
+ C

  由于是内置服务器，访客的渲染距离和模拟距离不会超过主机设置的渲染距离和模拟距离。C区块与P1、P2的切比雪夫距离均为6。由于P1的渲染距离为5，因此对于P1而言，C区块的加载等级为32；而P1的模拟距离为4，因此C区块的计算等级为33。而P2的模拟距离为6，和主机设置的不同，因此取4作为P2的强加载区块影响范围边长，此时C区块的加载和计算等级均为33。取较大值，C区块的加载等级为32，计算等级为33，既非强加载区块也非弱加载区块。
+ D

  专用服务器的渲染距离和模拟距离分别由 `server.propertie` 的 `simulation-distance` 和 `view-distance` 决定，此处并未告知，故C区块的加载类型未知。
+ C

  命令 `/publish` 所需的权限等级为4，故说法I正确。在关闭命令的单人游戏中无法使用 `/publish` 对局域网开放，故说法II正确。已对局域网开放的、允许命令的单人游戏仍可以使用 `/publish`，故说法III错误。综上所述，一共有2条说法正确。
+ C

  命令 `/time add` 的语法为
  #codebox("time add <time>")
  其中 `<time>` 是介于0和2147483647之间的整数，不可使用负数，故A项有语法错误。`/difficulty`的语法为
  #codebox("difficulty [easy|hard|normal|peaceful]")
  没有`hardcore`这个可用值，故B项有语法错误。命令`/banlist`的语法为
  #codebox("banlist (ips|players)")
  第二个参数必须在 `ips` 和 `players` 之间指定，不能空缺，故D项有语法错误。
+ C

  游戏首先会遍历各个维度，顺序为：主世界在前，下界在后。对于每个维度，会依次遍历其中的实体，顺序为这些实体的生成时间。因此这四个玩家的遍历顺序为：A$arrow.r$C$arrow.r$D$arrow.r$B。对于每一个玩家，受伤的计算流程在前，物品栏改变的流程在后，因此完整的顺序为I$arrow.r$V$arrow.r$III$arrow.r$VII$arrow.r$IV$arrow.r$VIII$arrow.r$II$arrow.r$VI。
+ + `data\minecraft\advancement\story\obtain_armor.json`
  + `assets\minecraft\textures\item\diamond_hoe.png`
  + `data\custom\tags\block\test\minerable.json`
  + `data\the_backrooms\tags\worldgen\biome\the_complex.json`
+ #codefile(
    lang: "json",
    title: "pack.mcmeta",
    read("文件/元数据/filter/pack.mcmeta")
  )
+ #codefile(
    lang: "json",
    title: "pack.mcmeta",
    read("文件/元数据/compatible/pack.mcmeta")
  )
+ + 当TPS为25时，50 gt $= 50 div 25 = $ *2* s，50 gt $= 50 div 24000 =$*0.002083* d
  + 当TPS为10时，7 h 45 min 25 s 100 ms$= 7 times 3600 + 45 times 60 + 25 + 0.1 = 27925.1$s$= 27925.1 times 10 =$*279251* gt$= 279251 div 2 =$*139625.5* rt$= 279251 div 24000 =$*11.635458* d
  + 此时的TPS为$740 div 14.8 = 50$，根据$"TPS" times "MSPT" lt.eq.slant 1000$，所以MSPT最大为*20*。
  + TPS为50，则MSPT最大可以为*20*。若MSPT的值为40，则30 gt为$20 div 24000 = $*0.00125*游戏日，实际时长为$30 times 40 = 1200$ms，即*1* s *200* ms。
+ 先计算两个区块之间的切比雪夫距离：
  $ d_∞=max(abs(33-45),abs(22-10))=12 $
  设玩家的渲染距离为$R$，模拟距离为$r$，强加载区块的加载等级和计算等级均需要小于等于31，所以
  $ cases(
    31 - R + 12 lt.eq.slant 31,
    max{0, 31 - r} + 12 lt.eq.slant 31
  ) $
  解得$R gt.eq.slant 12$，$r gt.eq.slant 12$。渲染距离和模拟距离均需要大于等于12。
+ + 命令执行者：玩家；命令执行位置：告示牌所处位置。
  + 命令执行者：命令方块；命令执行位置：命令方块所处位置。
  + 命令执行者：`/execute` 修饰的命令执行者；命令执行位置：`/execute` 修饰的命令执行位置。
+ + `/ban tititi`；`/ban wwwwww`
  + `/pardon ti`；`/pardon www`
  + `/kick tititi 蓄意破坏他人建筑`
  + `/setidletimeout 3`
+ 由于是局域网联机，使用的服务器为内置服务器，因此访客的渲染距离和模拟距离不大于主机的渲染距离和模拟距离，则访客的实际渲染距离为16，模拟距离为15。先计算两个区块的切比雪夫距离：
  $ d_∞=max(abs(17-10),abs(39-20))=19 $
  对于主机而言$[10,20]$的加载等级为：
  $ L_"z,h" = 31 - 17 + 19 = 33 $
  计算等级为：
  $ L_"s,h" = max{0, 31 - 15} + 19 = 35 gt 33$
  取33。对于访客而言$[10,20]$的加载等级为：
  $ L_"z,v" = 31 - 16 + 19 = 34 $
  计算等级为33。两者取最小，则$[10,20]$的加载等级和计算等级均为33。
+ + 不能。因为 `/tick` 需要的权限等级为3级，命令方块的权限等级为2级。
  + 作用是步进1游戏刻；仅能在游戏已冻结的情况下使用。
  + 游戏刻频率为40且不发生掉刻时，TPS为40，最大MSPT为$1000 div 40 = 25$。游戏规则 `random_tick_speed` 的值为5，则每游戏刻在一个区段内选择5个方块赋予随机刻，10秒即$10 times 20 = 200$gt，执行随机刻的方块个数为$200 times 5 = 1000$。
+ + `/defaultgamemode adventure`
  + `/difficulty hard`
  + `/gamemode spectator Mu_xian`，`/spectate Waterman54321 Mu_xian`
  + `/gamemode creative`
+ + 可以通过VPN、内网穿透等方式将双方置于同一虚拟局域网中，再通过“对局域网开放”的方式进行联机。
  + 数据包对其他玩家有效；资源包对其他玩家无效。因为数据包属于服务器端内容。局域网世界所有者实际上运行着内置服务器，因此添加到世界中的数据包由内置服务器加载，并影响该世界的游戏逻辑，其他玩家连接到该世界时也会受到其影响。资源包属于客户端内容，需要玩家在客户端上主动添加资源包。
  + 访客的渲染距离不大于主机设置的渲染距离，访客的模拟距离和主机的模拟距离一致。
+ #codefile(
    title: "server.properties",
    read("文件/其他/server.properties")
  )
+ + 首先计算这两个玩家所在区块的区块坐标：#box(inset: (y: 0.5em))[$[floor(display(175 / 16)), floor(display(-322 / 16))] = [10, -21]$]，#box(inset: (y: 0.5em))[$[floor(display(203 / 16)), floor(display(-275 / 16))] = [12, -18]$]。$[8, -10]$与$[10, -21]$之间的切比雪夫距离为$max(abs(8-10),abs(-10+21))=11$，$[8, -10]$与$[12, -18]$之间的切比雪夫距离为$max(abs(8-12),abs(-10+18))=8$。取较近者$[12, -18]$计算，$[8, -10]$的加载等级为$31 - 16 + 8 = 23 < 31$，计算等级为$max{0, 31 - 15} + 8 = 24 < 31$，所以$[8, -10]$是强加载区块。
  + 对于任意的区块$[x, z]$，要使它为强加载区块，则
    $ cases(
      31 - 16 + min(max(abs(10 - x),abs(-21 - z)), max(abs(12 - x),abs(-18 - z))) lt.eq.slant 31,
      max{0, 31 - 15} + min(max(abs(10 - x),abs(-21 - z)), max(abs(12 - x),abs(-18 - z))) lt.eq.slant 31
    ) $
    化简得
    $ min(max(abs(10 - x),abs(-21 - z)), max(abs(12 - x),abs(-18 - z))) lt.eq.slant 15 $

= 坐标
+ C

  局部坐标与绝对坐标、相对坐标不能混用，但是相对坐标可以和绝对坐标混用。
+ B

  检查两个坐标的方向关系可以仅比较两个坐标$x$坐标和$z$坐标的大小关系。$(17,70,32)$的$x$坐标比$(-14,70,55)$大，而$z$坐标比较小，$x$正方向为东，$z$负方向为北，因此为东北方向。
+ A
+ D

  偏航角不存在局部朝向的说法，因此一律使用相对朝向的 `~`。题目要求每秒增大1度，即每游戏刻增大$1 div 20 = 0.05$度，故 `<yaw>` 这个参数为 `~0.05`。
+ A

  在已经使用 `/spawnpoint` 的情况下，玩家的出生点以 `/spawnpoint` 为准。`/spawnpoint` 的语法为：
  #codebox("spawnpoint [<targets>] [<pos>] [<angle>]")
  命令中 `124 74 166` 是参数 `[<pos>]`，因此玩家的出生点为$(124,74,166)$。
+ C

  带有朝向其他实体的 `/tp` 语法为：
  #codebox("tp <targets> <location> facing entity <facingEntity> [<facingAnchor>]")
  可见C项语法错误。
+ C

  坐标 `45 67.1 72.4` 中，`45` 需要被中心校准，其余按实际坐标计算。
+ B

  正南方向的偏航角是0，南偏东$25 degree$即向俯视逆时针方向转，因此为 `-25`。
+ D

  命令的默认执行锚点是脚部，要使视线严格对准某一坐标，需要把锚点修改为眼部，再执行 `/tp` 命令。
+ C

  C项局部坐标与绝对坐标混用了。
+ D

  先计算命令中两个位置的区块坐标，强制加载标签赋予的区块位于#box(inset: (y: 0.5em))[$display([floor(2154/16),floor(-609/16)])=[134,-39]$]和#box(inset: (y: 0.5em))[$display([floor(2163/16),floor(-595/16)])=[135,-38]$]之间，显然$[133,-40]$不在这个区域内。
+ D

  $(914-42,-4+78,845-94)=(872,74,751)$
+ D

  `/tp` 命令的锚点默认为脚部，玩家 `MX` 的坐标为$(98, 57, -124)$，其眼睛的坐标为$(98, 58.62, -124)$，因此执行者玩家朝向的方向是从他的脚部指向$(98, 58.62, -124)$。而玩家的眼睛离脚部1.62格，根据同个实体朝向一致的原则，眼睛朝向的实际坐标需要在$(98, 58.62, -124)$的基础上往上方增加1.62格，因此朝向的实际坐标为$(98, 60.24, -124)$。
+ C

  当玩家靠近边界墙时，玩家的屏幕会变红。
+ C

  `/spawnpoint` 的语法为
  #codebox("spawnpoint [<targets>] [<pos>] [<rotation>]")
  其中 `[<pos>]` 必须为方块坐标，`[<rotation>]` 是朝向，故A项错误、C项正确。`/setworldspawn` 的语法为
  #codebox("setworldspawn [<pos>] [<rotation>]")
  同样，`[<pos>]` 必须为方块坐标，`[<rotation>]` 是朝向，故B、D项错误。
+ D

  局部坐标的前方是$z$轴正方向，因此右侧是$x$轴负方向。
+ A

  方块坐标严格按照西北下角顶点来计算，而正西、正北分别是$x$轴和$z$轴的负方向，因此用方块坐标指示的方块位置，永远位于实际坐标的东南方向，且在垂直方向上位于上方，在空间直角坐标系中的反映即为$x$、$y$、$z$三个坐标轴的正方向。因此方块坐标为 `0 0 0` 的方块位于第一卦限，即方块$A$。
+ B

  $x$轴方向上从相对坐标 `~-3` 到 `~6` 的距离为10，$y$轴方向坐标 `9` 和 `18` 之间有10格，$z$轴方向 `~` 和 `~2` 之间有3格。这个区域的方块总数为$10 times 10 times 3 = 300$。
+ B

  当命令在命令方块内执行时，执行位置为命令方块的中点$(0.5,80.5,-8.5)$，加上相对坐标，空气会被放置在$(-3.2,83.4,0.9)$，向下取整得到方块坐标$(-4,83,0)$，故I说法错误。

  根据玩家位置$(7.6,65,10.8)$，加上相对坐标，空气会被放置在$(3.9,67.9,20.3)$，向下取整得到方块坐标$(4,67,20)$，故II说法正确。

  `destroy` 会让原方块以默认掉落物的形式掉落，没有精准采集，故会掉落圆石，III说法错误。
+ A

  俯视为正。
+ D

  源区域的大小为$(abs(155-133)+1)(abs(75-50)+1)(abs(80-90)+1)=6578$。
+ A

  首先计算偏航角$-80-225=-305$，将这个结果钳制于$[-180,180)$，$-305+360=55$。俯仰角$-24-135=-159$，但由于俯仰角严格钳制于$[-90,90]$，此结果会被强制修正为$-90$。
+ A

  相对坐标$y$轴正方向为铅直上方向。
+ B
+ D

  命令上下文为：执行位置$(9.5,56.5,77.5)$，执行朝向为东。局部坐标 `^3.3 ^5 ^3.3` 表示向左偏移3.3、向上偏移5，向前偏移3.3。在朝向的作用下，这些分别对应向北偏移3.3、向上偏移5、向东偏移3.3，因此实际位置为$(12.8,61.5,74.2)$。
+ D

  `-20 71 4.5` 经过中心点校准之后会变成 `-19.5 71.0 4.5`，因此实际的点位为D。
+ B

  三个坐标值计算为$-41.875-10.7=-52.575$，$75.53939-8.9=66.63939$，$61.809+28.6=90.409$，向下取整，得$(-53,66,90)$。
+ 不妨可以使用 `/fill` 命令的 `filter` 模式，将所有的非红色混凝土替换为空气。首先需要在数据包内定义一个方块标签，将所有会在平台上出现的非红色混凝土写进去：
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
+ 每一条棱分别用 `/fill` 命令放置：
  #codebox("fill ~ ~ ~ ~15 ~ ~ sea_lantern
fill ~ ~ ~15 ~15 ~ ~15 sea_lantern
fill ~ ~19 ~ ~15 ~19 ~ sea_lantern
fill ~ ~19 ~15 ~15 ~19 ~15 sea_lantern
fill ~ ~ ~1 ~ ~ ~14 sea_lantern
fill ~15 ~ ~1 ~15 ~ ~14 sea_lantern
fill ~ ~19 ~1 ~ ~19 ~14 sea_lantern
fill ~15 ~19 ~1 ~15 ~19 ~14 sea_lantern
fill ~ ~1 ~ ~ ~18 ~ sea_lantern
fill ~15 ~1 ~ ~ ~18 ~ sea_lantern
fill ~ ~1 ~ ~15 ~18 ~ sea_lantern
fill ~ ~1 ~15 ~ ~18 ~ sea_lantern
fill ~ ~1 ~ ~ ~18 ~15 sea_lantern")
+ + 每一个交互实体相对于执行位置的坐标为$(2cos theta, 2sin theta)$，$theta$代入$0 degree$、$30 degree$、$60 degree$、$90 degree$、$120 degree$、$150 degree$、$180 degree$、$210 degree$、$240 degree$、$270 degree$、$300 degree$、$330 degree$，得：
    #codebox("summon ~2 ~ ~ interaction
summon ~1.732051 ~ ~1 interaction
summon ~1 ~ ~1.732051 interaction
summon ~ ~ ~2 interaction
summon ~-1 ~ ~1.732051 interaction
summon ~-1.732051 ~ ~1 interaction
summon ~-2 ~ ~ interaction
summon ~-1.732051 ~ ~-1 interaction
summon ~-1 ~ ~-1.732051 interaction
summon ~ ~ ~-2 interaction
summon ~-1 ~ ~-1.732051 interaction
summon ~-1.732051 ~ ~-1 interaction")
  + 先在执行位置生成一个辅助标记，然后不断旋转这个标记，用局部坐标在标记前方2格远处生成交互实体，函数可以为：
    #codefile(
      lang: "mcfunction",
      title: "data > test > function > marker",
      read("文件/function/summon_interaction/marker.mcfunction")
    )
    #codefile(
      lang: "mcfunction",
      title: "data > test > function > summon",
      read("文件/function/summon_interaction/summon.mcfunction")
    )
+ + #codebox("clone ~ ~ ~ ~9 ~6 ~5 ~ ~ ~7")
  + 复制所需的命令为：
    #codebox("clone ~ ~ ~ ~9 ~6 ~12 ~ ~ ~14")
    源区域大小为$9 times 6 times 12 = 648 < 65536$，所以不需要修改 `max_block_modifications` 的默认值。
  + #codebox("clone ~ ~ ~ ~9 ~6 ~26 ~ ~ ~28
clone ~ ~ ~ ~9 ~6 ~54 ~11 ~ ~
clone ~ ~ ~ ~20 ~6 ~54 ~22 ~ ~
clone ~ ~ ~ ~42 ~6 ~54 ~44 ~ ~
clone ~ ~ ~ ~20 ~6 ~54 ~88 ~ ~")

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
    columns: (auto, auto, auto, auto, auto),
    [记分项], text(black)[`#column0`], text(black)[`#column1`], text(black)[`#column2`], text(black)[`#column3`],
    [`[row.0]`], [23], [-47], [0], [198],
    [`[row.1]`], [9], [18], [-3], [-12],
    [`[row.2]`], [-67], [5], [-300], [0]
  )
  由此可见被存储的数据需要为假名 `#column1` 在 `[row.2]` 上的分数，故B项符合要求。

= 文本组件与聊天类型
+ D

  第1个译文变量的写法应为 `%1$s`。
+ B

  注意区分 `§f` 和 `§r`：`§f` 是白色，`§r` 是重置为默认格式，白色不能等同于默认格式，应为成书和告示牌上的文本组件默认格式为黑色，故A项错误。D项空格的格式与文本组件不相同，故D项不符合要求。
+ B

  命令 `/say` 中的目标选择器可以被解析，因此消息结果是所有实体的名字。
+ D

  选项A输出的结果为：#text_component("[@]* * *")。

  选项B是向玩家 `*` 发送私信，不会在聊天栏中返回内容。

  选项C有语法错误。

  选项D输出的结果为：#text_component("* * *")。第一个#text_component("*")是命令 `/me` 返回内容的前缀，第二个#text_component("*")是命令方块的名称，第三个#text_component("*")是 `/me` 定义的动作。
+ + `/say Datapack is loaded.`
  + `/me 正在编写数据包`
  + `/msg Waterman54321 我正在编写数据包。`，用 `/tell` 和 `/w` 也行。
  + `/teammsg Datapack is loaded.`，用 `/tm` 也行。

= 存档格式
+ B

  需要的命令为 `/ride B mount A`，故A项错误。展示实体可以为乘客，故C项错误。执行 `/ride` 要求乘客不能已经骑乘在某个实体上，故D项错误。
+ A
  
  玩家经验值总量的公式为#box(inset: (y: 0.5em))[$display(f(L) = cases(
    L^2 + 6L &"," &0 lt.eq.slant L lt.eq.slant 16,
    2.5 L^2 - 40.5 L + 360 &"," &17 lt.eq.slant L lt.eq.slant 31,
    4.5 L^2 - 162.5 L + 2220 &"," &L gt.eq.slant 32
  ))$]，对于任意的经验值总量$X$，其对应的经验等级为$floor(f^(-1)(X))$。计算$floor(f^(-1)(102)) = 7$，则当前经验等级为7。又$f(7) = 91$，$f(8) = 112$，知7级的最大经验值总量为111，为了将此玩家的经验值提升到该等级的最大经验值，可以将经验值在原本的基础上加9。A项符合要求。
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
+ D

  由经验值及经验等级的换算关系：
  $ f(L) = cases(
    L^2 + 6L &"," &0 lt.eq.slant L lt.eq.slant 16,
    2.5 L^2 - 40.5 L + 360 &"," &17 lt.eq.slant L lt.eq.slant 31,
    4.5 L^2 - 162.5 L + 2220 &"," &L gt.eq.slant 32
  ) $
  知112点经验值的等级正好为8级，于是可以直接用C项的命令指定经验等级。
+ + `/random value 0..9`
  + `/enchant @s sharpness 5`
  + `/recipe give @s minecraft:repeater`
  + `/ride @s mount @n[type=cow]`
  + `/weather thunder`
+ 本题无需使用经验值总量分段函数来模拟计算，玩家的经验值总量存储于玩家数据格式中的 #icon("nbt-int") `XpTotal`，因此只需要获取这个路径下的数据，将它存入目标路径：
  #codebox("data modify storage io temp set from entity @s XpTotal")
+ 由经验值总量计算公式：
  $ f(L) = cases(
    L^2 + 6L &"," &0 lt.eq.slant L lt.eq.slant 16,
    2.5 L^2 - 40.5 L + 360 &"," &17 lt.eq.slant L lt.eq.slant 31,
    4.5 L^2 - 162.5 L + 2220 &"," &L gt.eq.slant 32
  ) $
  考察$f(32) = 4.5 times 32^2 - 162.5 times 32 + 2220 = 1628$，知12345总量的经验值等级大于等于32级。求$floor(f^(-1)(12345))$，令$4.5x^2 - 162.5x + 2220 = 12345$，解得$x_1 approx 68.809896$，$x_2 approx -32.698785$（舍），因而12345总量对应的等级$L = 68$。又$f(68) = 4.5 times 68^2 - 162.5 times 68 + 2220 = 11978$，则经验值为$12345 - 11978 = 367$。综上所述，命令为
  #codebox("xp set @s 68 levels")
  #codebox("xp set @s 367 points")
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
+ 崩溃原因是 `Ticking entity`，说明有实体发生了错误，游戏无法加载这个实体的数据。后文的 `Entity being ticked` 明确指出发生错误的实体是一个风弹，这个风弹位于区域$[-1,-1]$，区段坐标为$[-1,0,-1]$，局部方块坐标$[15,2,13]$。可行的解决办法是删除这个实体并向Mojang报告漏洞。

= 记分板
+ C

  注意修改的应为玩家的数字格式而不是整个变量的数字格式，同时使用 `fixed` 模式。
+ #codefile(
    lang: "mcfunction",
    title: "data\\timer\function\load.mcfunction",
    read("文件/function/timer/load.mcfunction")
  )
  #codefile(
    lang: "mcfunction",
    title: "data\\timer\function\main.mcfunction",
    "#增加时间刻度
scoreboard players add #time time 1

#计算一次时分秒
scoreboard players operation #time hour = #time time
scoreboard players operation #time hour /= #3600 constant
scoreboard players operation #time second = #time time
scoreboard players operation #time second %= #3600 constant
scoreboard players operation #time minute = #time second
scoreboard players operation #time minute /= #60 constant
scoreboard players operation #time second %= #60 constant

#输出计算的结果
tellraw @a [{score:{objective:\"hour\",name:\"#time\"}},\":\",{score:{objective:\"minute\",name:\"#time\"}},\":\",{score:{objective:\"second\",name:\"#time\"}}]

#1秒后循环
schedule function timer:main 1s replace"
  )

= 命令/execute
+ B

  A项会使 `if predicate disease:van_door_tip` 判断不通过，视为分支执行中断，故A项错误。同理，B项是正确的。C项会使 `as @n[type=interaction,tag=van_door_interactable]` 无法选中任何实体，因此无法创造分支，视为执行中断，故C项错误。函数不存在会使 `run` 子命令执行失败，故D项错误。
+ B

  命令 `/execute` 使用广度优先算法，列出这条命令的所有分支情况如下：
  #figure(
    caption: "",
    image("图片/execute生成标记.png", width:30em)
  )
  可见一共有10个标记。
+ A

  `summon` 子命令每次只能生成一个实体并将其设为命令执行者，故不会产生新分支。
+ 先将命令执行者更改为所有的狼，所有已驯服的狼（狗）必有其主人，而对于所有未被驯服的狼，其没有主人，因此不会有任何与之有关系的玩家被选择。这样就可以进一步选择到所有有狗的主人：
  #codebox("execute as @e[type=wolf] on owner run tellraw @s [\"\",{text:\"[提示]\",color:\"green\"},\" 你可以通过狗尾巴的角度判断它的生命值\"]")
+ *方法一*#h(1em)`if entity` 的执行结果是存在的符合要求的实体数量，因此 `if entity @a` 能够返回玩家总数，命令为：
    #codebox("execute store result score #player_count var if entity @a")
    *方法二*#h(1em)命令 `/list` 的执行结果是玩家总数，因此命令可以是
    #codebox("execute store result score #player_count var run list")
+ 通常认为交换两个变量需要一个“中间变量”（如：A$arrow.r$C, B$arrow.r$A, C$arrow.r$B），这是因为普通的程序逻辑是动态的：如果先移动了A，那么B在寻找“最远的人”时，看到的A已经换了位置。

    根据 `/execute` 的执行准则，首先用 `at` 获取位置A和位置B，此时产生了2条分支。随后在不改变已存位置的前提下，用 `as` 寻找这两个位置对应的另一个位置的玩家 `@a[tag=swap,sort=furthest,limit=1]`，由于后续子命令无法影响先前已确定的分支，`/execute` 会分别为上述两个分支寻找执行者。此时2条分支会分别执行 `/tp`，故只需要一条命令就可以交换这两个玩家：
    #codebox("execute at @a[tag=swap] as @a[tag=swap,sort=furthest,limit=1] run tp ~ ~ ~")

= 纹理
+ + 本题首先要确定的是动画的帧数，计算得到$128 div 16 = 8$帧，这8帧的序号为0到7，根据题意，字段 `frames` 的列表中需要倒序排列。
    #codefile(
      lang: "json",
      title: "assets\minecraft\textures\custom\may.png.mcmeta",
      read("文件/textures/may.png.mcmeta")
    )
  + 需要修改 `blocks.json`，在列表中添加一个元素 `{"type":"single","resource":"custom\may"}`。

= 模型
+ B

  对纹理映射，如果其像素坐标为$(x,y)$，则实际坐标为#box(inset: (y: 0.5em))[$(display(frac(x w,16)),display(frac(y h,16)))$]。本题纹理的宽$w=24$，高$h=24$。映射起点为左上角，像素坐标为$(0, 5)$，终点为右下角，像素坐标为$(16, 6)$。故起点的实际坐标为$(0, 3.33333)$，终点的实际坐标为$(16, 4)$。
+ C

  #icon("nbt-bool") `normalize` 为 `true` 时，返回的是物品数量和最大堆叠数之比。堆叠数大于等于10时，使用 `minecraft:item/more_diamonds` 这个模型，此时 #icon("nbt-float") `threshold` 的值是$10 div 64 = 0.15625$。堆叠数大于等于32时，使用 `minecraft:item/even_more_diamonds` 这个模型，此时 #icon("nbt-float") `threshold` 的值是$32 div 64 = 0.5$。故C项是正确的。
+ B

  不妨按$x O z$平面绘图。原版的 `minecraft:block/cube` 模型位于位置$A$，沿东北方向移动后，模型位于位置$B$。`to` 指定的位置一定位于 `from` 的东南上方，可于下图中指出，这个位置为`[ 0, 16, 32 ]`。
  #figure(
    caption: "",
    image("图片/方块模型位移.png", width: 16em)
  )
+ B

  条件内有一个OR元素，则 `{"AND":[{"power":"0|1","north":"!none"},{"power":"!14|15","west":"side"}]}` 和 `{ "east": "side" }` 两者只需满足其中一者就可以应用此模型。显然选项B中有一项方块状态就为 `east=side`，满足条件，匹配成功。
  
  下面分析其他三个选项为何不匹配：`OR` 的第一个元素 `AND` 内也有两个元素，`{"power":"0|1","north":"!none"}` 和 `{"power":"!14|15","west":"side"}`，检查 `power` 属性，第一个元素规定 `power` 属性必须为 `0` 或 `1` 的任意一值，第二个元素规定 `power` 属性不能为 `14` 和 `15`。对其取与，则 `power` 属性必须为 `0` 或 `1` 的任意一值，因此C、D两项不匹配。同时，`north` 属性不能为 `none`，`west` 属性必须为 `side`，因此A项不匹配。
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

= 声音
+ D

  声音事件的命名空间由 `sounds.json` 所处的命名空间决定，而不是在 `sounds.json` 文件内定义。本题中文件内又定义了一个命名空间，故该声音事件不合法，不会被识别。
+ + 由 `/playsound` 的语法
    #codebox("playsound <sound> [<source>] [<targets>] [<pos>] [<volume>] [<pitch>] [<minVolume>]")
    知此声音以 `player` 的名义播放，则在选项中需要开启玩家类别的声音。
  + 根据命令的参数，此声音的声源为$(0,0,0)$，则目标位置与声源的距离为$ sqrt((-699)^2+(-43)^2+57^2) approx 702.64 $
    根据默认衰减率16，音量为5的一个声音在702.64格远位置的音量为$ 5-702.64 div 16 = -38.915 < 0 $
    故此处无法听到声音，命令设置的参数不合适。

    修改方法可以有两种，第一种是修改命令中的 `[<volume>]` 参数，设这个参数的值为$v$，当$(-699,-43,57)$的音量大于零时，有$ v - (sqrt((-699)^2+(-43)^2+57^2)) / 16 > 0 $
    解之得$v > 43.92$，则命令可以修改为
    #codebox("playsound minecraft:ambient.cave player @a 0 0 0 43.92 1")
    第二种方法是放置补偿音量，补偿音量大于零即可，如
    #codebox("playsound minecraft:ambient.cave player @a 0 0 0 43.92 1 1")
  + #codebox("execute at @a playsound minecraft:ambient.cave player @s 0 0 0 5 1")

= 函数
+ D

  在函数中，`\` 符可以识别换行，使换行前后识别为同一条命令。本题中的函数有三行，第一行末尾有 `\`，第二行末尾没有 `\`，则第一条命令被识别为
  #codebox("tellraw @a \"\\\\\"\\\\\"")
  检查该命令发现无语法错误，返回的文本为 `\"\\`。然而第三行不是一条合法的命令，故此函数不会被识别，没有运行结果。
+ B

  `/execute` 每一个执行到的非 `run` 子命令算1条，因此计2条。`run` 子命令的条数等于成功执行的分支数量，此处一共有10个标记，会产生10个正常执行的分支，因此计10条。这些分支每个分别运行了一次连锁执行数量为5的函数，计50条。故连锁执行命令的数量为62。
+ + 由于 `#player` 在 `[i]` 上的分数为15，因此执行 `minecraft:rank_high` 这个函数。在 `minecraft:rank_high` 内部，首先给这个分数加6，$15+6=21$，随后执行函数 `minecraft:rank_medium`，将这个分数除以2，得到10。接下来回到 `minecraft:rank_high` 中，给这个分数减去3，得到7。于是 `minecraft:main` 的返回值为7。
  + 设初始分数为$i$，当$i gt.eq.slant 12$的时候，返回值为#box(inset: (y: 0.5em))[$display(floor((i+6)/2)-3)$]；
  
    当 $i lt.eq.slant 5$的时候，返回值为0；

    当 $6 lt.eq.slant i lt.eq.slant 11$的时候，返回值为#box(inset: (y: 0.5em))[$display(floor(i/2))$]。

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
+ A

  对于盔甲纹饰：`data\<命名空间>\trim_pattern\<盔甲纹饰>.json` 内的字段 `asset_id` 是一个盔甲纹饰纹理。

  对于狼的种类：`data\minecraft\wolf_variant\<狼变种>.json` 内的字段 `angry_texture`、`tame_texture` 和 `wild_texture` 均需要使用纹理。

  对于唱片机曲目：`data\<命名空间>\jukebox_song\<唱片机曲目>.json` 内的字段 `sound_event` 需要引用声音事件。

  对于旗帜图案：`data\minecraft\banner_pattern\<旗帜图案>.json` 内的字段 `asset_id` 需要解析旗帜图案的资源包纹理文件位置，`translation_key` 需要翻译键名。
+ C

  时间标记 `night` 表示的时间为一天中第13000刻。
+ A

  一个月相周期长达8游戏日，每游戏日的长度为24000 gt，因此要跳转至下一月相周期的同一时间，需要将时间增加$24000 times 8 = 19200$gt，A选项符合要求。
+ + 最合理的设计是将幻术师发射的箭作为伤害的直接来源，幻术师作为伤害的实际来源。命令为
    #codebox("execute at @s run damage @s 11 redemption:curse by @n[type=arrow] from @n[type=illusioner]")
  + 文件如下所示：
    #codefile(
      lang: "json",
      title: "data > redemption > damage_type > curse.json",
      read("文件/damage_type/curse.json")
    )
+ + `/time set 6000`
  + `/gamerule advance_time false`
  + `day` 等于 `DayTime / 24000`，所以返回值为0。

= 自定义世界生成
+ C

  数据包命名空间下 #icon("folder") `structure` 存储的是结构模板，放置结构模板的命令为 `/place template`
+ D

  自定义世界生成模块内各文件的引用关系如下图所示：
  #figure(
    caption: "",
    image("图片/自定义世界生成模块引用.png", width: 22em)
  )
  可见噪声设置可以被维度引用，而不能被维度类型引用，故D项错误。
+ C

  比较两个变换是否相同，不妨可以比较这两种变换使用的变换矩阵是否相同。现仅考虑$x O z$方向上的变换。记住结构方块上的旋转均为沿$y$轴负方向俯视的顺时针旋转， `←→` 是以$x$轴为对称轴进行镜像，`↑↓` 是以$z$轴为对称轴进行镜像。且镜像变换一定在前，旋转变换一定在后。

  记结构上一点相对于变换原点的坐标为$(x,z)$，`↑↓` 变换改变的是$x$坐标的符号，易得其变换矩阵#box(inset: (y: 0.5em))[$display(mat(-1, 0; 0, 1))$]；`←→` 变换改变的是$z$坐标的符号，易得其变换矩阵#box(inset: (y: 0.5em))[$display(mat(1, 0; 0, -1))$]。

  接下来计算旋转变换的矩阵，设旋转角度为$θ$，旋转矩阵为#box(inset: (y: 0.5em))[$display(mat(cos theta, -sin theta; sin theta, cos theta))$]，不旋转的矩阵为$bold(E)$，旋转 `90` 的矩阵为#box(inset: (y: 0.5em))[$display(mat(0, -1; 1, 0))$]，旋转 `180` 的矩阵为#box(inset: (y: 0.5em))[$display(mat(-1, 0; 0, -1))$]，旋转 `270` 的矩阵为#box(inset: (y: 0.5em))[$display(mat(0, 1; -1, 0))$]。

  因此旋转 `180`、翻转 `↑↓` 变换使用的矩阵为#box(inset: (y: 0.5em))[$display(mat(-1, 0; 0, -1)mat(-1, 0; 0, 1)=mat(1, 0; 0, -1))$]。考查四个选项：不作任何变换使用的矩阵为$bold(E)$；旋转 `270`，翻转 `←→` 使用的矩阵#box(inset: (y: 0.5em))[$display(mat(0, -1; 1, 0)mat(1, 0; 0, -1)=mat(0, 1; 1, 0))$]；旋转 `0`，翻转 `←→` 使用的矩阵#box(inset: (y: 0.5em))[$display(mat(1, 0; 0, -1))$]；旋转 `90`、不翻转使用的矩阵为#box(inset: (y: 0.5em))[$display(mat(0, -1; 1, 0))$]。C项的矩阵与题设的矩阵一致。
+ 游戏日志中说明：发生错误的地方为自定义生物群系 `backrooms:level0_normal`，文件 #icon("json") `backrooms:worldgen/biome/level0_normal.json` 无法解析。日志后文说明了原因：
  #codefile(
    lang: "txt",
    title: "",
    "java.lang.IllegalStateException: Failed to get element ResourceKey[minecraft:sound_event / backrooms:ambient.level0]"
  )
  说明声音事件 `backrooms:ambient.level0` 的资源路径未能找到。需要注意的一点是，声音事件是注册表中的一类资源，它虽然能由 #icon("json") `sounds.json` 定义，但是资源包作用的对象是客户端。显然 `backrooms:ambient.level0` 是自定义的声音事件，这些声音事件无法进行数据驱动，也就不能由服务端识别，不存在于注册表内。

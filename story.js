/* ============================================================
   《艾尔德兰：不灭之月》 剧情脚本 · 全剧情版（第1-101章）
   数据来源：《灾厄女巫？我不是善良玩家吗！》前100章 + 原创终章
   原作第100章断更，终章按"金穗月30日献祭仪式"线索原创收尾
   修改对白 / 任务目标 / 奖励，只改这个文件即可
   ============================================================ */

window.STORY = {

  meta: {
    title: "艾尔德兰：不灭之月",
    subtitle: "灾厄女巫 · 全剧情版",
    defaultName: "巫尧",
    version: "1.0"
  },

  /* ---------- 物品图鉴 ---------- */
  items: {
    silver:    { name: "银币",           icon: "◉", desc: "艾尔德兰通用货币。内测礼包送了100枚，但你应该先去翻尸体。" },
    robe:      { name: "破损的学徒法袍", icon: "▤", desc: "垃圾不要。" },
    dagger:    { name: "精钢匕首",       icon: "†", desc: "物理攻击+8 / 敏捷+2，造成弱点伤害时必定暴击。" },
    potion:    { name: "劣质药水",       icon: "◍", desc: "恢复20点生命。浑浊的绿色液体里还飘着没化开的沉淀物。" },
    badge:     { name: "猎巫人徽章",     icon: "✦", desc: "铜质圆徽，浮雕着交叉的火炬与锁链。背面刻着模糊的编号。" },
    core:      { name: "领地核心",       icon: "◆", desc: "建领地用的。放下来，就能长出一座小屋。" },
    seed:      { name: "魔法种子",       icon: "❀", desc: "内测礼包里的东西，种下去会怎样谁也不知道。" },
    grass:     { name: "风语草",         icon: "❧", desc: "叶片上的露珠在双月之下泛着微光。" },
    mushroom:  { name: "月光菇",         icon: "♣", desc: "只在夜里发亮的路边小东西。" },
    glowgrass: { name: "荧尾草",         icon: "❉", desc: "叶尖会在夜里拖出淡绿色的尾迹，惊起几只荧光飞虫。" },
    bow:       { name: "封魔弩",         icon: "⌁", desc: "物理攻击+15，对魔法生物伤害+10%。" },
    arrow:     { name: "封魔箭",         icon: "⌇", desc: "有30%概率破坏魔力环流。只剩两支了。" },
    key:       { name: "传送符石",       icon: "◈", desc: "史诗道具。5000公里以内，1%几率撞上空间乱流。已经撞过了。" },
    core2:     { name: "魔核",           icon: "●", desc: "浊化生物的核心。回蓝与领地升级的通用材料，地精商行高价回收。" },
    nivia:     { name: "尼维亚之石",     icon: "◈", desc: "史诗。净化产物，估价单颗18万金币。法阵、附魔、符文、魔药通用。" },
    note:      { name: "巫之笔记",       icon: "▢", desc: "史诗。月茧随信附上的东西。扉页只有一句话：别相信月亮。" },
    moonMark:  { name: "月光烙印",       icon: "☾", desc: "西尔维亚留下的印记。师徒名分，就此定下。" },
    dust:      { name: "抑魔粉尘",       icon: "✳", desc: "撒出后30分钟内所有法术失效——对谁都一样。达里安的手笔。" },
    token:     { name: "塔主凭证",       icon: "✚", desc: "星辰之塔塔主的身份凭证。现在它是你的了。" },
    pearl:     { name: "海洋之心碎晶",   icon: "❖", desc: "史诗。归墟潮汐：半径20米无差别碾压。你没舍得用。" }
  },

  /* ---------- 角色定义（敌人均可被攻击） ---------- */
  npcs: {
    cori:    { name: "法师学徒 · 科里", role: "hostile",  hp: 45,  color: "#ece8f5", tag: "灰ID" },
    soldier: { name: "普通士兵",        role: "hostile",  hp: 28,  color: "#9c8560", tag: "白ID" },
    leader:  { name: "猎巫人 · 马库斯", role: "hostile",  hp: 95,  color: "#7a6a58", tag: "灰ID" },
    archer:  { name: "猎魔人 · 艾登",   role: "hostile",  hp: 55,  color: "#9c8560", tag: "白ID" },
    john:    { name: "村长 · 老约翰",   role: "villager", hp: 30,  color: "#8a7965", tag: "村民" },
    villager:{ name: "灰烬村村民",      role: "villager", hp: 25,  color: "#a3937c", tag: "村民" },
    mulberry:{ name: "多莉大婶",        role: "villager", hp: 25,  color: "#c08fa0", tag: "村民" },
    /* 第12章起的新敌人 */
    wolf:    { name: "浊化森林狼",      role: "hostile",  hp: 200, atk: 7,  tag: "精英" },
    owl:     { name: "浊化猫头鹰",      role: "hostile",  hp: 400, atk: 9,  tag: "精英" },
    evan:    { name: "法师 · 埃文",     role: "hostile",  hp: 180, atk: 8,  tag: "灰ID" },
    giles:   { name: "法师 · 贾尔斯",   role: "hostile",  hp: 220, atk: 9,  tag: "灰ID" },
    mody:    { name: "法师 · 莫迪",     role: "hostile",  hp: 160, atk: 8,  tag: "灰ID" },
    oum:     { name: "镇长 · 欧姆",     role: "hostile",  hp: 140, atk: 8,  tag: "灰ID" },
    mageR:   { name: "红袍法师",        role: "hostile",  hp: 90,  atk: 7,  tag: "白ID" },
    mageB:   { name: "蓝袍法师",        role: "hostile",  hp: 110, atk: 8,  tag: "白ID" },
    esther:  { name: "塔主 · 埃斯特",   role: "hostile",  hp: 320, atk: 10, tag: "灰ID" },
    logan:   { name: "骑兵队长 · 洛根", role: "hostile",  hp: 170, atk: 9,  tag: "灰ID" },
    rider:   { name: "佩瓦镇骑兵",      role: "hostile",  hp: 60,  atk: 6,  tag: "白ID" },
    sage:    { name: "大贤者 · 奥菲",   role: "hostile",  hp: 680, atk: 12, tag: "BOSS" }
  },

  /* ---------- 任务卡（第1-101章） ---------- */
  quests: [
    {
      id: "q0", chapter: 1,
      title: "序章：新生",
      desc: "检测到时代异常，原定任务无法完成，正在重新生成主线任务……",
      objectives: [
        { id: "read",   text: "阅读内测邀请邮件" },
        { id: "escape", text: "从火刑架上逃脱" },
        { id: "avoid",  text: "至少避开第一波追兵" }
      ],
      reward: { xp: 200, skills: ["鉴定术"], items: ["core", "silver"], silver: 20 },
      note: "建议等级：Lv.5（游戏的建议等级没有参考价值）"
    },
    {
      id: "q1", chapter: 3,
      title: "战利品",
      desc: "击杀敌人后掉落物会自动拾取。剩下的，就是鉴定这些来路不明的东西。",
      objectives: [
        { id: "loot",     text: "收集战斗掉落的物品（自动完成）" },
        { id: "identify", text: "使用鉴定术识别一份物品" }
      ],
      reward: { xp: 12, items: ["robe", "potion"] },
      note: "击杀经验：士兵 11.6 / 法师学徒 23.2（智力8加成16%）"
    },
    {
      id: "q2", chapter: 4,
      title: "灰烬村",
      desc: "老约翰这辈子没见过这么邪门的事。",
      objectives: [
        { id: "enter",   text: "走进灰烬村" },
        { id: "scare",   text: "让村民知道你有多可怕（可选）", optional: true },
        { id: "herb",    text: "拔起一株路边的草" }
      ],
      reward: { xp: 30, items: ["seed"] },
      note: "攻击非敌对目标：扣除50%当前魔力，且不可恢复。禁止恐吓平民。"
    },
    {
      id: "q3", chapter: 6,
      title: "图鉴",
      desc: "图鉴功能将在 1 级开启。可你连自己几级都懒得看。",
      objectives: [
        { id: "collect", text: "采集 3 种不同的植物", need: 3 }
      ],
      reward: { xp: 40 },
      note: "十个分类图鉴：植物、动物、矿物、法阵、炼金、魔药、法术、美食、装备、种族。"
    },
    {
      id: "q4", chapter: 7,
      title: "猎巫人",
      desc: "北边的林子里有一堆篝火。还有两个自称猎巫人的倒霉蛋。",
      objectives: [
        { id: "meet", text: "找到北边篝火旁的猎巫人" }
      ],
      reward: { xp: 20 },
      note: "「万一真找到了，咱们也得装没看见，懂吗？」"
    },
    {
      id: "q5", chapter: 8,
      title: "Lv.1",
      desc: "你终于想起来了——该看一眼自己的等级。",
      objectives: [
        { id: "kill", text: "解决马库斯和艾登" },
        { id: "loot", text: "收拾他们的战利品" }
      ],
      reward: { xp: 200 },
      note: "「你以为我们这些破铜烂铁真能对付魔女吗？」"
    },
    {
      id: "q6", chapter: 10,
      title: "传送符石",
      desc: "随机传送跟开盲盒一样有趣。总会有开到雷的时候。",
      objectives: [
        { id: "use", text: "回到篝火旁使用传送符石（E）" },
        { id: "out", text: "活着走出黑泥沼泽" }
      ],
      reward: { xp: 50 },
      note: "【传送符石（史诗）】5000 公里以内，1% 几率撞上空间乱流。"
    },
    {
      id: "q7", chapter: 11,
      title: "领地",
      desc: "护盾值 100100 / 核心生命值 100100 / 繁荣度 50 / 范围 15×15 米。",
      objectives: [
        { id: "build", text: "在沼泽北岸的高地建立领地（E）" }
      ],
      reward: { xp: 100 },
      note: "一座小屋凭空出现在空地上，木墙散发出特有的清香。"
    },
    /* ===== 第12-29章：净化者与地精商会 ===== */
    {
      id: "q8", chapter: 12,
      title: "净化者",
      desc: "领地北边就是月光森林。浊化生物在里面越养越肥。",
      objectives: [
        { id: "purge", text: "净化浊化森林狼（HP 200，弱点头部）" },
        { id: "weave", text: "跟地精商人学自创法术" },
        { id: "owl",   text: "净化浊化猫头鹰（HP 400，当心音波尖啸）" }
      ],
      reward: { xp: 400, items: ["nivia"] },
      note: "【尼维亚之石（史诗）】估价单颗 18 万金币。法阵、附魔、符文、魔药通用。"
    },
    /* ===== 第30-38章：番草村来的医师 ===== */
    {
      id: "q9", chapter: 30,
      title: "番草村来的医师",
      desc: "青河镇的药草铺里，有位咳个不停的年轻医师。",
      objectives: [
        { id: "meet", text: "遇见医师 · 贝尼塔（往东走，青河镇）" },
        { id: "heal", text: "治好她的咳疾（靠近后按 E）" }
      ],
      reward: { xp: 150, skills: ["回春术"] },
      note: "「我有个朋友……她也是这样的光。她叫希尔娜。」"
    },
    /* ===== 第39-49章：青河镇之变 ===== */
    {
      id: "q10", chapter: 39,
      title: "青河镇之变",
      desc: "法师协会的人来了。水火相遇，会蒸汽爆炸。",
      objectives: [
        { id: "trio",   text: "反杀法师三人组（埃文/贾尔斯/莫迪）" },
        { id: "letter", text: "搜查月茧的来信" },
        { id: "oum",    text: "终结镇长欧姆" }
      ],
      reward: { xp: 500, items: ["note"] },
      note: "【巫之笔记（史诗）】扉页只有一句话：别相信月亮。"
    },
    /* ===== 第50-60章：精灵导师 ===== */
    {
      id: "q11", chapter: 54,
      title: "精灵导师",
      desc: "月圆之夜，歪脖子橡树底下多了一个尖耳朵的影子。",
      objectives: [
        { id: "sylvia", text: "在歪脖子橡树下见西尔维亚" }
      ],
      reward: { xp: 300, items: ["moonMark"] },
      note: "「我要全部抢回来。」——「这句话，我等你说了八百年。」"
    },
    /* ===== 第61-82章：领地建设期 ===== */
    {
      id: "q12", chapter: 61,
      title: "领地稳固",
      desc: "升级领地需要魔核×3。而升级期间——护盾失效。",
      objectives: [
        { id: "upgrade", text: "收集魔核×3 并升级领地到 Lv.2（石台按 E）" },
        { id: "siege",   text: "守住护盾失效的领地（两波攻势）" },
        { id: "well",    text: "月井落成" }
      ],
      reward: { xp: 1000 },
      note: "【月井】储能 12000。辉月充能 7/小时，银月 10，双月同辉 15。"
    },
    /* ===== 第83-95章：肯恩领阴谋 ===== */
    {
      id: "q13", chapter: 83,
      title: "肯恩领",
      desc: "契索城的酒馆里，有个爱撒谎的家伙在等人救。",
      objectives: [
        { id: "dariian", text: "在契索城见到达里安（往东南走）" },
        { id: "inn",     text: "八法师酒馆之战（用抑魔粉尘）" },
        { id: "esther",  text: "拿到塔主凭证" }
      ],
      reward: { xp: 1200, items: ["token", "pearl"] },
      note: "金穗月30日，大贤者会议正式通知星辰之塔执行：肯恩领全域献祭。"
    },
    /* ===== 第96-100章：扩张 ===== */
    {
      id: "q14", chapter: 96,
      title: "扩张",
      desc: "佩瓦镇的先遣骑兵正在逼近灰烬村。",
      objectives: [
        { id: "riders", text: "击溃佩瓦镇先遣骑兵（村口土路）" }
      ],
      reward: { xp: 800 },
      note: "藤蔓从泥土里炸出来，把骑兵连人带马捆成一串粽子。"
    },
    /* ===== 第101章：原创终章 ===== */
    {
      id: "q15", chapter: 101,
      title: "终章：不灭之月",
      desc: "星辰之塔的大厅里，法阵底下刻着肯恩领二十七万个名字。",
      objectives: [
        { id: "tower", text: "登上星辰之塔（东北方塔门，按 E）" },
        { id: "sage",  text: "粉碎献祭仪式（BOSS：大贤者 · 奥菲）" }
      ],
      reward: { xp: 2000 },
      note: "「我来抢东西的。你们协会，抢了我很多同类。」"
    }
  ],

  /* ---------- 剧情脚本指令 ----------
     say/narr/choice/goto/obj/spawn/spawnAt/stat/flag/reward/end/fade/emote */

  scripts: {

    /* ===== 第2章：火球术 —— 开局 ===== */
    intro: [
      { t:"narr",  text:"淡蓝色的光幕在眼前展开。银辉之月悬在视野正上方，大得不可思议。" },
      { t:"say",   who:"系统", text:"欢迎来到《艾尔德兰：不灭之月》" },
      { t:"say",   who:"系统", text:"在时间尚未拥有名字的年代，众……" },
      { t:"say",   who:"系统", text:"最年轻的神……" },
      { t:"narr",  text:"文字出现实在太慢。你直接按下跳过全部。" },
      { t:"say",   who:"系统", text:"检测到时代异常，原定任务无法完成，正在重新生成主线任务……" },
      { t:"say",   who:"系统", text:"序章：新生。前置任务 0-1：逃离火刑架。建议等级：Lv.5。" },
      { t:"narr",  text:"众所周知，游戏的建议等级没有参考价值。" },
      { t:"say",   who:"系统", text:"法术栏已装载唯一技能：【火球术】。施法消耗10点魔力，有效距离20米。" },
      { t:"narr",  text:"脚下的柴火已经烧起来了，烟味直直灌进鼻腔。" },
      { t:"say",   who:"系统", text:"任务目标：1. 从火刑架上逃脱。2. 至少避开第一波追兵。" },
      { t:"narr",  text:"十几个村民半包围着，两个穿皮甲的士兵和一个白袍人站在最前端。" },
      { t:"narr",  text:"村民和士兵头顶白色ID，那个白袍人却是灰色ID——怎么也能算个小BOSS。" },
      { t:"obj",   quest:"q0", id:"read", done:true },
      { t:"spawn", type:"soldier", x:470, y:120 },
      { t:"spawn", type:"soldier", x:530, y:140 },
      { t:"spawn", type:"cori",    x:500, y:160 },
      { t:"flag",  key:"fightStarted", value:true },
      { t:"say",   who:"科里", text:"保护我！快保护我！我是法师协会的注册学徒！我死了你们都得偿命！" }
    ],

    /* ===== 第3章：战后 ===== */
    afterFight: [
      { t:"narr",  text:"火球穿过他的胸膛，留下粒子们兴奋地舞动。" },
      { t:"say",   who:"科里", text:"你敢杀我，整个法师协会的人都会通缉你！" },
      { t:"narr",  text:"【击杀法师（学徒），经验+23.2】" },
      { t:"narr",  text:"咦？掉落物直接飞进背包了。这个内测版本倒是挺贴心。" },
      { t:"obj",   quest:"q0", id:"escape", done:true },
      { t:"obj",   quest:"q0", id:"avoid",  done:true },
      { t:"reward",xp:200, skills:["鉴定术"], items:["core"], silver:20 },
      { t:"end",   quest:"q0" },
      { t:"say",   who:"系统", text:"任务完成：序章：新生。经验+200，鉴定术，领地核心×1，银币+20。" },
      { t:"narr",  text:"200点经验刚好够升一级。" },
      { t:"say",   who:"系统", text:"新任务：战利品。技能【鉴定术】已解锁，按 Q 或点 🔍 识别背包里的物品。" }
    ],

    /* ===== 第4章：NPC视角过场 ===== */
    villageEnter: [
      { t:"narr", text:"——老约翰视角——" },
      { t:"narr", text:"老约翰这辈子没见过这么邪门的事。" },
      { t:"narr", text:"那个女人是凭空出现的。就在村口那棵歪脖子橡树底下，空气扭曲了一下。" },
      { t:"narr", text:"他带着村里几个青壮去查看麦田，手里的榆木拐杖差点掉进路沟里。" },
      { t:"say",  who:"老约翰", text:"有气……应该没死，先抬回村里。" },
      { t:"say",  who:"士兵",   text:"净化税！今年浊化严重，每家三个银币，少一个子儿就拿人来抵！" },
      { t:"say",  who:"科里",   text:"我要的风语草呢？连这点事都办不好吗？" },
      { t:"narr", text:"——等等，科里不是已经死了吗？" },
      { t:"narr", text:"你揉了揉眼睛。这个世界的NPC，好像不太在意已经发生过的事。" },
      { t:"obj",  quest:"q2", id:"enter", done:true }
    ],

    scareVillager: [
      { t:"say",  who:"老约翰", text:"魔、魔女大人……小的什么都不知道！" },
      { t:"narr", text:"【禁止恐吓平民】警告已记录。当前恐惧值上升。" },
      { t:"say",  who:"系统",   text:"攻击非敌对目标将扣除50%当前魔力，且不可恢复。请谨慎选择。" },
      { t:"obj",  quest:"q2", id:"scare", done:true }
    ],

    /* ===== 第6章：图鉴 ===== */
    herbPick: [
      { t:"narr", text:"你百无聊赖地薅了一把路边的草，一不小心连根把整株拔起。" },
      { t:"say",  who:"系统", text:"【点亮？？？，植物图鉴收录+1】" },
      { t:"say",  who:"系统", text:"图鉴功能将在 1 级开启。" },
      { t:"say",  who:"巫尧", text:"咦？" },
      { t:"obj",  quest:"q2", id:"herb", done:true },
      { t:"reward",xp:10 }
    ],

    herbPickMore: [
      { t:"say",  who:"系统", text:"植物图鉴收录+1。" },
      { t:"narr", text:"你把草举到月亮底下看了看。这个世界的植物，都长得很认真。" },
      { t:"reward",xp:5 }
    ],

    q3Start: [
      { t:"say",  who:"系统", text:"新任务：图鉴。目标：采集 3 种不同的植物。" },
      { t:"narr", text:"你打开图鉴界面，倒吸一口凉气。" },
      { t:"narr", text:"十个分类图鉴在视野中铺展开来：植物、动物、矿物、法阵、炼金、魔药、法术、美食、装备、种族。" },
      { t:"say",  who:"巫尧", text:"每个图鉴打开甚至没有条目总数？？？" },
      { t:"say",  who:"系统", text:"收集进度可随时在任务栏查看。" }
    ],

    q3Done: [
      { t:"say",  who:"系统", text:"植物图鉴收录：风语草、月光菇、荧尾草。图鉴 3/10 分类已点亮。" },
      { t:"narr", text:"夜风从北边吹来，带着旷野草木的气息和隐约的凉意。" },
      { t:"narr", text:"林子里有一堆篝火，橘红色的光在树缝间一跳一跳。" },
      { t:"say",  who:"巫尧", text:"有篝火。有人。" },
      { t:"say",  who:"系统", text:"新任务：猎巫人。目标：去北边的篝火看看。" }
    ],

    /* ===== 第7章：猎巫人 ===== */
    hunterCamp: [
      { t:"narr", text:"篝火在夜色中跳动。马库斯往火堆里又添了根柴，火星噼啪炸开，在夜色里溅起几点橙红。" },
      { t:"say",  who:"马库斯", text:"我跟你说，小子，以前——猎巫人，你听过没有？那时候连国王都得设宴款待！" },
      { t:"say",  who:"艾登",   text:"哪有什么猎巫人，不都是猎魔人吗？" },
      { t:"say",  who:"马库斯", text:"长桌要从这头铺到那头，银烛台擦得能照出人影！就连法师协会那群眼高于顶的孙子，见了猎巫队的队长也得规规矩矩站好，尊称一句「阁下」！" },
      { t:"narr", text:"艾登今年 25 岁零四个月，刚通过猎魔十队选拔不到半年。" },
      { t:"say",  who:"马库斯", text:"猎魔协会……哼。现在也不过是法师协会养的一条好狗！" },
      { t:"say",  who:"艾登",   text:"但是有魔女，法师协会不处理吗？" },
      { t:"say",  who:"马库斯", text:"蠢小子！你真信了？魔女消息十回有九回都是假的！" },
      { t:"say",  who:"艾登",   text:"那还有一回呢？" },
      { t:"say",  who:"马库斯", text:"那是疯婆子装神弄鬼呢！" },
      { t:"narr", text:"你很自来熟地坐下了。他们没认出你——灰色ID在他们头顶亮着，像两个走错片场的老演员。" },
      { t:"say",  who:"马库斯", text:"咱们就是个倒霉蛋，去村子里转两圈，找不到魔女就写个无线索的报告，回去交差。" },
      { t:"say",  who:"艾登",   text:"那万一找到了呢？" },
      { t:"say",  who:"马库斯", text:"万一真找到了，咱们也得装没看见，懂吗？" },
      { t:"say",  who:"艾登",   text:"这是为什么？" },
      { t:"say",  who:"马库斯", text:"你以为我们这些破铜烂铁真能对付魔女吗？" },
      { t:"narr", text:"夜风穿过树林，卷起几片枯叶。艾登觉得浑身发冷。" },
      { t:"say",  who:"巫尧",   text:"我还以为是什么隐藏剧情呢，浪费我——" },
      { t:"narr", text:"你的声音忽然顿住。你盯着艾登头顶的ID，眼神专注得可怕。" },
      { t:"obj",  quest:"q4", id:"meet", done:true },
      { t:"choice", options:[
        { label:"坐着听完这段老猎人的牢骚", goto:"hunterListen" },
        { label:"站起来，掌心向上", goto:"hunterFight" }
      ]}
    ],

    hunterListen: [
      { t:"say",  who:"马库斯", text:"混日子嘛，这年头能混一天是一天。等咱们这些人死光了，猎魔人也就彻底进历史书喽。" },
      { t:"narr", text:"他说这话的时候，眼睛一直没离开你袖口的紫色布料。" },
      { t:"say",  who:"马库斯", text:"……你、你不是这个村的吧？" },
      { t:"say",  who:"巫尧",   text:"不是。我是路过做任务的。" },
      { t:"narr", text:"空气安静了三秒。马库斯慢慢把手伸向脚边的剑。" },
      { t:"say",  who:"系统",   text:"【战斗即将开始】猎巫人 · 马库斯，猎魔人 · 艾登。" },
      { t:"goto", key:"hunterFight" }
    ],

    hunterFight: [
      { t:"narr", text:"你站起身，掌心向上。" },
      { t:"say",  who:"马库斯", text:"等等——" },
      { t:"narr", text:"他试图阻止，但双腿瘫软难以站起。" },
      { t:"spawnAt", type:"leader", tx:50, ty:22 },
      { t:"spawnAt", type:"archer", tx:53, ty:26 },
      { t:"flag", key:"hunterFight", value:true },
      { t:"end",  quest:"q4" },
      { t:"say",  who:"系统", text:"新任务：Lv.1。目标：解决马库斯和艾登。" }
    ],

    /* ===== 第8-9章：Lv.1 ===== */
    hunterKilled: [
      { t:"narr", text:"篝火还在烧。两具尸体横在火堆两边，安静得像两个终于下班的老人。" },
      { t:"narr", text:"马库斯的佩剑已经被你提前拿下了。你蹲下来，搜得很仔细。" },
      { t:"say",  who:"系统", text:"获得：铜质猎魔人徽章 ×1、精钢匕首 ×1、劣质治疗药水 ×1、封魔弩 ×1、封魔箭 ×2、银币 +4。" },
      { t:"reward", xp:200, items:["dagger","badge","bow","arrow","potion"], silver:4 },
      { t:"narr", text:"年轻的艾登更穷，兜比脸还干净。除了早就眼馋的弩箭，就只有个还剩两支箭的箭袋。" },
      { t:"say",  who:"巫尧", text:"爆率这么低！会不会设计游戏啊？" },
      { t:"narr", text:"帐篷和帐篷里的东西你也全部拿下。背包负重 7.2kg，极限 40kg，暂时不担心带不走。" },
      { t:"obj",  quest:"q5", id:"kill", done:true },
      { t:"obj",  quest:"q5", id:"loot", done:true },
      { t:"narr", text:"你盘腿在火堆旁坐下，终于想起来看一眼等级。" },
      { t:"say",  who:"系统", text:"属性点 3 点已分配：智力 +1，魔力 +2。图鉴功能全部解锁。" },
      { t:"stat", atk:1, maxMp:2 },
      { t:"narr", text:"马库斯靴子内侧还翻出一枚棱面切割的灰蓝色晶石。" },
      { t:"say",  who:"系统", text:"【传送符石（史诗）】激活后传送至指定坐标，5000 公里以内，有 1% 几率撞上空间乱流。" },
      { t:"reward", items:["key"] },
      { t:"end",  quest:"q5" },
      { t:"say",  who:"系统", text:"新任务：传送符石。目标：回到篝火旁，按 E 使用传送符石。" }
    ],

    /* ===== 第10章：传送符石 ===== */
    teleport: [
      { t:"narr", text:"你把魔力注入符石。晶石内部的褶皱骤然舒展，在你面前撕开一道无形的裂缝。" },
      { t:"narr", text:"透过裂口看对面的世界全是扭曲的碎影，空气中传来一阵短暂的嗡鸣。" },
      { t:"narr", text:"失重感从脚底猛地窜上来，视野骤然一黑。" },
      { t:"flag", key:"tpFlash", value:true },
      { t:"narr", text:"下一秒，你站在一片沼泽中央，一股浓烈的腐臭直冲鼻腔。" },
      { t:"say",  who:"系统", text:"【传送成功！当前位置：黑泥沼泽】——恭喜，你撞上了那 1% 的空间乱流。" },
      { t:"narr", text:"靴子噗地陷进一团软烂的泥浆，脚踝往下全被黑褐色的淤泥裹住。" },
      { t:"narr", text:"水面上漂着一层暗绿色浮萍，大气泡从泥地冒上来，破裂时释放出一小团暗绿色的蠹雾。" },
      { t:"narr", text:"你的血条开始掉。不是慢慢掉——是一秒十点。" },
      { t:"say",  who:"巫尧", text:"……这游戏真贴心。" },
      { t:"obj",  quest:"q6", id:"use", done:true },
      { t:"say",  who:"系统", text:"任务更新：活着走出黑泥沼泽。往北，那边有块高地。" }
    ],

    swampOut: [
      { t:"narr", text:"你连滚带爬地上了岸。回头看一眼，那片黑泥正在缓缓吐出绿色的雾。" },
      { t:"say",  who:"系统", text:"【离开浊化区域】环境伤害停止。" },
      { t:"obj",  quest:"q6", id:"out", done:true },
      { t:"end",  quest:"q6" },
      { t:"narr", text:"背包里那枚领地核心，从第一章开始就一直在发烫。" },
      { t:"say",  who:"系统", text:"新任务：领地。目标：在沼泽北岸的高地建立领地（按 E）。" }
    ],

    /* ===== 第11章：领地 ===== */
    buildDomain: [
      { t:"narr", text:"你把领地核心按进高地上的石台。晶核嵌进石缝，发出一声闷响。" },
      { t:"say",  who:"系统", text:"【领地建立成功！】" },
      { t:"say",  who:"系统", text:"领地等级：Lv.1｜护盾值：100100｜领地核心生命值：100100｜繁荣度：50｜领地范围：15×15米" },
      { t:"narr", text:"一座小屋凭空出现在空地上，木墙散发出特有的清香。" },
      { t:"narr", text:"你根本没耐心等护盾完全成型，早在小屋出现的时候就冲进了门。" },
      { t:"narr", text:"屋内比你想的还要空旷。四壁萧然，地板上看不出接缝。" },
      { t:"say",  who:"巫尧", text:"……就这？家具呢？" },
      { t:"obj",  quest:"q7", id:"build", done:true },
      { t:"end",  quest:"q7" },
      { t:"say",  who:"系统", text:"领地 Lv.1 已建立。北边就是月光森林——浊化生物在里面越养越肥。" },
      { t:"say",  who:"系统", text:"新任务：净化者。目标：北上，净化浊化生物。" }
    ],

    /* ===== 第12章：净化者 ===== */
    q8Start: [
      { t:"say",  who:"系统", text:"新任务：净化者。目标：北上进入月光森林深处。" },
      { t:"narr", text:"领地北边是一片黑压压的老林子。地图上写着：月光森林，浊化区域。" },
      { t:"narr", text:"白天，浊化怪物更多、更狂暴。你带了三瓶劣质药水，觉得够用。" }
    ],

    wolfIntro: [
      { t:"narr", text:"灌木丛哗啦炸开。一头狼从阴影里撞出来——双倍的体格，眼睛是不正常的浊紫色。" },
      { t:"say",  who:"系统", text:"【浊化森林狼】HP 200。弱点：头部。击中头部伤害+30%。经验丰厚，掉落：魔核。" },
      { t:"say",  who:"巫尧", text:"（ID是灰色的。精英怪。）行，开图鉴。" },
      { t:"spawnAt", type:"wolf", tx:36, ty:10 },
      { t:"flag", key:"wolfFight", value:true }
    ],

    merchantsCome: [
      { t:"narr", text:"狼倒下的地方，一颗滚烫的魔核弹了出来，叮的一声飞进背包。" },
      { t:"obj",  quest:"q8", id:"purge", done:true },
      { t:"narr", text:"两个绿色的小个子从树后转出来。手里的算盘打得噼啪响。" },
      { t:"say",  who:"铁锤", text:"尊、尊敬的魔女大人！托帕商行，铁锤！这是我妹妹铜雀！我们是闻着净化的味道来的！" },
      { t:"say",  who:"铜雀", text:"长话短说：尼维亚之石，净化产物，估价单颗十八万金币。您以后净化的东西，我们全包。" },
      { t:"say",  who:"铁锤", text:"第一笔交易：我们教您自创法术，换日后魔核的独家收购权。赚的是您，冒险的也是您。" },
      { t:"say",  who:"系统", text:"【元素编织（专精）已解锁】【火流星】自创成功！" },
      { t:"say",  who:"系统", text:"【火流星】伤害提升至魔力×3，命中后溅射周围敌人（60%伤害）。火球术按 J 施放，已自动升级。" },
      { t:"reward", skills:["火流星"], xp:300 },
      { t:"flag", key:"weaveLearned", value:true },
      { t:"obj",  quest:"q8", id:"weave", done:true },
      { t:"say",  who:"巫尧", text:"火流星。名字土，但好用。" },
      { t:"narr", text:"话音未落，树冠上方传来一声尖啸——浊化猫头鹰带着狼群扑下来了！" },
      { t:"say",  who:"系统", text:"怪物潮来袭：【浊化猫头鹰】HP 400 + 浊化森林狼×2。当心音波尖啸。" },
      { t:"spawnAt", type:"owl",  tx:40, ty:7 },
      { t:"spawnAt", type:"wolf", tx:44, ty:10 },
      { t:"spawnAt", type:"wolf", tx:33, ty:9 },
      { t:"flag", key:"tideFight", value:true }
    ],

    q8Done: [
      { t:"obj",  quest:"q8", id:"owl", done:true },
      { t:"narr", text:"森林安静下来。魔核和一颗棱面切割的晶石一起滚进背包。" },
      { t:"say",  who:"系统", text:"获得：【尼维亚之石（史诗）】。净化者任务完成。" },
      { t:"end",  quest:"q8" },
      { t:"say",  who:"系统", text:"新任务：番草村来的医师。目标：往东走——青河镇的药草铺里，有位咳嗽的医师。" }
    ],

    /* ===== 第30-38章：医师 ===== */
    benitaIntro: [
      { t:"narr", text:"东边的土路尽头是一座镇子，青石板的缝里长着薄荷。青河镇。" },
      { t:"narr", text:"药草铺门口，一个年轻女人扶着门框咳嗽，咳得整张脸都白了。" },
      { t:"say",  who:"贝尼塔", text:"客官……抓药还是看病？（咳）抱歉，老毛病了，一到换季就这样。" },
      { t:"narr", text:"她头顶的ID是白色的：医师 · 贝尼塔。医术 Lv.9，采药 Lv.9，制药 Lv.8。" },
      { t:"say",  who:"巫尧", text:"（ID上都写着 Lv.9 了，这算明牌吗？）" },
      { t:"say",  who:"旁白", text:"你想起法师协会的火刑架，想起那些被烧掉的人。你没告诉她，你也是个「魔女」。" },
      { t:"obj",  quest:"q9", id:"meet", done:true },
      { t:"say",  who:"系统", text:"任务更新：治好贝尼塔的咳疾（靠近她按 E）。" }
    ],

    benitaHeal: [
      { t:"narr", text:"你抬起手。回春术的绿光像一层薄纱，落在她发烫的额头上。" },
      { t:"say",  who:"系统", text:"【回春术】自创成功！按 K 或点 ❤ 施放：消耗 15 点魔力，恢复 45 点生命。" },
      { t:"reward", skills:["回春术"], xp:150 },
      { t:"say",  who:"贝尼塔", text:"（呼吸骤然顺畅）……您、您是医师？这手法我从没见过！" },
      { t:"say",  who:"贝尼塔", text:"我有个朋友……她也是这样的光。她叫希尔娜。三年前，法师协会把她绑上了火刑架。" },
      { t:"say",  who:"巫尧", text:"……我知道那个火刑架。" },
      { t:"obj",  quest:"q9", id:"heal", done:true },
      { t:"end",  quest:"q9" },
      { t:"narr", text:"药草铺的门帘忽然被掀开。三个穿法袍的人走进来，胸口的徽记在灯下泛着银光。" },
      { t:"goto", key:"q10Start" }
    ],

    /* ===== 第39-49章：青河镇之变 ===== */
    q10Start: [
      { t:"say",  who:"埃文", text:"贤者大人的直觉从不出错。这个镇上，藏着一位「元素亲和者」。" },
      { t:"say",  who:"贾尔斯", text:"搜。一间一间搜。女人和孩子先锁起来。" },
      { t:"say",  who:"莫迪", text:"猎巫人的报告说魔女往这个方向来了。两桩生意，一趟做完。" },
      { t:"say",  who:"巫尧", text:"（正好。省得我挨家挨户找。）" },
      { t:"say",  who:"系统", text:"战斗：【法师·埃文】【法师·贾尔斯】【法师·莫迪】。提示：水火相遇会蒸汽爆炸——不过你的火球术已经叫火流星了。" },
      { t:"spawnAt", type:"evan",  tx:62, ty:23 },
      { t:"spawnAt", type:"giles", tx:66, ty:26 },
      { t:"spawnAt", type:"mody",  tx:69, ty:23 },
      { t:"flag", key:"trioFight", value:true },
      { t:"say",  who:"系统", text:"新任务：青河镇之变。" }
    ],

    moonLetter: [
      { t:"narr", text:"三具尸体在药草铺门前冒着烟。蒸汽散去，贝尼塔躲在柜台后面发抖。" },
      { t:"say",  who:"贝尼塔", text:"您……您真的不是医师。" },
      { t:"say",  who:"巫尧", text:"职业栏里写的是医师的话，今晚这单就收不了尾款了。" },
      { t:"narr", text:"搜检尸体时，一只黑色信茧从贾尔斯的袍子里掉出来。月白色封蜡，茧上缠着银线。" },
      { t:"say",  who:"系统", text:"【月茧】神秘组织的来信。随信附上史诗道具【巫之笔记】与月银木枝条。" },
      { t:"reward", items:["note"], xp:200 },
      { t:"obj",  quest:"q10", id:"trio", done:true },
      { t:"obj",  quest:"q10", id:"letter", done:true },
      { t:"narr", text:"笔记的扉页只有一句话：别相信月亮。" },
      { t:"narr", text:"镇长府的方向传来急促的脚步声。欧姆镇长带着卫兵来了——他以为是魔女屠了镇。" },
      { t:"say",  who:"系统", text:"【镇长 · 欧姆】HP 140。灰色ID。" },
      { t:"spawnAt", type:"oum", tx:66, ty:30 },
      { t:"flag", key:"oumFight", value:true }
    ],

    q10Done: [
      { t:"obj",  quest:"q10", id:"oum", done:true },
      { t:"narr", text:"欧姆倒下的时候，手里还攥着给法师协会的求援信。信头写着：恳请星辰之塔测算「肯恩领全域献祭」的可行性。" },
      { t:"say",  who:"巫尧", text:"献祭？整个肯恩领？" },
      { t:"say",  who:"系统", text:"镇民推举贝尼塔为新任镇长。她把印章塞回你手里，你又按了回去。" },
      { t:"end",  quest:"q10" },
      { t:"say",  who:"系统", text:"新任务：精灵导师。月圆之夜，回歪脖子橡树下看看。" }
    ],

    /* ===== 第50-60章：精灵导师 ===== */
    sylviaMeet: [
      { t:"narr", text:"橡树的影子在月光下淡得几乎透明。树下站着一个尖耳朵的身影，像是已经等了很久。" },
      { t:"say",  who:"西尔维亚", text:"八百岁了，还是第一次有巫敢在双月底下打呼噜。你的元素，吵得我睡不着。" },
      { t:"say",  who:"巫尧", text:"你是精灵？" },
      { t:"say",  who:"西尔维亚", text:"西尔维亚。你的元素之心在哭，孩子——法师协会把准元素领主抽出来，做成法杖里的魔力容器。" },
      { t:"say",  who:"西尔维亚", text:"那些法杖里关着的，是活着的神。" },
      { t:"say",  who:"巫尧", text:"……我要全部抢回来。" },
      { t:"say",  who:"西尔维亚", text:"好。这句话，我等你说了八百年。" },
      { t:"say",  who:"系统", text:"【月光烙印】已获得。师徒名分就此定下。巫等级晋升：盈月巫。" },
      { t:"reward", items:["moonMark"], xp:300 },
      { t:"stat", maxHp:20, maxMp:3 },
      { t:"obj",  quest:"q11", id:"sylvia", done:true },
      { t:"end",  quest:"q11" },
      { t:"say",  who:"系统", text:"新任务：领地稳固。目标：收集魔核×3，在领地石台按 E 升级领地到 Lv.2。" }
    ],

    /* ===== 第61-82章：领地建设期 ===== */
    q12Upgrade: [
      { t:"narr", text:"你把三颗魔核按进领地核心。晶核吞下它们，嗡鸣着拔高。" },
      { t:"say",  who:"系统", text:"【领地升级：Lv.2】护盾值 1000/1000。繁荣度 80。解锁：居民系统。" },
      { t:"say",  who:"系统", text:"警告：升级期间——护盾失效。" },
      { t:"say",  who:"铁锤", text:"尊、尊敬的魔女大人！护盾空了！要不要先……" },
      { t:"say",  who:"巫尧", text:"要不要什么？" },
      { t:"say",  who:"铁锤", text:"没什么没什么！祝您武运昌隆！！（抱着算盘跑了）" },
      { t:"flag", key:"domainLv2", value:true },
      { t:"obj",  quest:"q12", id:"upgrade", done:true },
      { t:"narr", text:"法师协会的调查队比预想来得更快。三道红袍的影子出现在领地南边。" },
      { t:"say",  who:"系统", text:"守城战 · 第一波：红袍法师×3。护盾失效中，领地核心被打掉就完了——就是说你。" },
      { t:"spawnAt", type:"mageR", tx:14, ty:42 },
      { t:"spawnAt", type:"mageR", tx:18, ty:43 },
      { t:"spawnAt", type:"mageR", tx:16, ty:44 },
      { t:"flag", key:"siege1Fight", value:true }
    ],

    siegeWave2: [
      { t:"narr", text:"第一波被烧成了灰。远处，法师协会的第二支小队已经展开阵型——这次有蓝袍。" },
      { t:"say",  who:"系统", text:"守城战 · 第二波：蓝袍法师×2 + 红袍法师×2。蓝袍：护盾强化，更耐打。" },
      { t:"spawnAt", type:"mageB", tx:12, ty:41 },
      { t:"spawnAt", type:"mageB", tx:20, ty:42 },
      { t:"spawnAt", type:"mageR", tx:15, ty:45 },
      { t:"spawnAt", type:"mageR", tx:17, ty:45 },
      { t:"flag", key:"siege2Fight", value:true }
    ],

    moonWell: [
      { t:"obj",  quest:"q12", id:"siege", done:true },
      { t:"narr", text:"战斗结束。铁锤带着地精工程队从地洞里钻出来，像什么都没发生过一样开始挖地基。" },
      { t:"say",  who:"系统", text:"【月井】落成。八角祭坛造型。储能 12000。辉月充能 7/小时，银月 10，双月同辉 15。" },
      { t:"say",  who:"系统", text:"【元素炮台】已架设。射程 20 米，间隔 3 秒，最多刻录三种术式。" },
      { t:"obj",  quest:"q12", id:"well", done:true },
      { t:"reward", xp:1000 },
      { t:"end",  quest:"q12" },
      { t:"say",  who:"系统", text:"新任务：肯恩领。往东南走——契索城的酒馆里，有个爱撒谎的家伙在等人救。" }
    ],

    /* ===== 第83-95章：肯恩领阴谋 ===== */
    dariianIntro: [
      { t:"narr", text:"契索城。圣玛丽酒馆的招牌歪在雨里。一个披着斗篷的年轻人冲你比了个暗号——比错了。" },
      { t:"say",  who:"达里安", text:"嘘——别看我。我是肯恩家的私生子。也是全肯恩领最会撒谎的人。骗术 Lv.12，撒谎从不脸红。" },
      { t:"say",  who:"达里安", text:"法师协会在追杀我。因为我偷看了不该看的东西——他们通过了一个仪式。以整个肯恩领全域为献祭对象。" },
      { t:"say",  who:"达里安", text:"金穗月 30 日，大贤者会议正式通知真理平原的星辰之塔执行。" },
      { t:"say",  who:"巫尧", text:"多少人？" },
      { t:"say",  who:"达里安", text:"一整个领。二十七万人。" },
      { t:"say",  who:"达里安", text:"酒馆里有八位法师在等我。这是抑魔粉尘——撒出去，30 分钟内谁都放不出法术。包括你。" },
      { t:"reward", items:["dust"], xp:100 },
      { t:"obj",  quest:"q13", id:"dariian", done:true },
      { t:"narr", text:"你捏碎粉尘。酒馆里的咒语声同时哑了——八张脸齐刷刷转向门口。" },
      { t:"say",  who:"系统", text:"战斗：八法师（红袍×3、蓝袍×5）。所有法术失效——现在只有拳头、匕首，和物理的火。" },
      { t:"spawnAt", type:"mageR", tx:62, ty:45 },
      { t:"spawnAt", type:"mageR", tx:64, ty:46 },
      { t:"spawnAt", type:"mageR", tx:66, ty:45 },
      { t:"spawnAt", type:"mageB", tx:63, ty:47 },
      { t:"spawnAt", type:"mageB", tx:65, ty:47 },
      { t:"spawnAt", type:"mageB", tx:67, ty:47 },
      { t:"spawnAt", type:"mageB", tx:64, ty:49 },
      { t:"spawnAt", type:"mageB", tx:66, ty:49 },
      { t:"flag", key:"innFight", value:true },
      { t:"say",  who:"达里安", text:"（躲到桌子底下）物理攻击！用物理攻击！" }
    ],

    estherCome: [
      { t:"obj",  quest:"q13", id:"inn", done:true },
      { t:"narr", text:"八个法师倒下后，酒馆的地窖门被撞开。一个白袍老人扶着楼梯站了起来——星辰之塔塔主，埃斯特。" },
      { t:"say",  who:"埃斯特", text:"等等！我给你宝物！海洋之心碎晶！塔主凭证！我什么都可以给你——" },
      { t:"say",  who:"巫尧", text:"二十七万人也可以吗？" },
      { t:"spawnAt", type:"esther", tx:65, ty:47 },
      { t:"flag", key:"estherFight", value:true }
    ],

    conspiracy: [
      { t:"obj",  quest:"q13", id:"esther", done:true },
      { t:"say",  who:"系统", text:"获得：【塔主凭证】【海洋之心碎晶（史诗）】，以及金穗月 30 日大贤者会议邀请函。" },
      { t:"reward", items:["token","pearl"], xp:400 },
      { t:"narr", text:"你摊开塔主凭证。会议邀请函的落款是：真理平原 · 星辰之塔 · 献祭仪式执行组。" },
      { t:"say",  who:"达里安", text:"……你真的要去？大贤者会议上坐着整个法师协会的头。" },
      { t:"say",  who:"巫尧", text:"坐着的头，摘下来也是头。" },
      { t:"end",  quest:"q13" },
      { t:"say",  who:"系统", text:"新任务：扩张。佩瓦镇的先遣骑兵正在逼近灰烬村——回去，处理掉。" }
    ],

    /* ===== 第96-100章：扩张 ===== */
    ridersCome: [
      { t:"narr", text:"村口土路上扬起烟尘。五骑斥候打头，骑兵队长洛根的弯刀架在鞍上。" },
      { t:"say",  who:"洛根", text:"肯恩领新冒出来的野领地？交出粮食和魔核，佩瓦镇可以允许你们……存在。" },
      { t:"say",  who:"巫尧", text:"允许？" },
      { t:"say",  who:"系统", text:"战斗：佩瓦镇先遣骑兵（骑兵队长·洛根 + 骑兵×3）。" },
      { t:"spawnAt", type:"logan", tx:44, ty:32 },
      { t:"spawnAt", type:"rider", tx:42, ty:33 },
      { t:"spawnAt", type:"rider", tx:46, ty:33 },
      { t:"spawnAt", type:"rider", tx:44, ty:35 },
      { t:"flag", key:"ridersFight", value:true }
    ],

    q14Done: [
      { t:"narr", text:"你抬手。藤蔓从泥土里炸出来，把剩下的骑兵连人带马捆成了一串粽子。" },
      { t:"say",  who:"系统", text:"佩瓦镇 50 骑 + 400 侍从的情报，已从洛根的密信里取出。苏伦与新副队长赫塔率 15 人埋伏完毕。" },
      { t:"narr", text:"青河镇正式并入领地，成为附属领地。大地图全亮：佩瓦镇——肯恩领，都在你的疆域里。" },
      { t:"obj",  quest:"q14", id:"riders", done:true },
      { t:"reward", xp:800 },
      { t:"end",  quest:"q14" },
      { t:"say",  who:"系统", text:"新任务：终章：不灭之月。目标：登上东北方的星辰之塔（塔门处按 E）。" }
    ],

    /* ===== 第101章：原创终章 ===== */
    finalTower: [
      { t:"narr", text:"星辰之塔。塔身缠着银色的锁链，每一环锁链里都关着一点微弱的星光。" },
      { t:"narr", text:"塔顶的大厅，大贤者奥菲站在法阵中央。法阵底下，刻着「肯恩领」三个字——二十七万个名字。" },
      { t:"say",  who:"奥菲", text:"塔主的凭证？埃斯特死了也好。仪式只差一个祭品的位置——你来得很准时。" },
      { t:"say",  who:"巫尧", text:"我来抢东西的。你们协会，抢了我很多同类。" },
      { t:"say",  who:"奥菲", text:"狂妄的巫。元素之心是秩序！没有容器，元素领主会撕碎这个世界！" },
      { t:"say",  who:"西尔维亚", text:"（月光从塔窗照进来）那就让他们撕。孩子——去吧，把他们全部抢回来。" },
      { t:"say",  who:"系统", text:"最终战：大贤者 · 奥菲（HP 680）+ 星辰守卫×2。这是你第一次——也是最后一次——无路可退。" },
      { t:"spawnAt", type:"sage",  tx:75, ty:5 },
      { t:"spawnAt", type:"mageB", tx:73, ty:6 },
      { t:"spawnAt", type:"mageB", tx:77, ty:6 },
      { t:"flag", key:"sageFight", value:true },
      { t:"obj",  quest:"q15", id:"tower", done:true }
    ],

    ending: [
      { t:"narr", text:"奥菲倒进他自己的法阵。银色的锁链一环一环崩断，星光冲天而起——二十七万个名字同时亮了。" },
      { t:"narr", text:"法阵底下飞出的不是魔力，是二十七颗元素之心。它们在塔顶盘旋，像一群终于获释的鸟。" },
      { t:"say",  who:"西尔维亚", text:"元素领主们记住了你的名字。从今天起——星夜大巫，巫尧。" },
      { t:"say",  who:"达里安", text:"（在塔下探出头）所以……新领地招不招文书？我骗术 Lv.12，写报告绝对不脸红。" },
      { t:"say",  who:"贝尼塔", text:"希尔娜……你看到了吗。" },
      { t:"say",  who:"系统", text:"主线完成：终章：不灭之月。经验+2000。" },
      { t:"reward", xp:2000 },
      { t:"obj",  quest:"q15", id:"sage", done:true },
      { t:"end",  quest:"q15" },
      { t:"narr", text:"你站在塔顶，双月悬在正上方。银辉之月很大，不灭之月很亮。" },
      { t:"narr", text:"「灾厄女巫」——NPC 们这样叫你。" },
      { t:"narr", text:"可你知道，你只是个玩家。一个把整片大陆抢回来的玩家。" },
      { t:"say",  who:"系统", text:"——《灾厄女巫？我不是善良玩家吗！》第 1-101 章 · 全剧情完——" },
      { t:"narr", text:"（原作第 100 章后为断更内容，本终章为游戏原创结局。地图全部开放，欢迎自由探索。）" }
    ],

    /* 银月彩蛋 */
    silverMoon: [
      { t:"narr", text:"你下意识对着天上那轮小银月打了个招呼。" },
      { t:"say",  who:"系统", text:"【银月的注视】全属性+1。" },
      { t:"narr", text:"没有什么理由。你就是这么做了。" }
    ]
  },

  /* ---------- 地图文字提示 ---------- */
  signs: {
    "刑场": "【禁止恐吓平民】\n【攻击非敌对扣50%魔力，不可恢复】",
    "村口": "灰烬村 · 人口 43 · 净化税已缴清",
    "森林": "月光森林 · 浊化区域\n日光下怪物更多且狂暴"
  }
};

/* ============================================================
   《艾尔德兰：不灭之月》 剧情脚本 · 前11章试玩版
   数据来源：《灾厄女巫？我不是善良玩家吗！》前11章
   本文件只放剧情数据，游戏逻辑在 game.js
   修改对白 / 任务目标 / 奖励，只改这个文件即可
   ============================================================ */

window.STORY = {

  meta: {
    title: "艾尔德兰：不灭之月",
    subtitle: "灾厄女巫 · 前11章试玩",
    defaultName: "巫尧",
    version: "0.2"
  },

  /* ---------- 物品图鉴 ---------- */
  items: {
    silver:    { name: "银币",           icon: "◉", desc: "艾尔德兰通用货币。内测礼包送了100枚，但你应该先去翻尸体。" },
    robe:      { name: "破损的学徒法袍", icon: "▤", desc: "垃圾不要。" },
    dagger:    { name: "精钢匕首",       icon: "†", desc: "物理攻击+8 / 敏捷+2，造成弱点伤害时必定暴击。可你已经玩腻搏斗游戏了。" },
    potion:    { name: "劣质药水",       icon: "◍", desc: "恢复20点生命。浑浊的绿色液体里还飘着没化开的沉淀物。" },
    badge:     { name: "猎巫人徽章",     icon: "✦", desc: "铜质圆徽，浮雕着交叉的火炬与锁链。背面刻着模糊的编号。" },
    core:      { name: "领地核心",       icon: "◆", desc: "任务奖励。建领地用的。放下来，就能长出一座小屋。" },
    seed:      { name: "魔法种子",       icon: "❀", desc: "内测礼包里的东西，种下去会怎样谁也不知道。" },
    grass:     { name: "风语草",         icon: "❧", desc: "叶片上的露珠在双月之下泛着微光。" },
    mushroom:  { name: "月光菇",         icon: "♣", desc: "只在夜里发亮的路边小东西。" },
    glowgrass: { name: "荧尾草",         icon: "❉", desc: "叶尖会在夜里拖出淡绿色的尾迹，惊起几只荧光飞虫。" },
    bow:       { name: "封魔弩",         icon: "⌁", desc: "物理攻击+15，对魔法生物伤害+10%，需配合特制箭矢。" },
    arrow:     { name: "封魔箭",         icon: "⌇", desc: "有30%概率破坏魔力环流。只剩两支了。" },
    key:       { name: "传送符石",       icon: "◈", desc: "史诗道具。5000公里以内，1%几率撞上空间乱流。别乱用。" }
  },

  /* ---------- 角色定义 ---------- */
  npcs: {
    cori:    { name: "法师学徒 · 科里", role: "hostile",  hp: 45,  color: "#ece8f5", tag: "灰ID" },
    soldier: { name: "普通士兵",        role: "hostile",  hp: 28,  color: "#9c8560", tag: "白ID" },
    leader:  { name: "猎巫人 · 马库斯", role: "hostile",  hp: 95,  color: "#7a6a58", tag: "灰ID" },
    archer:  { name: "猎魔人 · 艾登",   role: "hostile",  hp: 55,  color: "#9c8560", tag: "白ID" },
    john:    { name: "村长 · 老约翰",   role: "villager", hp: 30,  color: "#8a7965", tag: "村民" },
    villager:{ name: "灰烬村村民",      role: "villager", hp: 25,  color: "#a3937c", tag: "村民" },
    mulberry:{ name: "多莉大婶",        role: "villager", hp: 25,  color: "#c08fa0", tag: "村民" }
  },

  /* ---------- 任务卡 ---------- */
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
      note: "十个分类图鉴：植物、动物、矿物、法阵、炼金、魔药、法术、美食、装备、种族。全都没有条目总数。"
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
    }
  ],

  /* ---------- 剧情脚本 ----------
     指令类型：
       say     对白      {t:"say", who:"名字", text:"内容"}
       narr    旁白      {t:"narr", text:"内容"}
       choice  选项      {t:"choice", options:[{label:"", goto:"脚本key"}]}
       goto    跳转      {t:"goto", key:"脚本key"}
       obj     任务进度  {t:"obj", quest:"q0", id:"escape", done:true}
       spawn   生成敌人  {t:"spawn", type:"cori", x:320, y:150}   （相对刑场中心）
       spawnAt 定坐标    {t:"spawnAt", type:"leader", tx:50, ty:23}（绝对格子）
       stat    属性成长  {t:"stat", atk:1, maxMp:2, maxHp:20}
       flag    标记      {t:"flag", key:"k", value:true}
       reward  奖励      {t:"reward", xp:200, items:[], silver:20}
       end     结束任务  {t:"end", quest:"q0"}
       fade    黑屏切换  {t:"fade", out:true / in:true}
       emote   NPC表情   {t:"emote", npc:"john", text:"恐慌"}
  */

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

    /* 引诱玩家施暴（触发恐惧值系统） */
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
      { t:"say",  who:"系统", text:"——当前试玩章节到此结束（第 1-11 章）——" },
      { t:"narr", text:"领地经营、元素编织、完整百章主线，敬请期待。" },
      { t:"narr", text:"风从沼泽那边吹来。远处，灰烬村的灯火已经熄了。" }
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

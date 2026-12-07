/* ============================================================
   《艾尔德兰：不灭之月》 剧情脚本 · 前3章试玩版
   数据来源：《灾厄女巫？我不是善良玩家吗！》前10章
   本文件只放剧情数据，游戏逻辑在 game.js
   修改对白 / 任务目标 / 奖励，只改这个文件即可
   ============================================================ */

window.STORY = {

  meta: {
    title: "艾尔德兰：不灭之月",
    subtitle: "灾厄女巫 · 前3章试玩",
    defaultName: "巫尧",
    version: "0.1"
  },

  /* ---------- 物品图鉴 ---------- */
  items: {
    silver:    { name: "银币",           icon: "◉", desc: "艾尔德兰通用货币。内测礼包送了100枚，但你应该先去翻尸体。" },
    robe:      { name: "破损的学徒法袍", icon: "▤", desc: "垃圾不要。" },
    dagger:    { name: "精钢匕首",       icon: "†", desc: "+8 攻击 / +2 敏。鉴定后才知道是谁掉的了。" },
    potion:    { name: "劣质药水",       icon: "◍", desc: "恢复20点生命。白袍人偷喝的那瓶就是它。" },
    badge:     { name: "猎魔人徽章",     icon: "✦", desc: "鉴定术可识别来源。法师协会的东西，别亮出来。" },
    core:      { name: "领地核心",       icon: "◆", desc: "任务奖励。当前版本暂无领地功能，先揣着。" },
    seed:      { name: "魔法种子",       icon: "❀", desc: "内测礼包里的东西，种下去会怎样谁也不知道。" },
    grass:     { name: "风语草",         icon: "❧", desc: "科里大老爷点名要的东西。拔起来看看图鉴有没有记录。" },
    mushroom:  { name: "月光菇",         icon: "♣", desc: "只在夜里发亮的路边小东西。" },
    key:       { name: "传送符石",       icon: "◈", desc: "史诗道具。乱流1%，5000公里——别乱用。" }
  },

  /* ---------- 角色定义 ---------- */
  npcs: {
    cori:    { name: "法师学徒 · 科里", role: "hostile",  hp: 45, color: "#ece8f5", tag: "灰ID" },
    soldier: { name: "普通士兵",        role: "hostile",  hp: 28, color: "#9c8560", tag: "白ID" },
    john:    { name: "村长 · 老约翰",    role: "villager", hp: 30, color: "#8a7965", tag: "村民" },
    villager:{ name: "灰烬村村民",      role: "villager", hp: 25, color: "#a3937c", tag: "村民" },
    mulberry:{ name: "多莉大婶",        role: "villager", hp: 25, color: "#c08fa0", tag: "村民" }
  },

  /* ---------- 任务卡 ---------- */
  quests: [
    {
      id: "q0",
      chapter: 1,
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
      id: "q1",
      chapter: 3,
      title: "战利品",
      desc: "击杀敌人后掉落物会自动拾取。剩下的，就是鉴定这些来路不明的东西。",
      objectives: [
        { id: "loot",     text: "收集战斗掉落的物品（自动完成）" },
        { id: "identify", text: "使用鉴定术识别一件物品" }
      ],
      reward: { xp: 12, items: ["robe", "potion"] },
      note: "击杀经验：士兵 11.6 / 法师学徒 23.2（智力8加成16%）"
    },
    {
      id: "q2",
      chapter: 4,
      title: "灰烬村",
      desc: "老约翰这辈子没见过这么邪门的事。",
      objectives: [
        { id: "enter",   text: "走进灰烬村" },
        { id: "scare",   text: "让村民知道你有多可怕（可选）" },
        { id: "herb",    text: "拔起一株风语草" }
      ],
      reward: { xp: 30, items: ["seed"] },
      note: "攻击非敌对目标：扣除50%当前魔力，且不可恢复。禁止恐吓平民。"
    }
  ],

  /* ---------- 剧情脚本 ----------
     指令类型：
       say     对白      {t:"say", who:"名字", text:"内容"}
       narr    旁白      {t:"narr", text:"内容"}
       choice  选项      {t:"choice", options:[{label:"", goto:"脚本key"}]}
       obj     任务进度  {t:"obj", quest:"q0", id:"escape", done:true}
       spawn   生成敌人  {t:"spawn", type:"cori", x:320, y:150}
       flag    标记      {t:"flag", key:"k", value:true}
       reward  奖励      {t:"reward", xp:200, items:[], silver:20}
       end     结束任务  {t:"end", quest:"q0"}
       fade    黑屏切换  {t:"fade", out:true / in:true}
       emote   NPC表情   {t:"emote", npc:"john", text:"恐慌"}
  */

  scripts: {

    /* 第2章：火球术 —— 开局 */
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

    /* 第3章：战后翻尸 */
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

    /* 第4章：NPC视角过场（不用黑屏，避免盖住对话让人以为卡死） */
    villageEnter: [
      { t:"narr", text:"——老约翰视角——" },
      { t:"narr", text:"老约翰这辈子没见过这么邪门的事。" },
      { t:"narr", text:"那个女人是凭空出现的。就在村口那棵歪脖子橡树底下，空气扭曲了一下。" },
      { t:"narr", text:"他带着村里几个青壮去查看麦田，手里的榆木拐杖差点掉进路沟里。" },
      { t:"say",  who:"老约翰", text:"有气……应该没死，先抬回村里。" },
      { t:"say",  who:"士兵",   text:"净化税！今年浊化严重，每家三个银币，少一个子儿就拿人来抵！" },
      { t:"say",  who:"科里",   text:"我要的风语草呢？连这点小事都办不好吗？" },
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

    /* 图鉴采集 */
    herbPick: [
      { t:"narr", text:"你拔起一株草。叶片上的露珠在双月之下泛着微光。" },
      { t:"say",  who:"系统", text:"植物图鉴已点亮：【风语草】。图鉴收集进度 1/10。" },
      { t:"obj",  quest:"q2", id:"herb", done:true },
      { t:"reward",xp:10 }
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

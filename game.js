/* ============================================================
   艾尔德兰：不灭之月 · 试玩版引擎
   纯 Canvas 2D，无外部依赖。双击 index.html 即可玩。
   ============================================================ */
(function () {
  "use strict";

  const S = window.STORY;
  const cv = document.getElementById("game");
  const ctx = cv.getContext("2d");
  const W = 640, H = 360, T = 32;
  const MW = 80, MH = 56, PW = MW * T, PH = MH * T;
  const ARENA = { x: 36 * T, y: 17 * T };
  const VILLAGE = { x: 35 * T, y: 32 * T };
  const CAMP = { x: 50 * T + 16, y: 24 * T + 16 };     // 猎巫人篝火营地（东北林间空地）
  const DOMAIN = { x: 16 * T + 16, y: 37 * T + 16 };   // 沼泽北岸高地（领地选址）
  const SWAMP = { x: 10 * T, y: 45 * T };              // 传送落点（黑泥沼泽）
  const TOWN = { x: 66 * T, y: 25 * T };               // 青河镇（东）
  const INN = { x: 65 * T, y: 47 * T };                // 契索城酒馆（东南）
  const OAK = { x: 30 * T + 16, y: 27 * T + 16 };      // 歪脖子橡树（精灵剧情）
  const TOWER = { x: 76 * T + 16, y: 9 * T + 16 };     // 星辰之塔塔门（东北）

  /* 传送锚点：走到附近点亮一次，之后可从传送地图直接过去 */
  const ANCHORS = [
    { id: "arena",   name: "灰烬村 · 刑场",   x: ARENA.x + 40,   y: ARENA.y + 92 },
    { id: "village", name: "灰烬村 · 村口",   x: 35 * T + 16,    y: 32 * T + 16 },
    { id: "forest",  name: "月光森林",        x: 38 * T,         y: 9 * T },
    { id: "camp",    name: "猎巫人营地",      x: CAMP.x,         y: CAMP.y + 30 },
    { id: "domain",  name: "领地 · 沼泽高地", x: DOMAIN.x,       y: DOMAIN.y + 16 },
    { id: "town",    name: "青河镇",          x: 66 * T,         y: 25 * T },
    { id: "city",    name: "契索城",          x: 68 * T,         y: 47 * T },
    { id: "tower",   name: "星辰之塔",        x: TOWER.x,        y: TOWER.y + 40 }
  ];
  const REGIONS = [
    { name: "星辰之塔",   test: (x, y) => x > 70 * T && y < 19 * T },
    { name: "月光森林",   test: (x, y) => y < 14 * T && x > 28 * T && x < 48 * T },
    { name: "青河镇",     test: (x, y) => x > 59 * T && x < 74 * T && y > 19 * T && y < 32 * T },
    { name: "契索城",     test: (x, y) => x > 60 * T && y > 41 * T },
    { name: "猎巫人营地", test: (x, y) => x > 45 * T && x < 55 * T && y > 19 * T && y < 34 * T },
    { name: "领地 · 沼泽高地", test: (x, y) => x > 12 * T && x < 22 * T && y > 34 * T && y < 41 * T },
    { name: "黑泥沼泽",   test: (x, y) => x < 21 * T && y > 40 * T },
    { name: "灰烬村",     test: (x, y) => x > 24 * T && x < 47 * T && y > 13 * T && y < 40 * T },
    { name: "艾尔德兰荒野", test: () => true }
  ];
  function regionAt(x, y) { for (const r of REGIONS) if (r.test(x, y)) return r.name; return "艾尔德兰荒野"; }

  /* 每个任务的路线指引目标（动态覆盖优先） */
  function questTarget(qid) {
    const at = (tx, ty, label) => ({ x: tx * T + 16, y: ty * T + 20, label });
    const map = {
      q0: at(36, 17, "火刑架"), q2: at(32, 19, "老约翰"),
      q4: { x: CAMP.x, y: CAMP.y, label: "猎巫人营地" },
      q5: { x: CAMP.x, y: CAMP.y, label: "马库斯与艾登" },
      q6: { x: CAMP.x, y: CAMP.y - 30, label: "传送符石 · 篝火" },
      q7: { x: DOMAIN.x, y: DOMAIN.y, label: "领地选址" },
      q8: at(38, 9, "月光森林"), q9: at(63, 26, "医师贝尼塔"),
      q10: at(66, 25, "青河镇"), q11: { x: OAK.x, y: OAK.y, label: "歪脖子橡树" },
      q12: { x: DOMAIN.x, y: DOMAIN.y, label: "领地石台" },
      q13: at(65, 47, "契索城 · 达里安"), q14: at(45, 31, "村口土路"),
      q15: { x: TOWER.x, y: TOWER.y, label: "星辰之塔" }
    };
    if (map[qid]) return map[qid];
    if (qid === "q3") {
      const h = P.herbs.find(x => !P.interactedHerbs[x.id]);
      if (h) return { x: h.x, y: h.y, label: "未采集的植物" };
    }
    if (qid === "q1") {
      const e = P.enemies[0];
      if (e) return { x: e.x, y: e.y, label: "敌人" };
    }
    return null;
  }
  ctx.imageSmoothingEnabled = false;

  const $ = id => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* 角色精灵图（玩家提供的形象，已抠成透明 PNG） */
  const SPRITES = {};
  function loadSprites() {
    const defs = {
      heroine: "sprites/heroine.png", mage: "sprites/mage.png",
      villager_m: "sprites/villager_m.png", villager_f: "sprites/villager_f.png"
    };
    for (const k in defs) {
      const img = new Image();
      img.onload = () => { SPRITES[k] = img; };
      img.src = defs[k];
    }
  }
  loadSprites();
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const rnd = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >> 13)) * 1274126177; return ((n ^ (n >> 16)) >>> 0) / 4294967295; };

  let keys = {}, gameTime = 0, last = 0, paused = false;
  let scriptQueue = [], scriptWaiting = false, dialogueOpen = false, choiceOpen = false;
  let fadeTimer = null;
  const pendingScripts = [];

  const P = {
    name: "巫尧", x: ARENA.x + 40, y: ARENA.y + 92, dir: 0, anim: 0, moving: false,
    level: 1, xp: 0, hp: 100, maxHp: 100, mp: 10, maxMp: 10, atk: 8,
    fear: 0, wanted: false, wantedSpawned: false,
    day: 1, mins: 12 * 60,
    inv: [], identified: {}, skills: ["火球术"], flags: {}, plantKinds: {},
    quests: {}, corpses: [], enemies: [], shots: [], parts: [], floats: [],
    herbs: [], interactedHerbs: {}, moonDone: false, healCd: 0,
    anchors: {}  // 已点亮的传送锚点 { id: true }
  };
  const miniCv = document.getElementById("minimap");
  const mctx = miniCv ? miniCv.getContext("2d") : null;
  if (mctx) mctx.imageSmoothingEnabled = false;

  let tiles = [], solids = [], decor = [], npcs = [];

  /* ---------------- 地图生成 ---------------- */
  function genMap() {
    tiles = []; solids = []; decor = []; npcs = []; P.herbs = []; P.interactedHerbs = {};
    for (let y = 0; y < MH; y++) {
      tiles[y] = [];
      for (let x = 0; x < MW; x++) tiles[y][x] = 0;
    }
    const rect = (x0, y0, x1, y1, t) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
        if (tiles[y] && tiles[y][x] !== undefined) tiles[y][x] = t;
    };
    // 泥路：刑场 -> 村口 -> 村中心
    for (let y = 18; y <= 34; y++) rect(34, y, 37, y, 1);
    rect(24, 30, 46, 38, 1);
    // 刑场空地
    rect(31, 13, 42, 20, 1);
    // 沼泽（左下，不可进入）
    rect(1, 40, 20, 55, 8);
    for (let i = 0; i < 90; i++) {
      const x = 2 + ((rnd(i, 7) * 18) | 0), y = 42 + ((rnd(i, 11) * 12) | 0);
      tiles[y][x] = 2;
    }
    // 东北林间空地：猎巫人营地，以及从村东接出来的一条土路
    rect(46, 21, 54, 27, 3);
    rect(46, 25, 49, 33, 1);
    // 沼泽北岸高地：领地选址
    rect(13, 35, 20, 39, 3);
    // 北部森林空地（浊化怪物出没）+ 上山小路
    rect(30, 4, 46, 13, 3);
    rect(36, 13, 38, 19, 1);
    // 东部：去青河镇的土路 + 青河镇
    rect(50, 26, 60, 28, 1);
    rect(59, 19, 73, 31, 1);
    [[61, 21, 4, 3], [67, 21, 4, 3], [61, 27, 4, 3], [67, 27, 4, 3]].forEach(h => {
      solids.push({ x: h[0] * T, y: h[1] * T, w: h[2] * T, h: h[3] * T, type: "house" });
    });
    // 东南部：契索城（酒馆）土路
    rect(52, 45, 78, 47, 1);
    rect(60, 42, 76, 52, 1);
    solids.push({ x: 62 * T, y: 44 * T, w: 6 * T, h: 3 * T, type: "tavern" });
    [[70, 44, 4, 3], [70, 49, 4, 3], [61, 49, 4, 3]].forEach(h => {
      solids.push({ x: h[0] * T, y: h[1] * T, w: h[2] * T, h: h[3] * T, type: "house" });
    });
    // 东北角：星辰之塔
    rect(71, 3, 79, 10, 3);
    rect(72, 10, 74, 18, 1);
    solids.push({ x: 74 * T, y: 3 * T, w: 5 * T, h: 6 * T, type: "tower" });
    // 房屋：村庄里 4 间
    [[27, 31, 4, 3], [39, 31, 4, 3], [27, 36, 4, 3], [39, 36, 4, 3]].forEach(h => {
      solids.push({ x: h[0] * T, y: h[1] * T, w: h[2] * T, h: h[3] * T, type: "house" });
    });
    // 栅栏
    for (let x = 24; x <= 46; x += 2) {
      solids.push({ x: x * T, y: 29 * T, w: T, h: T, type: "fence" });
      solids.push({ x: x * T, y: 39 * T, w: T, h: T, type: "fence" });
    }
    // 火刑柱
    solids.push({ x: ARENA.x - 8, y: ARENA.y + 48, w: 16, h: 24, type: "stake" });
    decor.push({ type: "fire", x: ARENA.x - 16, y: ARENA.y + 54 });
    // 歪脖子橡树
    decor.push({ type: "oak", x: 30 * T, y: 27 * T });
    // 猎巫人营地
    decor.push({ type: "campfire", x: 49 * T + 16, y: 23 * T + 12 });
    decor.push({ type: "tent", x: 47 * T, y: 21 * T });
    decor.push({ type: "tent", x: 52 * T + 8, y: 25 * T });
    // 领地石台
    decor.push({ type: "domainStone", x: DOMAIN.x - 16, y: DOMAIN.y - 24 });
    // 树（森林 + 零星）
    for (let i = 0; i < 420; i++) {
      const x = ((rnd(i, 31) * MW) | 0), y = ((rnd(i, 47) * MH) | 0);
      if (tiles[y][x] === 1 || tiles[y][x] === 8 || tiles[y][x] === 2) continue;
      if (x > 25 && x < 47 && y > 28 && y < 41) continue;
      if (y < 22 && x > 30 && x < 43) continue;
      if (x < 22 && y > 39) continue;
      if (x >= 45 && x <= 55 && y >= 19 && y <= 34) continue;
      if (x >= 12 && x <= 21 && y >= 34 && y <= 40) continue;
      if (x >= 28 && x <= 47 && y <= 14) continue;          // 北森林空地
      if (x >= 58 && x <= 74 && y >= 18 && y <= 32) continue; // 青河镇
      if (x >= 59 && x <= 77 && y >= 41 && y <= 53) continue; // 契索城
      if (x >= 70 && x <= 79 && y <= 19) continue;           // 星辰之塔
      solids.push({ x: x * T, y: y * T, w: T, h: T, type: "tree" });
    }
    // 石头
    for (let i = 0; i < 60; i++) {
      const x = ((rnd(i, 91) * MW) | 0), y = ((rnd(i, 53) * MH) | 0);
      if (tiles[y][x] === 1 || tiles[y][x] === 8) continue;
      if (x > 30 && x < 42 && y > 13 && y < 21) continue;
      if (x >= 45 && x <= 55 && y >= 19 && y <= 34) continue;
      if (x >= 12 && x <= 21 && y >= 34 && y <= 40) continue;
      if (x >= 28 && x <= 47 && y <= 14) continue;
      if (x >= 58 && x <= 74 && y >= 18 && y <= 32) continue;
      if (x >= 59 && x <= 77 && y >= 41 && y <= 53) continue;
      if (x >= 70 && x <= 79 && y <= 19) continue;
      solids.push({ x: x * T, y: y * T, w: T, h: T, type: "rock" });
    }
    // 可采集草丛（三种植物轮流出现，对应"采集 3 种"任务）
    const KINDS = ["grass", "mushroom", "glowgrass"];
    [[33, 22], [38, 23], [31, 24], [40, 26], [34, 27], [44, 31], [29, 29], [42, 29],
     [48, 24], [50, 30], [46, 35], [33, 40], [38, 41], [52, 38], [18, 33], [22, 36],
     [26, 24], [45, 22], [36, 42], [30, 44], [42, 8], [34, 6], [55, 31], [62, 33],
     [57, 42], [74, 47], [72, 13], [53, 40]].forEach((g, i) => {
      P.herbs.push({ id: i, x: g[0] * T + 16, y: g[1] * T + 20, kind: KINDS[i % 3] });
    });
    // 村民：开局围观，之后留在村里（男女形象交替，多莉大婶固定女性）
    [[32, 19], [34, 19], [39, 19], [41, 19], [31, 21]].forEach((v, i) => {
      const female = i % 2 === 1;
      const n = { id: "villager" + i, type: "villager", name: i === 0 ? "老约翰" : "灰烬村村民",
                  x: v[0] * T + 16, y: v[1] * T + 20, hp: i === 0 ? 30 : 25, maxHp: i === 0 ? 30 : 25,
                  color: female ? "#c08fa0" : "#8a7965", sprite: female ? "villager_f" : "villager_m",
                  dir: 2, anim: 0, fleeing: false, dead: false, atkCd: 0 };
      npcs.push(n);
    });
    [[28, 34], [44, 34], [30, 37], [42, 37]].forEach((v, i) => {
      const female = (i === 2 || i === 1);
      npcs.push({ id: "vp" + i, type: "villager", name: i === 2 ? "多莉大婶" : "灰烬村村民",
        x: v[0] * T + 16, y: v[1] * T + 20, hp: 25, maxHp: 25,
        color: female ? "#c08fa0" : "#a3937c", sprite: female ? "villager_f" : "villager_m",
        dir: 0, anim: 0, fleeing: false, dead: false, atkCd: 0 });
    });
    /* 剧情NPC：医师贝尼塔常驻青河镇；其余按剧情 flag 出现 */
    npcs.push({ id: "benita", type: "npc", name: "医师 · 贝尼塔",
      x: 63 * T + 16, y: 26 * T + 20, hp: 60, maxHp: 60, sprite: "villager_f", scale: .5,
      dir: 0, anim: 0, fleeing: false, dead: false });
    npcs.push({ id: "hammer", type: "npc", name: "地精 · 铁锤",
      x: 18 * T + 16, y: 36 * T + 16, hp: 30, maxHp: 30, sprite: "villager_m", scale: .4,
      dir: 1, anim: 0, fleeing: false, dead: false, showFlag: "weaveLearned" });
    npcs.push({ id: "copper", type: "npc", name: "地精 · 铜雀",
      x: 19 * T + 16, y: 37 * T + 16, hp: 30, maxHp: 30, sprite: "villager_m", scale: .4,
      dir: 1, anim: 0, fleeing: false, dead: false, showFlag: "weaveLearned" });
    npcs.push({ id: "sylvia", type: "npc", name: "精灵 · 西尔维亚",
      x: OAK.x + 40, y: OAK.y + 8, hp: 80, maxHp: 80, sprite: "villager_f", scale: .5,
      dir: 1, anim: 0, fleeing: false, dead: false, showFlag: "sylviaHere" });
    npcs.push({ id: "dariian", type: "npc", name: "达里安",
      x: 60 * T + 16, y: 47 * T + 20, hp: 70, maxHp: 70, sprite: "mage", scale: .48,
      dir: 1, anim: 0, fleeing: false, dead: false, showFlag: "dariianHere" });
    /* ===== 六大地貌视觉点缀（地形类型 9浅河 / 10熔岩池 / 11山岩；均无伤害、不改碰撞） ===== */
    // 山 · 月光森林北缘：起伏山脊（在森林空地上方，形成远景山）
    for (let x = 29; x <= 46; x++) {
      if (rnd(x, 3) > .3) tiles[2][x] = 11;
      if (rnd(x, 5) > .55) tiles[1][x] = 11;
      if (rnd(x, 9) > .7) tiles[3][x] = 11;
    }
    // 水 · 青河镇：东南角池塘（避开房屋 footprint x<=70）
    for (let y = 29; y <= 31; y++) for (let x = 71; x <= 73; x++) tiles[y][x] = 9;
    tiles[28][73] = 9; tiles[28][72] = 9;
    // 水渠：镇东侧一条细流（x=73，避开所有房屋），中间留桥面
    for (let y = 20; y <= 27; y++) if (y !== 24) tiles[y][73] = 9;
    // 熔岩 · 星辰之塔：塔基外围连片熔岩场（避开塔身 footprint 74-79/3-9 与上山土路 72-74）
    for (let ty = 2; ty <= 17; ty++) {
      for (let tx = 69; tx <= 79; tx++) {
        if (!tiles[ty] || tiles[ty][tx] === undefined) continue;
        const onTower = tx >= 74 && tx <= 79 && ty >= 3 && ty <= 9;
        const onPath = (tx >= 72 && tx <= 74 && ty >= 10);
        if (onTower || onPath) continue;
        const d = Math.hypot(tx - 76.5, ty - 12);
        if (d > 3.2 && d < 7.4 && rnd(tx, ty + 13) > .34) tiles[ty][tx] = 10;
      }
    }
    // 地层 · 黑泥沼泽：露出的岩层
    [[4, 44], [7, 47], [13, 51], [17, 43], [9, 53]].forEach(p => {
      if (tiles[p[1]] && tiles[p[1]][p[0]] === 8) tiles[p[1]][p[0]] = 11;
    });

    /* ===== 山：世界北缘山脉屏障（连续山脊，纯视觉） ===== */
    for (let x = 0; x < MW; x++) {
      tiles[0][x] = 11;
      tiles[1][x] = 11;
      if (rnd(x, 7) > .6) tiles[2][x] = 11;
    }
    /* ===== 水：青河镇东侧大河（蜿蜒南流） ===== */
    for (let y = 19; y <= 40; y++) {
      const cx = 77 + Math.round(Math.sin(y * .42) * 1.3);
      for (let dx = -1; dx <= 1; dx++) {
        const tx = cx + dx;
        if (tx >= 0 && tx < MW && tiles[y] && tiles[y][tx] !== undefined) tiles[y][tx] = 9;
      }
    }
    // 河北端与熔岩区衔接：冷却岩
    [[74, 18], [79, 19], [75, 20]].forEach(p => {
      if (tiles[p[1]] && tiles[p[1]][p[0]] !== undefined) tiles[p[1]][p[0]] = 11;
    });

    // 清理：新地貌格子上不应残留树木/石头
    solids = solids.filter(s => {
      if (s.type !== "tree" && s.type !== "rock") return true;
      const tx = (s.x / T) | 0, ty = (s.y / T) | 0;
      const t = tiles[ty] && tiles[ty][tx];
      return t !== 9 && t !== 10 && t !== 11;
    });

    /* ===== 山 · 月光森林：空地四周 2-3 层雪松包围 + 空地内灌木蕨类（非实心，不挡路） ===== */
    for (let ty = 2; ty <= 15; ty++) {
      for (let tx = 28; tx <= 48; tx++) {
        if (!tiles[ty] || tiles[ty][tx] === undefined) continue;
        const edgeX = tx <= 30 || tx >= 45;
        const edgeY = ty <= 4 || ty >= 13;
        if (!edgeX && !edgeY) continue;
        if (tiles[ty][tx] === 1 || tiles[ty][tx] === 9 || tiles[ty][tx] === 10) continue;
        if (rnd(tx, ty + 31) > .42) solids.push({ x: tx * T, y: ty * T, w: T, h: T, type: "tree" });
      }
    }
    // 空地内部：较大的灌木/蕨类/野花（纯装饰，不参与碰撞）
    for (let i = 0; i < 34; i++) {
      const fx = 31 + ((rnd(i, 83) * 14) | 0), fy = 5 + ((rnd(i, 89) * 8) | 0);
      if (tiles[fy] && (tiles[fy][fx] === 3 || tiles[fy][fx] === 0)) {
        decor.push({ type: "shrub", x: fx * T + 4, y: fy * T + 6, kind: i % 3 });
      }
    }

    rebuildMinimapBase();
  }

  function solidAt(x, y, w, h) {
    for (const s of solids) {
      if (x + w > s.x && x < s.x + s.w && y + h > s.y && y < s.y + s.h) return s;
    }
    return null;
  }
  function tileAt(px, py) {
    const tx = (px / T) | 0, ty = (py / T) | 0;
    return tiles[ty] && tiles[ty][tx] !== undefined ? tiles[ty][tx] : 8;
  }

  /* ---------------- 像素绘制 ---------------- */
  function box(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }

  /* 区域判定（仅用于绘制配色，绝不参与碰撞/剧情逻辑） */
  function zoneAt(tx, ty) {
    if (tx >= 69 && ty <= 17) return "tower";        // 熔岩 · 星辰之塔
    if (ty < 14 && tx >= 28 && tx < 48) return "forest"; // 山 · 月光森林
    if (tx >= 59 && tx < 74 && ty >= 18 && ty < 32) return "town"; // 水 · 青河镇
    if (tx >= 59 && ty >= 41) return "city";         // 市 · 契索城
    if (tx < 22 && ty > 39) return "swamp";          // 地层 · 黑泥沼泽
    if (tx < 24 && ty > 36) return "moor";           // 地层过渡带 · 沼泽高地
    return "village";                                // 地 · 灰烬村
  }

  function drawTile(tx, ty, t, sx, sy) {
    const v = rnd(tx, ty), v2 = rnd(ty + 7, tx + 3), v3 = rnd(tx + 11, ty + 5);
    const zn = zoneAt(tx, ty);
    /* --- 熔岩区：火山岩地面 + 发光裂缝 --- */
    if (zn === "tower" && (t === 0 || t === 3)) {
      box(sx, sy, T, T, "#3a2f33");
      box(sx, sy, T, 2, "#2e2529");
      if (v > .4) box(sx + 2, sy + 5, 11, 8, "#453740");
      if (v2 > .5) box(sx + 17, sy + 16, 12, 9, "#312830");
      // 裂缝里的岩浆光（缓慢脉动）
      const gl = .35 + .3 * Math.sin(gameTime * 1.6 + tx * .7 + ty * .4);
      ctx.globalAlpha = gl;
      box(sx + 5 + (v * 14 | 0), sy + 10, 2, 12, "#e2602a");
      box(sx + 19, sy + 6 + (v2 * 8 | 0), 8, 1, "#ff8a3d");
      ctx.globalAlpha = 1;
      if (v3 > .86) box(sx + 12, sy + 24, 2, 2, "#ffb347");
      return;
    }
    /* --- 地层过渡带 · 沼泽高地：湿润草甸（苔绿 + 泥斑 + 水洼） --- */
    if (zn === "moor" && (t === 0 || t === 3)) {
      box(sx, sy, T, T, "#4f7350");
      if (v > .45) {
        const ox = 2 + ((v3 * 18) | 0), oy = 3 + ((v2 * 15) | 0);
        box(sx + ox, sy + oy, 9 + ((v * 6) | 0), 6, v > .75 ? "#5b8060" : "#456646");
      }
      if (v2 > .6) box(sx + 16 + ((v * 10) | 0), sy + 16, 9, 7, "#3f5d44");
      // 泥斑
      if (v3 > .58) box(sx + 4 + ((v2 * 18) | 0), sy + 20 + ((v * 6) | 0), 7, 4, "#5a4f47");
      // 小水洼反光
      if (v3 > .86) {
        box(sx + 12 + ((v * 8) | 0), sy + 8, 6, 3, "#5f7f88");
        box(sx + 13 + ((v * 8) | 0), sy + 8, 4, 1, "#8fb0b8");
      }
      // 苔草
      if (v > .7) box(sx + 7 + ((v2 * 16) | 0), sy + 11, 1, 4, "#627f52");
      return;
    }
    /* --- 山市森林：冷调深绿 + 有机色斑 + 苔藓 + 落叶 --- */
    if (zn === "forest" && (t === 0 || t === 3)) {
      box(sx, sy, T, T, "#39684a");
      // 有机色斑：位置/尺寸全抖动，避免规律网格
      if (v > .42) {
        const ox = ((v3 * 20) | 0), oy = ((v2 * 18) | 0);
        const w1 = 6 + ((rnd(tx + 3, ty + 9) * 12) | 0), h1 = 4 + ((rnd(tx + 5, ty + 2) * 7) | 0);
        box(sx + ox, sy + oy, w1, h1, v > .76 ? "#417651" : "#325b42");
      }
      if (v2 > .55) {
        const ox2 = ((rnd(tx + 11, ty + 4) * 24) | 0), oy2 = ((rnd(tx + 6, ty + 13) * 22) | 0);
        box(sx + ox2, sy + oy2, 5 + ((v * 8) | 0), 3 + ((rnd(tx, ty + 8) * 4) | 0), "#30573e");
      }
      // 苔藓点
      if (v3 > .6) box(sx + ((v2 * 24) | 0), sy + ((v * 22) | 0), 3, 2, "#4e8a5f");
      // 落叶（秋色点缀）
      if (v3 > .78) box(sx + ((v2 * 26) | 0), sy + ((v * 26) | 0), 3, 2, v3 > .92 ? "#d98b3a" : "#b06a2e");
      // 细草
      if (v > .62) {
        const gx2 = sx + ((rnd(tx + 9, ty + 1) * 26) | 0), gy2 = sy + 8 + ((rnd(tx + 2, ty + 14) * 16) | 0);
        box(gx2, gy2, 1, 3, "#4f8f63"); box(gx2 + 2, gy2 + 1, 1, 2, "#3d7450");
      }
      return;
    }
    /* --- 水 · 青河镇：石砖路 --- */
    if (zn === "town" && t === 1) {
      box(sx, sy, T, T, "#9a9489");
      // 砖缝
      box(sx, sy + 15, T, 2, "#7d786e");
      box(sx + ((v * 16) | 0), sy, 2, 15, "#7d786e");
      box(sx + 16 + ((v2 * 12) | 0), sy + 17, 2, 15, "#7d786e");
      // 磨损高光
      if (v > .5) box(sx + 3, sy + 3, 9, 4, "#ada79b");
      if (v2 > .6) box(sx + 19, sy + 20, 8, 3, "#8b857a");
      return;
    }
    /* --- 市 · 契索城：错缝石板路（去掉棋盘格，改用随机石板 + 灰缝） --- */
    if (zn === "city" && t === 1) {
      box(sx, sy, T, T, "#8a8176");
      // 不规则石板：两三块随机大小的板面
      const pw1 = 12 + ((v * 8) | 0), ph1 = 10 + ((v2 * 6) | 0);
      box(sx + 2, sy + 2, pw1, ph1, v > .5 ? "#9a9184" : "#847b70");
      if (v3 > .5) box(sx + 18, sy + 4, 12, 10, "#948b7e");
      if (v > .35) box(sx + 3, sy + 18, 13, 11, "#8d8578");
      if (v2 > .55) box(sx + 19, sy + 19, 11, 10, "#857c71");
      // 高光磨损
      if (v3 > .7) box(sx + 5, sy + 4, 4, 2, "#aca396");
      if (v > .8) box(sx + 21, sy + 21, 3, 2, "#aca396");
      return;
    }
    /* --- 地层 · 黑泥沼泽：泥沼 + 晶簇幽光 --- */
    if (t === 8) {
      box(sx, sy, T, T, "#463a4a");
      box(sx + 4, sy + 6, 12, 4, "#554660");
      box(sx + 18, sy + 20, 9, 3, "#382e3c");
      const bub = (gameTime * 6 + v * 10 | 0) % 5;
      box(sx + 8 + ((v2 * 12) | 0), sy + 14 - bub, 3, 3, "#63527a");
      // 晶簇（少数格子）
      if (v3 > .8) {
        const cg = .45 + .35 * Math.sin(gameTime * 2.5 + tx);
        ctx.globalAlpha = cg;
        box(sx + 22, sy + 8, 2, 7, "#9b7fe0");
        box(sx + 24, sy + 10, 2, 5, "#c3a8ff");
        ctx.globalAlpha = 1;
      }
      return;
    }
    /* --- 纯视觉地形：浅河(9) / 熔岩池(10) / 山岩(11) --- */
    if (t === 9) {
      // 浅河：清澈见底 + 流动波光（不造成伤害）
      box(sx, sy, T, T, "#4f86ad");
      box(sx, sy, T, 3, "#63a0c4");
      const ph9 = (gameTime * 16 | 0) % 26;
      box(sx + 2 + ph9, sy + 8, 11, 1, "#9ccbe6");
      box(sx + 18 - ph9 * .5, sy + 18, 9, 1, "#7fb4d4");
      if (v > .8) box(sx + 7, sy + 24, 5, 1, "#c9e8f7");
      if (v2 > .85) box(sx + 20, sy + 6, 3, 2, "#b8dcee");
      return;
    }
    if (t === 10) {
      // 熔岩池：暗岩 + 翻涌岩浆 + 火星
      box(sx, sy, T, T, "#2a1c1e");
      const lg = .6 + .3 * Math.sin(gameTime * 2 + tx * .8 + ty * .5);
      ctx.globalAlpha = lg;
      box(sx + 4, sy + 6, 24, 20, "#c94a1e");
      box(sx + 6, sy + 8, 20, 16, "#e2602a");
      ctx.globalAlpha = 1;
      box(sx + 8, sy + 10, 12, 3, "#ffb347");
      box(sx + 14, sy + 18, 9, 2, "#ff8a3d");
      box(sx + 3, sy + 4, 26, 2, "#3a2a2c");
      box(sx + 3, sy + 27, 26, 2, "#3a2a2c");
      if (v3 > .7) {
        const sp = (gameTime * 20 + v * 40 | 0) % 20;
        box(sx + 10 + (v2 * 10 | 0), sy + 14 - sp * .4, 1, 2, "#ffd06a");
      }
      return;
    }
    if (t === 11) {
      // 山岩：连续岩体（受光面/背光面 + 岩纹），仅最上排有雪顶
      const top = ty === 0;
      box(sx, sy, T, T, "#5b5561");
      // 上半受光
      box(sx, sy, T, 10, "#6b6570");
      // 斜向岩面纹理
      ctx.fillStyle = "#4a4551";
      ctx.beginPath();
      ctx.moveTo(sx, sy + T * (.35 + v * .2));
      ctx.lineTo(sx + T, sy + T * (.5 + v2 * .2));
      ctx.lineTo(sx + T, sy + T);
      ctx.lineTo(sx, sy + T);
      ctx.closePath(); ctx.fill();
      // 岩缝
      if (v3 > .45) box(sx + 6 + ((v2 * 16) | 0), sy + 8, 2, 16, "#3c3743");
      if (v > .7) box(sx + 18, sy + 14, 3, 10, "#3c3743");
      // 雪顶（世界最上排，做成起伏的雪线）
      if (top) {
        const sp = .35 + v * .3;
        ctx.fillStyle = "#eef2f7";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 2);
        ctx.lineTo(sx, sy + T * sp);
        ctx.lineTo(sx + T * .5, sy + T * (sp - .12));
        ctx.lineTo(sx + T, sy + T * (sp + .05));
        ctx.lineTo(sx + T, sy + 2);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#c9d2dd";
        box(sx, sy + T * sp - 2, T, 2, "#c9d2dd");
      }
      return;
    }
    if (t === 0 || t === 3) {
      // 草地 / 森林空地：暖调草皮 + 明暗块 + 草叶簇 + 零星小花
      const warm = zn === "village";
      const base = t === 3 ? "#3f7d59" : (warm ? "#6a9256" : "#628f57");
      const shade = t === 3 ? "#356b4b" : (warm ? "#5a7d48" : "#577f4e");
      const light = t === 3 ? "#4b9068" : (warm ? "#79a363" : "#6d9c60");
      box(sx, sy, T, T, base);
      // 有机色斑（位置/尺寸全抖动，避免网格）
      if (v > .46) {
        const ox = ((v3 * 20) | 0), oy = ((v2 * 18) | 0);
        const w1 = 7 + ((rnd(tx + 3, ty + 9) * 10) | 0), h1 = 5 + ((rnd(tx + 5, ty + 2) * 6) | 0);
        box(sx + ox, sy + oy, w1, h1, v > .8 ? light : shade);
      }
      if (v2 > .58) {
        const ox2 = ((rnd(tx + 11, ty + 4) * 24) | 0), oy2 = ((rnd(tx + 6, ty + 13) * 22) | 0);
        box(sx + ox2, sy + oy2, 6 + ((v * 7) | 0), 4 + ((rnd(tx, ty + 8) * 3) | 0), v2 > .88 ? light : shade);
      }
      // 草叶（三两根小竖线）
      const gx = sx + 4 + ((v * 20) | 0), gy = sy + 6 + ((v2 * 18) | 0);
      box(gx, gy, 1, 4, "#7fb06a"); box(gx + 2, gy + 1, 1, 3, "#53834a"); box(gx + 4, gy, 1, 3, "#7fb06a");
      // 暖调区域的金色麦芒
      if (warm && v3 > .7) box(gx + 9, gy, 1, 5, "#d9c069");
      if (v3 > .82) { box(gx + 9, gy + 2, 2, 2, v3 > .92 ? "#f2d36a" : "#e8a8d8"); }
    } else if (t === 1) {
      // 泥路：底色 + 随机砂石 + 浅色车辙（位置全抖动，无规律）
      box(sx, sy, T, T, "#a8916b");
      const r1 = rnd(tx + 4, ty + 6), r2 = rnd(tx + 8, ty + 12), r3 = rnd(tx + 2, ty + 17);
      if (r1 > .3) box(sx + ((r1 * 26) | 0), sy + ((r2 * 24) | 0), 3 + ((r3 * 3) | 0), 2, "#bea983");
      if (r2 > .4) box(sx + ((r3 * 26) | 0), sy + ((r1 * 24) | 0), 2 + ((r1 * 3) | 0), 2, "#96805e");
      if (r3 > .45) box(sx + ((r2 * 28) | 0), sy + ((r3 * 26) | 0), 2, 2, "#7d6a4e");
      if (v > .78) box(sx + ((v2 * 24) | 0), sy + ((v3 * 22) | 0), 2, 2, "#d0bd97");
      // 淡车辙（沿路方向的浅色条，随机断续）
      if (v > .55) box(sx, sy + 12 + ((v2 * 6) | 0), 20 + ((v3 * 10) | 0), 1, "#b8a37e");
    } else if (t === 2) {
      // 水：分层深浅 + 岸边浅滩 + 流动波纹 + 反光
      const deep = v > .45;
      box(sx, sy, T, T, deep ? "#38618c" : "#4a7da8");
      if (v2 > .6) box(sx + 4, sy + 6, 12, 10, "#42719c");
      const ph = (gameTime * 14 | 0) % 24;
      box(sx + 2 + ph, sy + 9, 10, 1, "#82b3db");
      box(sx + 16 - ph * .4, sy + 19, 9, 1, "#6ba0cc");
      if (v > .82) box(sx + 6, sy + 25, 4, 1, "#bfe0f5");
      // 水面高光碎片
      if (v3 > .78) box(sx + 20, sy + 4 + (ph % 6), 3, 1, "#a9d2ef");
    } else {
      box(sx, sy, T, T, "#6b5c48");
    }
  }

  function drawTree(x, y, zone) {
    // 地面投影
    ctx.fillStyle = "rgba(16,24,18,0.22)";
    ctx.beginPath(); ctx.ellipse(x + 16, y + 30, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (zone === "forest") {
      // 山市雪松：尖锥层次 + 顶部高光
      box(x + 14, y + 22, 4, 10, "#4a3526");
      box(x + 2, y + 16, 28, 8, "#245039");
      box(x + 5, y + 9, 22, 9, "#2c6045");
      box(x + 8, y + 3, 16, 8, "#357251");
      box(x + 12, y - 1, 8, 6, "#3f8460");
      box(x + 11, y + 2, 3, 5, "#54a175");
      box(x + 4, y + 17, 6, 3, "#1d4230");
    } else {
      // 阔叶树：分层树冠 + 亮面/暗面
      box(x + 13, y + 22, 6, 10, "#5a3f2a");
      box(x + 13, y + 22, 2, 10, "#422d1e");
      box(x + 3, y + 10, 26, 14, "#2a5c40");
      box(x + 6, y + 4, 21, 14, "#357450");
      box(x + 9, y + 1, 15, 12, "#4a9165");
      box(x + 11, y + 3, 6, 6, "#5fa878");
      box(x + 4, y + 18, 7, 5, "#22492f");
      // 高光叶簇
      if (rnd(x, y) > .5) box(x + 17, y + 6, 4, 3, "#6fbd8a");
    }
  }
  function drawHouse(s, zone) {
    const x = s.x, y = s.y, w = s.w, h = s.h;
    // 屋顶配色随区域
    const roof = zone === "city" ? "#5a4a6e" : zone === "town" ? "#6e4a30" : "#8b4545";
    const roofHi = zone === "city" ? "#6d5a84" : zone === "town" ? "#845c3c" : "#a35a5a";
    const roofLo = zone === "city" ? "#3f3450" : zone === "town" ? "#523422" : "#6e3636";
    const wall = zone === "city" ? "#a89e8c" : "#c4b394";
    const wallShade = zone === "city" ? "#7f7768" : "#9a8869";
    // 地面投影
    ctx.fillStyle = "rgba(20,16,24,0.22)";
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 2, w / 2 + 6, 7, 0, 0, Math.PI * 2); ctx.fill();
    // 石砌地基（底部一条，增加厚度）
    box(x - 2, y + h - 8, w + 4, 8, zone === "city" ? "#6f6a60" : "#8a7c62");
    for (let bx = x + 2; bx < x + w; bx += 11) box(bx, y + h - 7, 1, 6, "#5f5443");
    // 墙体（受光面 + 背光面）
    box(x, y + 26, w, h - 34, wall);
    box(x, y + 26, w, 5, "#ddd0b4");
    // 右侧背光面（体现盒状体积）
    box(x + w - 7, y + 26, 7, h - 34, wallShade);
    // 木纹：竖向木板接缝
    for (let px = x + 14; px < x + w - 12; px += 16) {
      box(px, y + 28, 1, h - 38, wallShade);
    }
    // 横向腰线
    box(x, y + 44, w - 7, 2, "rgba(90,70,50,0.22)");
    // 厚屋顶：大斜面梯形
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 28); ctx.lineTo(x + w + 8, y + 28);
    ctx.lineTo(x + w - 1, y - 4); ctx.lineTo(x + 1, y - 4);
    ctx.closePath(); ctx.fill();
    // 屋脊高光面（斜顶受光）
    ctx.fillStyle = roofHi;
    ctx.beginPath();
    ctx.moveTo(x + 1, y - 4); ctx.lineTo(x + w - 1, y - 4);
    ctx.lineTo(x + w - 7, y - 11); ctx.lineTo(x + 7, y - 11);
    ctx.closePath(); ctx.fill();
    // 瓦垄（横纹 + 错位竖缝，做出瓦片感）
    for (let ry = y - 2; ry < y + 27; ry += 6) {
      box(x + 2, ry, w - 4, 1, roofLo);
      const off = ((ry / 6) | 0) % 2 ? 5 : 10;
      for (let rx = x + off; rx < x + w - 6; rx += 11) box(rx, ry + 1, 1, 5, roofLo);
    }
    // 烟囱（有的房子有）
    if (rnd(x, y) > .45) {
      const cxx = x + w - 26;
      box(cxx, y - 20, 11, 16, zone === "city" ? "#6d5a84" : "#7d4a44");
      box(cxx, y - 20, 11, 3, "#3d2a2a");
      box(cxx + 2, y - 24, 7, 5, "rgba(200,190,180,0.25)");
    }
    // 檐口阴影（体现屋顶厚度悬空感）
    box(x - 8, y + 28, w + 16, 5, roofLo);
    ctx.globalAlpha = .22;
    box(x, y + 33, w, 7, "#2a1c14");
    ctx.globalAlpha = 1;
    // 门（带门框 + 门槛）
    box(x + w / 2 - 9, y + h - 30, 18, 24, "#3a2818");
    box(x + w / 2 - 7, y + h - 28, 14, 22, "#4a3222");
    box(x + w / 2 + 4, y + h - 18, 2, 3, "#e8c56a");
    box(x + w / 2 - 11, y + h - 7, 22, 3, "#6b5b45");
    // 窗（暖光 + 十字窗棂）
    const wy = y + 38;
    box(x + 9, wy, 12, 12, "#ffe9a8");
    box(x + 9, wy, 12, 2, "#e8c56a");
    box(x + 15, wy, 1, 12, "#7a5c3a");
    box(x + 9, wy + 5, 12, 1, "#7a5c3a");
    if (w > 100) {
      box(x + w - 27, wy, 12, 12, "#ffe9a8");
      box(x + w - 27, wy, 12, 2, "#e8c56a");
      box(x + w - 21, wy, 1, 12, "#7a5c3a");
    }
  }
  function drawFence(s) { box(s.x + 4, s.y + 6, 4, 22, "#8a7250"); box(s.x, s.y + 10, 32, 4, "#9d835b"); }
  function drawRock(s) {
    // 石块立体：受光顶面 + 背光侧面 + 投影
    ctx.fillStyle = "rgba(20,18,26,0.2)";
    ctx.beginPath(); ctx.ellipse(s.x + 16, s.y + 28, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    box(s.x + 6, s.y + 18, 20, 10, "#5c5762");
    box(s.x + 9, s.y + 11, 14, 9, "#7d777f");
    box(s.x + 12, s.y + 13, 7, 4, "#9a939c");
  }
  function drawStake(s) {
    box(s.x + 4, s.y, 8, 26, "#6a4a2e");
    box(s.x, s.y + 6, 16, 4, "#8a6640");
  }
  function drawFire(x, y) {
    const f = (gameTime * 8 | 0) % 4;
    box(x + 2, y + 10, 12, 4, "#6a4a2e");
    box(x + 4, y + 6 - f, 8, 8 + f, "#e2602a");
    box(x + 6, y + 2 - f, 4, 8 + f, "#ffc94f");
  }
  function drawOak(x, y) {
    ctx.fillStyle = "rgba(16,24,18,0.2)";
    ctx.beginPath(); ctx.ellipse(x + 24, y + 62, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    // 扭曲树干（歪脖子）
    box(x + 18, y + 34, 12, 26, "#5a3f2a");
    box(x + 18, y + 34, 4, 26, "#422d1e");
    box(x + 22, y + 30, 8, 10, "#4a3423");
    // 分层树冠（秋色点缀）
    box(x + 4, y + 16, 40, 24, "#2a5c40");
    box(x + 10, y + 6, 32, 28, "#3d7a52");
    box(x + 16, y + 2, 24, 20, "#4e9066");
    box(x + 18, y + 8, 10, 8, "#63ad7c");
    box(x + 2, y + 26, 14, 14, "#22492f");
    if (rnd(x, y) > .4) { box(x + 30, y + 10, 5, 4, "#c88a3a"); box(x + 12, y + 20, 4, 3, "#b8762e"); }
  }
  function drawCampfire(x, y) {
    const f = (gameTime * 8 | 0) % 4;
    box(x + 2, y + 14, 26, 5, "#6b5a3a");
    box(x + 6, y + 12, 18, 4, "#8a6a42");
    box(x + 9, y + 4 - f, 10, 12 + f, "#e2602a");
    box(x + 12, y - 1 - f, 4, 10 + f, "#ffc94f");
    box(x, y + 20, 6, 4, "#6b6b72");
    box(x + 24, y + 20, 6, 4, "#6b6b72");
  }
  function drawTent(x, y) {
    ctx.fillStyle = "#5a4a3a";
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 30); ctx.lineTo(x + 20, y + 2); ctx.lineTo(x + 38, y + 30);
    ctx.closePath(); ctx.fill();
    box(x + 17, y + 16, 6, 14, "#2b231c");
    box(x + 4, y + 28, 34, 3, "#463a2c");
  }
  function drawDomainStone(x, y) {
    const g = .5 + .5 * Math.sin(gameTime * 3);
    box(x + 6, y + 12, 22, 12, "#6f6a72");
    box(x + 10, y + 4, 14, 10, "#8a848e");
    ctx.globalAlpha = .45 + .4 * g;
    box(x + 13, y - 4, 8, 9, "#c9a8ff");
    ctx.globalAlpha = 1;
  }
  function drawDomain(x, y) {
    const w = 62, h = 44;
    // 阴影
    ctx.fillStyle = "rgba(20,16,24,0.22)";
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 8, w / 2 + 8, 7, 0, 0, Math.PI * 2); ctx.fill();
    // 石基
    box(x + 2, y + h - 6, w, 8, "#8f8272");
    for (let bx = x + 6; bx < x + w; bx += 12) box(bx, y + h - 5, 1, 6, "#6f6557");
    // 墙体（受光 + 背光右面）
    box(x + 4, y + 22, w - 4, h - 28, "#c2b193");
    box(x + 4, y + 22, w - 4, 4, "#dccdaf");
    box(x + w - 9, y + 22, 9, h - 28, "#9c8b6d");
    // 木板缝
    for (let px = x + 16; px < x + w - 12; px += 15) box(px, y + 24, 1, h - 32, "#a2926f");
    // 厚屋顶
    ctx.fillStyle = "#7d4444";
    ctx.beginPath();
    ctx.moveTo(x - 2, y + 24); ctx.lineTo(x + w + 2, y + 24);
    ctx.lineTo(x + w - 4, y + 2); ctx.lineTo(x + 4, y + 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#965454";
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 2); ctx.lineTo(x + w - 4, y + 2);
    ctx.lineTo(x + w - 9, y - 4); ctx.lineTo(x + 9, y - 4);
    ctx.closePath(); ctx.fill();
    box(x - 2, y + 24, w + 4, 4, "#5e3131");
    // 瓦纹
    for (let ry = y + 4; ry < y + 23; ry += 6) box(x + 6, ry, w - 12, 1, "#5e3131");
    // 门
    box(x + w / 2 - 9, y + h - 22, 18, 22, "#3a2818");
    box(x + w / 2 - 7, y + h - 20, 14, 20, "#4a3222");
    box(x + w / 2 + 4, y + h - 11, 2, 3, "#e8c56a");
    // 窗
    box(x + 12, y + 32, 11, 10, "#ffe9a8");
    box(x + 12, y + 32, 11, 2, "#e8c56a");
    box(x + w - 23, y + 32, 11, 10, "#ffe9a8");
    // 门灯
    ctx.globalAlpha = .45 + .3 * Math.sin(gameTime * 2);
    box(x + w / 2 - 20, y + h - 24, 5, 5, "#ffe9a8");
    box(x + w / 2 + 15, y + h - 24, 5, 5, "#ffe9a8");
    ctx.globalAlpha = 1;
  }
  function drawTowerSolid(s) {
    const x = s.x, y = s.y, w = s.w, h = s.h;
    // 地面阴影
    ctx.fillStyle = "rgba(10,6,18,0.35)";
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 4, w / 2 + 10, 9, 0, 0, Math.PI * 2); ctx.fill();
    // 塔身：受光左面 + 背光右面
    box(x, y, w, h, "#3d3450");
    box(x, y, w * .55, h, "#4a3f60");
    box(x + 6, y + 8, w - 12, h - 16, "#2e2740");
    // 塔檐层叠（体现高度）
    for (let i = 0; i < 3; i++) {
      box(x - 3, y + 6 + i * 10, w + 6, 3, "#56496e");
      box(x - 3, y + 9 + i * 10, w + 6, 2, "#241d30");
    }
    // 窗口幽光
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = .35 + .3 * Math.sin(gameTime * 1.8 + i);
      box(x + w * .3, y + 16 + i * 12, 6, 7, "#a9e6ff");
      ctx.globalAlpha = 1;
    }
    // 塔门
    box(x + w / 2 - 8, y + h - 26, 16, 26, "#191423");
    ctx.globalAlpha = .5 + .4 * Math.sin(gameTime * 2.4);
    box(x + w / 2 - 5, y + h - 22, 10, 12, "#a9e6ff");
    ctx.globalAlpha = 1;
    // 塔基台阶
    box(x - 8, y + h - 6, w + 16, 6, "#241d30");
    box(x - 4, y + h - 2, w + 8, 4, "#1a1524");
    // 塔尖 + 顶光
    box(x + w / 2 - 2, y - 8, 4, 10, "#6d5f8c");
    ctx.globalAlpha = .7;
    box(x + w / 2 - 3, y - 16, 6, 8, "#ffe9a8");
    ctx.globalAlpha = 1;
  }
  function drawTavernSolid(s) {
    const x = s.x, y = s.y, w = s.w, h = s.h;
    // 阴影
    ctx.fillStyle = "rgba(20,14,20,0.25)";
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 2, w / 2 + 8, 8, 0, 0, Math.PI * 2); ctx.fill();
    // 墙体双色
    box(x, y + 14, w, h - 14, "#a8906c");
    box(x, y + 14, w, 6, "#c0a882");
    box(x, y + h - 8, w, 8, "#8a7350");
    // 厚屋顶
    ctx.fillStyle = "#6e4a30";
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 14); ctx.lineTo(x + w + 6, y + 14);
    ctx.lineTo(x + w - 2, y - 2); ctx.lineTo(x + 2, y - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#845c3c";
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 2); ctx.lineTo(x + w - 2, y - 2);
    ctx.lineTo(x + w - 8, y - 7); ctx.lineTo(x + 8, y - 7);
    ctx.closePath(); ctx.fill();
    box(x - 6, y + 14, w + 12, 4, "#523422");
    // 横梁
    box(x, y + 26, w, 2, "#7a5f42");
    // 门
    box(x + w / 2 - 9, y + h - 24, 18, 24, "#3a2a1a");
    box(x + w / 2 - 7, y + h - 22, 14, 22, "#4a3623");
    box(x + w / 2 + 4, y + h - 12, 2, 2, "#e8c56a");
    // 双窗暖光
    box(x + 12, y + 22, 15, 11, "#ffe9a8");
    box(x + w - 27, y + 22, 15, 11, "#ffe9a8");
    box(x + 12, y + 22, 15, 2, "#e8c56a");
    box(x + w - 27, y + 22, 15, 2, "#e8c56a");
    // 招牌灯
    box(x + w / 2 - 12, y - 6, 24, 8, "#e2602a");
    box(x + w / 2 - 10, y - 4, 20, 4, "#ffe9a8");
    ctx.globalAlpha = .4 + .3 * Math.sin(gameTime * 3);
    box(x + w / 2 - 16, y - 8, 32, 12, "#ffc94f");
    ctx.globalAlpha = 1;
  }
  function drawMoonWell(x, y) {
    box(x - 2, y + 6, 36, 20, "#8a8494");
    box(x + 2, y + 2, 28, 10, "#a9a4b4");
    box(x + 6, y - 2, 20, 8, "#4a3d68");
    ctx.globalAlpha = .55 + .4 * Math.sin(gameTime * 2);
    box(x + 9, y - 4, 14, 8, "#c9e8ff");
    ctx.globalAlpha = 1;
    box(x - 4, y + 8, 3, 10, "#6d5f8c");
    box(x + 33, y + 8, 3, 10, "#6d5f8c");
  }
  function drawWolf(e) {
    const b = (gameTime * 6 | 0) % 2;
    const x = Math.round(e.x - 14), y = Math.round(e.y - 14);
    box(x, y + 8, 26, 10, "#5c5468");
    box(x + 20, y + 2 + b, 12, 12, "#6a6178");
    box(x + 22, y + b, 3, 5, "#6a6178");
    box(x + 27, y + b, 3, 5, "#6a6178");
    box(x + 30, y + 6 + b, 3, 3, "#c86ae2");
    box(x + 2, y + 18, 4, 6, "#443c50");
    box(x + 9, y + 18 + (b ? 1 : 0), 4, 6 - (b ? 1 : 0), "#443c50");
    box(x + 16, y + 18, 4, 6, "#443c50");
    box(x + 22, y + 18 + (b ? 1 : 0), 4, 6 - (b ? 1 : 0), "#443c50");
    box(x - 4, y + 4, 6, 8, "#5c5468");
  }
  function drawOwl(e) {
    const b = Math.sin(gameTime * 5) * 3;
    const x = Math.round(e.x - 12), y = Math.round(e.y - 22 + b);
    box(x, y + 6, 22, 20, "#6e5644");
    box(x + 3, y + 10, 16, 12, "#8a6e56");
    box(x + 4, y, 6, 8, "#6e5644");
    box(x + 12, y, 6, 8, "#6e5644");
    box(x + 6, y + 2, 3, 3, "#ffb347");
    box(x + 13, y + 2, 3, 3, "#ffb347");
    box(x + 9, y + 8, 4, 5, "#e0a83a");
    box(x - 6, y + 10 + (b > 0 ? 2 : 0), 8, 4, "#5c4638");
    box(x + 20, y + 10 + (b > 0 ? 2 : 0), 8, 4, "#5c4638");
    box(x + 6, y + 26, 4, 6, "#e0a83a");
    box(x + 12, y + 26, 4, 6, "#e0a83a");
  }

  function drawShrub(x, y, kind) {
    if (kind === 1) {
      // 蕨类：羽状大叶
      ctx.fillStyle = "rgba(14,26,18,0.2)";
      ctx.beginPath(); ctx.ellipse(x + 11, y + 22, 12, 3, 0, 0, Math.PI * 2); ctx.fill();
      box(x + 9, y + 12, 3, 11, "#2b5c40");
      for (let i = 0; i < 4; i++) {
        box(x + 1 - i, y + 6 + i * 3, 10, 2, i > 2 ? "#356e4c" : "#3f7d55");
        box(x + 10 + i, y + 6 + i * 3, 10, 2, i > 2 ? "#356e4c" : "#3f7d55");
      }
    } else if (kind === 2) {
      // 野花丛
      ctx.fillStyle = "rgba(14,26,18,0.16)";
      ctx.beginPath(); ctx.ellipse(x + 11, y + 21, 11, 3, 0, 0, Math.PI * 2); ctx.fill();
      box(x + 4, y + 10, 2, 11, "#3f7d55"); box(x + 10, y + 8, 2, 13, "#356e4c"); box(x + 16, y + 11, 2, 10, "#3f7d55");
      box(x + 2, y + 6, 6, 6, "#e8a8d8"); box(x + 8, y + 4, 6, 6, "#f2d36a");
      box(x + 15, y + 7, 5, 5, "#9ec8f0"); box(x + 6, y + 13, 4, 4, "#f0b6d0");
    } else {
      // 圆灌木（带受光面）
      ctx.fillStyle = "rgba(14,26,18,0.2)";
      ctx.beginPath(); ctx.ellipse(x + 13, y + 22, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
      box(x + 2, y + 10, 22, 11, "#28573b");
      box(x + 4, y + 5, 18, 9, "#356e4c");
      box(x + 7, y + 3, 12, 7, "#478a5f");
      box(x + 9, y + 5, 7, 4, "#58a370");
      box(x + 3, y + 16, 8, 5, "#1f4530");
    }
  }

  function drawChar(cx, cy, dir, frame, cloth, hair, hostile) {
    const x = Math.round(cx - 8), y = Math.round(cy - 24);
    const skin = "#e8c9a0";
    const off = frame ? 1 : 0;
    box(x + 4, y + 19 - off, 3, 5, "#2c2636");
    box(x + 9, y + 19 + off, 3, 5, "#2c2636");
    box(x + 3, y + 10, 10, 9, cloth);
    box(x + 1, y + 11, 2, 6, cloth);
    box(x + 13, y + 11, 2, 6, cloth);
    box(x + 4, y + 3, 8, 7, skin);
    box(x + 3, y + 1, 10, 3, hair);
    box(x + 3, y + 3, 2, 6, hair);
    box(x + 11, y + 3, 2, 6, hair);
    if (dir === 0) { box(x + 6, y + 6, 1, 2, "#241d2e"); box(x + 9, y + 6, 1, 2, "#241d2e"); }
    else if (dir === 1) { box(x + 10, y + 6, 1, 2, "#241d2e"); }
    else if (dir === 2) { box(x + 5, y + 6, 1, 2, "#241d2e"); box(x + 9, y + 6, 1, 2, "#241d2e"); }
    else { box(x + 6, y + 6, 1, 2, "#241d2e"); }
    if (hostile) { box(x + 12, y - 4, 3, 3, "#e24b4a"); }
  }

  /* 用提供的形象图绘制角色；脚底对齐 (cx, cy)，朝左时水平翻转 */
  function drawSprite(key, cx, cy, dir, scale, hostile) {
    // 脚底椭圆投影，让角色"落"在地面上更有立体感
    ctx.fillStyle = "rgba(20,14,28,0.28)";
    ctx.beginPath();
    ctx.ellipse(Math.round(cx), Math.round(cy + 2), 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    const img = SPRITES[key];
    if (!img) { drawChar(cx, cy, dir, 0, "#6a4f8c", "#3a2f45", hostile); return; }
    const s = scale || 0.5;
    const w = Math.round(img.width * s), h = Math.round(img.height * s);
    const x = Math.round(cx - w / 2), y = Math.round(cy - h + 4);
    if (dir === 3) {
      ctx.save();
      ctx.translate(Math.round(cx), 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -w / 2, y, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(img, x, y, w, h);
    }
    if (hostile) { box(Math.round(cx + 8), y - 3, 3, 3, "#e24b4a"); }
  }

  function drawHerb(h) {
    if (h.kind === "mushroom") {
      box(h.x - 1, h.y - 7, 3, 7, "#d8d0f0");
      box(h.x - 6, h.y - 11, 12, 5, "#8fa8e0");
      box(h.x - 4, h.y - 13, 8, 3, "#c6d4ff");
    } else if (h.kind === "glowgrass") {
      ctx.globalAlpha = .5 + .4 * Math.sin(gameTime * 4 + h.x);
      box(h.x - 7, h.y - 11, 14, 11, "#7bd6a8");
      ctx.globalAlpha = 1;
      box(h.x - 2, h.y - 15, 4, 6, "#c8ffe6");
    } else {
      box(h.x - 2, h.y - 6, 4, 8, "#4f9a63");
      box(h.x - 6, h.y - 3, 4, 3, "#6fb878");
      box(h.x + 2, h.y - 5, 4, 3, "#6fb878");
      box(h.x - 1, h.y - 10, 2, 3, "#d8d0f0");
    }
  }
  function drawCorpse(c) {
    ctx.globalAlpha = .55;
    box(c.x - 10, c.y - 3, 20, 5, c.color);
    box(c.x + 8, c.y - 5, 4, 3, "#e24b4a");
    ctx.globalAlpha = 1;
    if (!c.looted) { box(c.x - 2, c.y - 14, 4, 5, "#ffe9a8"); }
  }

  function draw() {
    ctx.fillStyle = "#2a2438"; ctx.fillRect(0, 0, W, H);
    const camX = clamp(P.x - W / 2, 0, PW - W), camY = clamp(P.y - H / 2, 0, PH - H);
    const x0 = (camX / T) | 0, y0 = (camY / T) | 0;
    const nx = Math.ceil(W / T) + 1, ny = Math.ceil(H / T) + 1;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const tx = x0 + i, ty = y0 + j;
      if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) continue;
      drawTile(tx, ty, tiles[ty][tx], tx * T - camX, ty * T - camY);
    }
    ctx.save(); ctx.translate(-camX, -camY);

    /* 统一收集可绘制实体，按「脚底 Y」排序 → 实现前后遮挡（立体感核心） */
    const draws = [];
    const inView = (x, y, w, h) => !(x + w < camX - 40 || x > camX + W + 40 || y + h < camY - 40 || y > camY + H + 40);
    for (const s of solids) {
      if (!inView(s.x, s.y, s.w, s.h)) continue;
      const footY = s.y + s.h;
      if (s.type === "fence") draws.push({ y: footY - 4, fn: () => drawFence(s) });
      else if (s.type === "tree") draws.push({ y: footY, fn: () => drawTree(s.x, s.y, zoneAt((s.x / T) | 0, (s.y / T) | 0)) });
      else if (s.type === "house") draws.push({ y: footY, fn: () => drawHouse(s, zoneAt((s.x / T) | 0, (s.y / T) | 0)) });
      else if (s.type === "rock") draws.push({ y: footY - 6, fn: () => drawRock(s) });
      else if (s.type === "stake") draws.push({ y: footY, fn: () => drawStake(s) });
      else if (s.type === "tower") draws.push({ y: footY, fn: () => drawTowerSolid(s) });
      else if (s.type === "tavern") draws.push({ y: footY, fn: () => drawTavernSolid(s) });
    }
    for (const d of decor) {
      if (!inView(d.x - 16, d.y - 16, 64, 64)) continue;
      if (d.type === "fire") draws.push({ y: d.y + 16, fn: () => drawFire(d.x, d.y) });
      else if (d.type === "oak") draws.push({ y: d.y + 60, fn: () => drawOak(d.x, d.y) });
      else if (d.type === "campfire") draws.push({ y: d.y + 24, fn: () => drawCampfire(d.x, d.y) });
      else if (d.type === "tent") draws.push({ y: d.y + 32, fn: () => drawTent(d.x, d.y) });
      else if (d.type === "domainStone" && !P.flags.domainBuilt) draws.push({ y: d.y + 24, fn: () => drawDomainStone(d.x, d.y) });
      else if (d.type === "shrub") draws.push({ y: d.y + 16, fn: () => drawShrub(d.x, d.y, d.kind) });
    }
    if (P.flags.domainBuilt) {
      draws.push({ y: DOMAIN.y + 2, fn: () => drawDomain(DOMAIN.x - 33, DOMAIN.y - 62) });
      if (P.flags.domainLv2) {
        draws.push({ y: DOMAIN.y - 20, fn: () => drawMoonWell(DOMAIN.x + 46, DOMAIN.y - 40) });
        draws.push({ y: DOMAIN.y + 2, fn: () => drawDomain(DOMAIN.x - 110, DOMAIN.y - 46) });
      }
    }
    for (const h of P.herbs) if (!P.interactedHerbs[h.id]) draws.push({ y: h.y, fn: () => drawHerb(h) });
    for (const c of P.corpses) draws.push({ y: c.y, fn: () => drawCorpse(c) });
    for (const n of npcs) {
      if (n.dead || !npcVisible(n)) continue;
      draws.push({ y: n.y, fn: () => drawSprite(n.sprite || "villager_m", n.x, n.y, n.dir, n.scale || 0.5, n.role === "hostile") });
    }
    for (const e of P.enemies) {
      if (e.type === "wolf") draws.push({ y: e.y, fn: () => drawWolf(e) });
      else if (e.type === "owl") draws.push({ y: e.y, fn: () => drawOwl(e) });
      else {
        const sp = (e.type === "cori" || e.type === "leader" || ["evan","giles","mody","mageR","mageB","esther","sage"].includes(e.type)) ? "mage" : "villager_m";
        const sc = (e.type === "esther" || e.type === "sage") ? .58 : .5;
        draws.push({ y: e.y, fn: () => drawSprite(sp, e.x, e.y, e.dir, sc, true) });
      }
    }
    // 玩家加入排序队列 —— 走到屋后/树后会被自然遮挡
    draws.push({ y: P.y, fn: () => drawSprite("heroine", P.x, P.y, P.dir, 0.52, false) });
    draws.sort((a, b) => a.y - b.y);
    for (const d of draws) d.fn();

    // 血条与名字统一浮在最上层（避免被遮挡后看不见）
    for (const n of npcs) {
      if (n.dead || !npcVisible(n)) continue;
      drawBar(n.x - 11, n.y - 40, 22, 3, n.hp / n.maxHp, "#d9536a");
      ctx.font = "9px sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = n.role === "hostile" ? "#f0a0a0" : "#e0d6f0";
      ctx.fillText(n.name, n.x, n.y - 44);
      if (n.role === "hostile") { ctx.fillStyle = "#888"; ctx.fillText("[灰ID]", n.x, n.y - 53); }
    }
    for (const e of P.enemies) {
      if (e.type === "wolf") drawBar(e.x - 16, e.y - 34, 32, 4, e.hp / e.maxHp, "#d9536a");
      else if (e.type === "owl") drawBar(e.x - 16, e.y - 38, 32, 4, e.hp / e.maxHp, "#d9536a");
      else drawBar(e.x - 11, e.y - 40, 22, 3, e.hp / e.maxHp, "#d9536a");
      ctx.font = "9px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#f0a0a0";
      ctx.fillText(S.npcs[e.type] ? S.npcs[e.type].name : "士兵", e.x, e.y - 44);
    }

    for (const s of P.shots) {
      box(s.x - 4, s.y - 4, 8, 8, "#ffb347");
      box(s.x - 2, s.y - 2, 4, 4, "#fff2a0");
    }
    for (const p of P.parts) { ctx.globalAlpha = p.life / 30; box(p.x, p.y, p.s, p.s, p.c); ctx.globalAlpha = 1; }
    for (const f of P.floats) {
      ctx.globalAlpha = Math.min(1, f.life / 30);
      ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = f.c; ctx.fillText(f.txt, f.x, f.y); ctx.globalAlpha = 1;
    }
    drawQuestGuide();
    drawAnchors();
    ctx.restore();

    if (P.mins > 20 * 60 || P.mins < 6 * 60) {
      ctx.fillStyle = "rgba(36,28,84,0.34)"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,240,200,0.06)"; ctx.fillRect(0, 0, W, H);
    }
    const warn = P.wanted ? "通缉中 ☆☆" : "";
    if (warn) {
      ctx.font = "20px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "rgba(226,75,74,.55)";
      ctx.fillText(warn, W / 2, 44);
    }
  }

  function drawBar(x, y, w, h, r, c) {
    box(x, y, w, h, "#241d2e"); box(x, y, Math.max(0, w * r), h, c);
  }

  /* 任务路线指引：在目标处画脉冲光圈 + 上升光柱 + 浮动箭头 */
  function drawQuestGuide() {
    if (!P.started || dialogueOpen || choiceOpen) return;
    const q = currentQuest();
    if (!q) return;
    const t = questTarget(q.id);
    if (!t) return;
    const gx = t.x, gy = t.y;
    const bob = Math.sin(gameTime * 3) * 4;
    const pulse = .5 + .5 * Math.sin(gameTime * 4);
    // 地面光圈
    ctx.save();
    ctx.globalAlpha = .35 + .3 * pulse;
    ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(gx, gy, 16 + pulse * 6, 6 + pulse * 2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = .18;
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath(); ctx.ellipse(gx, gy, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    // 上升光柱
    ctx.globalAlpha = .12 + .08 * pulse;
    ctx.fillStyle = "#ffe9a8";
    ctx.fillRect(gx - 6, gy - 90, 12, 90);
    ctx.restore();
    // 顶部浮动箭头（向下）
    const ay = gy - 92 + bob;
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath();
    ctx.moveTo(gx - 7, ay); ctx.lineTo(gx + 7, ay); ctx.lineTo(gx, ay + 10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(40,30,16,.85)";
    ctx.font = "10px sans-serif"; ctx.textAlign = "center";
    const label = t.label || "任务目标";
    const tw = ctx.measureText(label).width + 10;
    ctx.fillRect(gx - tw / 2, ay - 16, tw, 14);
    ctx.fillStyle = "#ffe9a8"; ctx.fillText(label, gx, ay - 6);
  }

  /* 传送锚点：世界中的石碑，未点亮灰、点亮后泛青蓝光 */
  function drawAnchors() {
    for (const a of ANCHORS) {
      if (a.x < 0 || a.y < 0 || a.x > PW || a.y > PH) continue;
      const on = !!P.anchors[a.id];
      const x = a.x, y = a.y;
      // 石碑底座
      box(x - 9, y - 2, 18, 6, "#5a5266");
      box(x - 6, y - 22, 12, 21, on ? "#4a6b86" : "#5c5666");
      box(x - 7, y - 24, 14, 4, on ? "#7fb0d8" : "#6b6578");
      if (on) {
        const glow = .55 + .45 * Math.sin(gameTime * 3 + a.x);
        ctx.globalAlpha = .4 + .4 * glow;
        box(x - 3, y - 20, 6, 14, "#a9e6ff");
        box(x - 5, y - 27, 10, 3, "#c9f0ff");
        ctx.globalAlpha = 1;
        // 悬浮光点
        ctx.fillStyle = "#c9f0ff";
        ctx.beginPath(); ctx.arc(x, y - 32 + Math.sin(gameTime * 2) * 3, 2, 0, Math.PI * 2); ctx.fill();
      } else {
        box(x - 2, y - 18, 4, 10, "#45404e");
      }
    }
  }

  /* ---------------- 小地图 ---------------- */
  const MM_COLORS = {
    0: "#628f57", 1: "#a8916b", 2: "#4a7ba8", 3: "#3f7d59", 8: "#4c3f52",
    9: "#5b93bb", 10: "#c94a1e", 11: "#7d7684", 12: "#4f7350"
  };
  let lastRegion = "";
  const mmBase = document.createElement("canvas");
  mmBase.width = 150; mmBase.height = 105;
  const mbctx = mmBase.getContext("2d");
  function rebuildMinimapBase() {
    if (!mbctx) return;
    const mw = mmBase.width, mh = mmBase.height;
    const sx = mw / MW, sy = mh / MH;
    mbctx.fillStyle = "#2a2438"; mbctx.fillRect(0, 0, mw, mh);
    for (let y = 0; y < MH; y++) {
      for (let x = 0; x < MW; x++) {
        const t = tiles[y] ? tiles[y][x] : 0;
        let c = MM_COLORS[t];
        if (!c) {
          // 草地/泥地按区域上色，让小地图能看出六大分区
          const zn = zoneAt(x, y);
          if (t === 0 || t === 3) {
            c = zn === "forest" ? "#39684a" : zn === "moor" ? "#4f7350" : zn === "tower" ? "#3a2f33" : "#6a9256";
          } else if (t === 1) {
            c = zn === "town" ? "#9a9489" : zn === "city" ? "#8a8176" : "#a8916b";
          } else c = "#628f57";
        }
        mbctx.fillStyle = c;
        mbctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
      }
    }
  }
  function drawMinimap() {
    if (!mctx) return;
    const mw = miniCv.width, mh = miniCv.height;
    const sx = mw / MW, sy = mh / MH; // 1.875 / 1.875
    mctx.drawImage(mmBase, 0, 0);
    // 锚点
    for (const a of ANCHORS) {
      const ax = a.x / T * sx, ay = a.y / T * sy;
      mctx.fillStyle = P.anchors[a.id] ? "#a9e6ff" : "#6f6a78";
      mctx.fillRect(ax - 2, ay - 2, 4, 4);
    }
    // 任务目标（闪烁红点）
    const q = currentQuest();
    if (q) {
      const t = questTarget(q.id);
      if (t) {
        const tx = t.x / T * sx, ty = t.y / T * sy;
        mctx.fillStyle = (gameTime * 4 | 0) % 2 ? "#ff6b6b" : "#ffe9a8";
        mctx.beginPath(); mctx.arc(tx, ty, 3.2, 0, Math.PI * 2); mctx.fill();
      }
    }
    // 玩家（白点 + 视野框）
    const px = P.x / T * sx, py = P.y / T * sy;
    mctx.strokeStyle = "rgba(255,255,255,.35)"; mctx.lineWidth = 1;
    mctx.strokeRect(px - (W / T / 2) * sx, py - (H / T / 2) * sy, (W / T) * sx, (H / T) * sy);
    mctx.fillStyle = "#ffffff";
    mctx.beginPath(); mctx.arc(px, py, 3, 0, Math.PI * 2); mctx.fill();
    // 地区名
    const rn = regionAt(P.x, P.y);
    if (rn !== lastRegion) { lastRegion = rn; $("regionName").textContent = rn; }
  }

  /* ---------------- 输入与移动 ---------------- */
  document.addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) e.preventDefault();
    if (k === " " || k === "enter") {
      if (dialogueOpen && !choiceOpen) { advanceScript(); return; }
    }
    if (!P.started) return;
    if (k === "escape") {
      if ($("teleport").style.display === "flex") closeTeleport();
      else toggleInv();
      return;
    }
    if (k === "m") { toggleTeleport(); return; }
    if ($("inventory").style.display === "flex" || $("teleport").style.display === "flex") return;
    if (dialogueOpen || choiceOpen) return;
    if (k === "j") fireball();
    if (k === "q") identify();
    if (k === "e") interact();
    if (k === "f") loot();
    if (k === "k") healSpell();
    if (k === "1") save();
    if (k === "r") load();
    if (k === "h") healTest();
  });
  document.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

  /* ---------------- 手机触屏 ---------------- */
  const isTouch = ("ontouchstart" in window) || navigator.maxTouchPoints > 0;
  if (isTouch) document.body.classList.add("touch");

  let stickActive = false, stickCx = 0, stickCy = 0, stickVec = { x: 0, y: 0 };
  const stick = $("stick"), knob = $("knob");
  function stickMove(ev) {
    const t = ev.touches ? ev.touches[0] : ev;
    let dx = t.clientX - stickCx, dy = t.clientY - stickCy;
    const max = 38, len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    knob.style.transform = "translate(" + dx + "px," + dy + "px)";
    stickVec.x = dx / max; stickVec.y = dy / max;
  }
  stick.addEventListener("touchstart", e => {
    e.preventDefault(); stickActive = true;
    const r = stick.getBoundingClientRect();
    stickCx = r.left + r.width / 2; stickCy = r.top + r.height / 2;
    stickMove(e);
  }, { passive: false });
  stick.addEventListener("touchmove", e => { e.preventDefault(); stickMove(e); }, { passive: false });
  function stickEnd() {
    stickActive = false; stickVec.x = 0; stickVec.y = 0;
    knob.style.transform = "translate(0,0)";
  }
  stick.addEventListener("touchend", stickEnd);
  stick.addEventListener("touchcancel", stickEnd);

  function tap(id, fn) {
    const el = $(id);
    el.addEventListener("touchstart", e => { e.preventDefault(); fn(); }, { passive: false });
    el.addEventListener("click", e => { e.preventDefault(); fn(); });
  }
  tap("tbFire", () => { if (P.started && !dialogueOpen && !choiceOpen) fireball(); });
  tap("tbId",   () => { if (P.started && !dialogueOpen && !choiceOpen) identify(); });
  tap("tbAct",  () => { if (P.started && !dialogueOpen && !choiceOpen) interact(); });
  tap("tbLoot", () => { if (P.started && !dialogueOpen && !choiceOpen) loot(); });
  tap("tbBag",  toggleInv);
  tap("tbMap",  toggleTeleport);
  tap("tbHeal", () => { if (P.started && !dialogueOpen && !choiceOpen) healSpell(); });
  tap("tbSave", () => { if (P.started) save(); });
  tap("tbLoad", () => { if (P.started) load(); });

  /* 背包关闭：右上角 ✕，或点空白处 */
  const invClose = $("invClose");
  invClose.addEventListener("click", e => { e.preventDefault(); closeInv(); });
  invClose.addEventListener("touchstart", e => { e.preventDefault(); closeInv(); }, { passive: false });
  $("inventory").addEventListener("click", e => { if (e.target.id === "inventory") closeInv(); });
  const tpClose = $("tpClose");
  tpClose.addEventListener("click", e => { e.preventDefault(); closeTeleport(); });
  tpClose.addEventListener("touchstart", e => { e.preventDefault(); closeTeleport(); }, { passive: false });
  $("teleport").addEventListener("click", e => { if (e.target.id === "teleport") closeTeleport(); });
  $("dialogue").addEventListener("touchstart", e => {
    e.preventDefault();
    if (dialogueOpen && !choiceOpen) advanceScript();
  }, { passive: false });

  function healTest() { P.hp = P.maxHp; P.mp = P.maxMp; notice("调试：生命与魔力已回满"); }

  function move(dt) {
    if (!P.started || dialogueOpen || choiceOpen || $("inventory").style.display === "flex" || $("teleport").style.display === "flex") return;
    let dx = 0, dy = 0;
    if (keys["a"] || keys["arrowleft"]) dx -= 1;
    if (keys["d"] || keys["arrowright"]) dx += 1;
    if (keys["w"] || keys["arrowup"]) dy -= 1;
    if (keys["s"] || keys["arrowdown"]) dy += 1;
    if (stickActive && (Math.abs(stickVec.x) > .2 || Math.abs(stickVec.y) > .2)) {
      dx = stickVec.x; dy = stickVec.y;
    }
    P.moving = !!(dx || dy);
    if (dx || dy) {
      const len = Math.hypot(dx, dy); dx /= len; dy /= len;
      if (Math.abs(dx) > Math.abs(dy)) P.dir = dx > 0 ? 1 : 3;
      else P.dir = dy > 0 ? 0 : 2;
      const sp = 108 * dt;
      // 未开放区域空气墙：村庄以南、沼泽以西暂时封住；走出过沼泽后解锁西南
      const unlocked = P.flags.swampUnlocked;
      const limitBottom = unlocked ? 54 * T : 41 * T;
      const limitLeft = unlocked ? 2 * T : 22 * T;
      let nx = clamp(P.x + dx * sp, 16, PW - 16), ny = clamp(P.y + dy * sp, 16, PH - 16);
      if (ny > limitBottom && P.y <= limitBottom) {
        ny = limitBottom;
        warnEdge("下面的区域以后再来探索吧");
      }
      if (nx < limitLeft && P.x >= limitLeft) {
        nx = limitLeft;
        warnEdge("西边的黑泥沼泽以后再来探索吧");
      }
      if (!solidAt(nx - 7, P.y - 10, 14, 12)) P.x = nx;
      if (!solidAt(P.x - 7, ny - 10, 14, 12)) P.y = ny;
      P.anim = (gameTime * 7 | 0) % 2;
    }
    const t = tileAt(P.x, P.y);
    if (t === 8 || t === 2) {
      if (!P.poisonCd || P.poisonCd <= 0) {
        P.poisonCd = .8;
        P.hp = Math.max(0, P.hp - 8);
        float("-8", P.x, P.y - 26, "#e24b4a");
      }
      P.poisonCd -= dt;
    }
  }

  /* ---------------- 战斗 ---------------- */
  function fireball() {
    if (P.mp < 10) { notice("魔力不足（火球术消耗 10 点）"); return; }
    const meteor = P.skills.includes("火流星");
    const mpAtCast = P.mp;
    const dmg = meteor ? mpAtCast * 3 : mpAtCast * 2;
    P.mp -= 10;
    let vx, vy;
    let target = null, td = 190;
    for (const e of P.enemies) {
      const dd = dist(P, e);
      if (dd < td) { td = dd; target = e; }
    }
    for (const n of npcs) {
      if (n.dead || !npcVisible(n)) continue;
      const dd = dist(P, n);
      if (dd < td) { td = dd; target = n; }
    }
    if (target) {
      const a = Math.atan2(target.y - (P.y - 6), target.x - P.x);
      vx = Math.cos(a) * 240; vy = Math.sin(a) * 240;
    } else {
      const d = [[0, 1], [1, 0], [0, -1], [-1, 0]][P.dir];
      vx = d[0] * 220; vy = d[1] * 220;
    }
    P.shots.push({ x: P.x, y: P.y - 6, vx: vx, vy: vy, life: 1.2, dmg: dmg, burnT: mpAtCast * (meteor ? .8 : .5), meteor: meteor });
    for (let i = 0; i < (meteor ? 8 : 4); i++) P.parts.push({ x: P.x + (Math.random() - .5) * 8, y: P.y - 6 + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 40, vy: -Math.random() * 40, life: 20, s: 2, c: meteor ? "#ff7b3d" : "#ffb347" });
  }

  /* 回春术：按 K / ❤，消耗 15 魔力回复 45 生命 */
  function healSpell() {
    if (!P.skills.includes("回春术")) { notice("尚未学会回春术（医师剧情后获得）"); return; }
    if (P.healCd > 0) { notice("回春术冷却中"); return; }
    if (P.mp < 15) { notice("魔力不足（回春术消耗 15 点）"); return; }
    P.mp -= 15; P.healCd = 3;
    P.hp = Math.min(P.maxHp, P.hp + 45);
    float("+45", P.x, P.y - 30, "#7fd6a3");
    for (let i = 0; i < 10; i++) P.parts.push({ x: P.x + (Math.random() - .5) * 24, y: P.y - (Math.random() * 30), vx: 0, vy: -30, life: 26, s: 2, c: "#9be6b8" });
    updateHUD();
  }

  function npcVisible(n) { return !n.showFlag || P.flags[n.showFlag]; }

  function spawnEnemy(type, x, y) {
    const def = S.npcs[type] || S.npcs.soldier;
    P.enemies.push({ type, x, y, hp: def.hp, maxHp: def.hp, dmg: def.atk || 6, color: def.color, dir: 2, anim: 0, atkCd: 0, burn: 0, burnT: 0 });
  }

  /* 击杀经验 / 掉落表 */
  const XP_TABLE = { cori: 23.2, leader: 120, archer: 80, official: 158, wolf: 150, owl: 300,
    evan: 170, giles: 210, mody: 150, oum: 160, mageR: 158, mageB: 158,
    esther: 420, logan: 130, rider: 45, sage: 900 };
  const DROP_TABLE = { cori: ["robe", "potion", "badge"], leader: ["potion"], archer: ["arrow"],
    wolf: ["core2"], owl: ["core2", "nivia"], evan: ["potion"], giles: ["potion"],
    mody: ["potion"], oum: ["potion", "silver"], mageR: ["potion"], mageB: ["potion", "silver"],
    esther: ["potion"], logan: ["potion", "silver"], rider: ["silver"], official: ["potion", "badge", "silver"] };

  function damageEnemy(e, dmg, burnT) {
    e.hp -= dmg;
    float("-" + dmg.toFixed(0), e.x, e.y - 38, "#ffe9a8");
    if (burnT) { e.burn = 5; e.burnT = burnT; }
    if (e.hp > 0) return;
    const idx = P.enemies.indexOf(e);
    if (idx >= 0) P.enemies.splice(idx, 1);
    // 自动掉落并自动拾取：击杀瞬间物品直接进背包
    const drops = DROP_TABLE[e.type] || ["potion", "silver"];
    drops.forEach(addItem);
    if (!P.quests.q1) P.quests.q1 = { id: "q1", done: false, objectives: {} };
    P.quests.q1.objectives.loot = true;
    updateHUD();
    float("掉落：" + drops.map(i => S.items[i].name).join("、"), e.x, e.y - 58, "#a9e6ff");
    notice("自动拾取：" + drops.map(i => S.items[i].name).join("、"));
    P.corpses.push({ x: e.x, y: e.y, color: e.color, type: e.type, looted: false, items: ["silver"] });
    const xp = XP_TABLE[e.type] || 11.6;
    gainXp(xp);
    float("经验+" + xp, e.x, e.y - 48, "#c9a227");
    /* ---- 剧情链触发 ---- */
    const alive = P.enemies.length;
    if (e.type === "wolf" && !P.flags.wolfDead) {
      P.flags.wolfDead = true; queueScript("merchantsCome");
    } else if (alive === 0 && P.flags.tideFight && !P.flags.tideDone) {
      P.flags.tideDone = true; queueScript("q8Done");
    } else if (alive === 0 && P.flags.trioFight && !P.flags.trioDone) {
      P.flags.trioDone = true; queueScript("moonLetter");
    } else if (e.type === "oum" && !P.flags.oumDone) {
      P.flags.oumDone = true; queueScript("q10Done");
    } else if (alive === 0 && P.flags.siege1Fight && !P.flags.siege1Done) {
      P.flags.siege1Done = true; queueScript("siegeWave2");
    } else if (alive === 0 && P.flags.siege2Fight && !P.flags.siege2Done) {
      P.flags.siege2Done = true; queueScript("moonWell");
    } else if (alive === 0 && P.flags.innFight && !P.flags.innDone) {
      P.flags.innDone = true; queueScript("estherCome");
    } else if (e.type === "esther" && !P.flags.estherDone) {
      P.flags.estherDone = true; queueScript("conspiracy");
    } else if (alive === 0 && P.flags.ridersFight && !P.flags.ridersDone) {
      P.flags.ridersDone = true; queueScript("q14Done");
    } else if (e.type === "sage" && !P.flags.sageDone) {
      P.flags.sageDone = true; queueScript("ending");
    } else if (alive === 0 && P.flags.hunterFight && !P.flags.hunterFightDone) {
      P.flags.hunterFightDone = true;
      queueScript("hunterKilled");
    } else if (alive === 0 && P.flags.fightStarted && !P.flags.afterFight) {
      P.flags.afterFight = true;
      runScript("afterFight");
    }
  }

  function hurtVillager(n, dmg) {
    n.hp -= dmg;
    float("-" + dmg.toFixed(0), n.x, n.y - 38, "#ffe9a8");
    P.fear = clamp(P.fear + 25, 0, 100);
    const lost = P.mp * .5; P.mp -= lost;
    notice("【警告】攻击非敌对目标：魔力 -" + lost.toFixed(0) + "，不可恢复。恐惧值 " + P.fear);
    n.fleeing = true;
    if (n.hp <= 0) {
      n.dead = true;
      P.fear = clamp(P.fear + 20, 0, 100);
      P.corpses.push({ x: n.x, y: n.y, color: n.color, type: "villager", looted: false, items: ["silver"] });
    } else if (P.fear >= 30 && !P.flags.scareScript) {
      P.flags.scareScript = true; runScript("scareVillager");
    }
    if (P.fear >= 60 && !P.wantedSpawned) {
      P.wantedSpawned = true; P.wanted = true;
      spawnEnemy("soldier", P.x + 120, P.y - 40);
      spawnEnemy("soldier", P.x - 120, P.y - 40);
      notice("法师协会的追兵来了！");
    }
  }

  function gainXp(v) {
    P.xp += v;
    const need = P.level * 200;
    if (P.xp >= need) {
      P.xp -= need; P.level++;
      P.maxHp += 20; P.maxMp += 2; P.hp = P.maxHp; P.mp = P.maxMp;
      notice("升级！Lv." + P.level + " 全属性提升");
    }
  }

  function updateEntities(dt) {
    for (let i = P.shots.length - 1; i >= 0; i--) {
      const s = P.shots[i];
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      let hit = false;
      for (const e of P.enemies) {
        if (dist(s, e) < 16) {
          damageEnemy(e, s.dmg, s.burnT);
          hit = true;
          /* 火流星溅射：命中后对周围敌人造成 60% 伤害 */
          if (s.meteor) {
            for (const e2 of P.enemies.slice()) {
              if (e2 !== e && dist(s, e2) < 46) damageEnemy(e2, s.dmg * .6, s.burnT * .5);
            }
          }
          break;
        }
      }
      if (!hit) for (const n of npcs) {
        if (!n.dead && npcVisible(n) && dist(s, n) < 16) { hurtVillager(n, s.dmg); hit = true; break; }
      }
      if (hit || s.life <= 0 || solidAt(s.x - 2, s.y - 2, 4, 4) || tileAt(s.x, s.y) === 8) {
        for (let k = 0; k < 8; k++) P.parts.push({ x: s.x, y: s.y, vx: (Math.random() - .5) * 90, vy: (Math.random() - .5) * 90, life: 22, s: 3, c: k % 2 ? "#ffb347" : "#ff7b3d" });
        P.shots.splice(i, 1);
      }
    }
    for (const e of P.enemies) {
      if (e.burn > 0) {
        e.burn -= dt; e.hp -= e.burnT * dt;
        if (Math.random() < .1) float("-" + e.burnT.toFixed(1), e.x, e.y - 40, "#ff9b4f");
        if (e.hp <= 0) { damageEnemy(e, 0, 0); continue; }
      }
      if (dialogueOpen || choiceOpen || scriptWaiting) continue;
      e.atkCd -= dt;
      const d = dist(e, P);
      e.dir = P.x > e.x ? 1 : 3;
      if (d > 26) {
        const nx = e.x + (P.x - e.x) / d * 46 * dt, ny = e.y + (P.y - e.y) / d * 46 * dt;
        if (!solidAt(nx - 7, e.y - 10, 14, 12)) e.x = nx;
        if (!solidAt(e.x - 7, ny - 10, 14, 12)) e.y = ny;
      } else if (e.atkCd <= 0) {
        e.atkCd = 1.8; P.hp = Math.max(0, P.hp - (e.dmg || 6));
        float("-" + (e.dmg || 6), P.x, P.y - 30, "#e24b4a");
      }
    }
    for (const n of npcs) {
      if (n.dead) continue;
      if (n.fleeing) {
        const d = dist(n, P) || 1;
        const nx = n.x + (n.x - P.x) / d * 70 * dt, ny = n.y + (n.y - P.y) / d * 70 * dt;
        if (!solidAt(nx - 7, n.y - 10, 14, 12)) n.x = nx;
        if (!solidAt(n.x - 7, ny - 10, 14, 12)) n.y = ny;
        n.dir = n.x > P.x ? 1 : 3;
      }
      n.anim = (gameTime * 3 | 0) % 2;
    }
    for (let i = P.parts.length - 1; i >= 0; i--) {
      const p = P.parts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.life--;
      if (p.life <= 0) P.parts.splice(i, 1);
    }
    for (let i = P.floats.length - 1; i >= 0; i--) {
      const f = P.floats[i]; f.y -= 22 * dt; f.life--;
      if (f.life <= 0) P.floats.splice(i, 1);
    }
    if (P.hp <= 0) {
      notice("你倒下了。按 R 读档回到上一次存档。");
      P.hp = P.maxHp; P.x = ARENA.x; P.y = ARENA.y + 92;
    }
  }

  function float(txt, x, y, c) { P.floats.push({ txt, x, y, c, life: 55 }); }

  /* ---------------- 交互 ---------------- */
  function nearest(list, range) {
    let best = null, bd = range;
    for (const o of list) {
      if (o.dead || o.looted || o.taken) continue;
      const d = dist(P, o); if (d < bd) { bd = d; best = o; }
    }
    return best;
  }

  function interact() {
    // 篝火旁使用传送符石（第10章）
    if (P.quests.q5 && P.quests.q5.done && !P.flags.teleported &&
        Math.hypot(P.x - CAMP.x, P.y - (CAMP.y - 30)) < 80) {
      runScript("teleport");
      setTimeout(doTeleport, 1500);
      return;
    }
    // 领地石台（第11章建立 / 第61章升级）
    if (P.flags.swampOut && Math.hypot(P.x - DOMAIN.x, P.y - DOMAIN.y) < 80) {
      if (!P.flags.domainBuilt) {
        P.flags.domainBuilt = true;
        runScript("buildDomain");
      } else if (P.flags.domainBuilt && P.quests.q11 && P.quests.q11.done && !P.flags.domainLv2) {
        const core = P.inv.find(i => i.id === "core2");
        if (!core || core.count < 3) { notice("升级领地需要魔核×3（当前 " + (core ? core.count : 0) + "/3）。去北边森林净化浊化生物。"); return; }
        core.count -= 3;
        if (core.count <= 0) P.inv.splice(P.inv.indexOf(core), 1);
        runScript("q12Upgrade");
      } else {
        notice("领地 Lv." + (P.flags.domainLv2 ? 2 : 1) + " · " + (P.flags.domainLv2 ? "月井储能 12000 · 居民 2/100" : "护盾 100100 · 繁荣 50"));
      }
      return;
    }
    // 星辰之塔塔门（终章）
    if (Math.hypot(P.x - TOWER.x, P.y - TOWER.y) < 80) {
      if (P.quests.q14 && P.quests.q14.done && !P.flags.sageFight) runScript("finalTower");
      else if (!P.flags.sageFight) notice("塔门紧闭。锁链上刻着：金穗月 30 日开启。");
      else notice("塔顶的方向传来法阵的嗡鸣。");
      return;
    }
    const h = nearest(P.herbs.filter(x => !P.interactedHerbs[x.id]), 44);
    if (h) {
      P.interactedHerbs[h.id] = true;
      const kind = h.kind || "grass";
      const known = !!P.plantKinds[kind];
      addItem(kind);
      P.plantKinds[kind] = true;
      if (P.quests.q3) P.quests.q3.objectives.collect = Object.keys(P.plantKinds).length;
      const first = !P.quests.q2 || !P.quests.q2.objectives.herb;
      runScript(first ? "herbPick" : "herbPickMore");
      if (known && P.quests.q3 && !P.quests.q3.done) {
        setTimeout(() => notice("这种植物图鉴里已经有了，去拔长得不一样的（" +
          Object.keys(P.plantKinds).length + "/3）"), 900);
      }
      return;
    }
    const n = npcs.filter(x => !x.dead && npcVisible(x)).sort((a, b) => dist(P, a) - dist(P, b))[0];
    if (n && dist(P, n) < 52) {
      if (n.id === "benita") {
        if (P.quests.q9 && !P.quests.q9.done) runScript("benitaHeal");
        else say("贝尼塔", "药草铺随时欢迎您……镇长府的公文也都盖好了章。希尔娜要是能看到今天就好了。");
      } else if (n.id === "hammer" || n.id === "copper") {
        say(n.name, n.id === "hammer" ? "魔核收购价又涨了！尼维亚之石您随便净化，我们包圆！" : "算盘从不骗人。骗人的从来只有我哥。");
      } else if (n.id === "sylvia") {
        say("西尔维亚", "元素之心在月井里睡得很好。等它们全部醒来——就是攻打法师协会的日子。");
      } else if (n.id === "dariian") {
        say("达里安", "会议邀请函我帮你仿了一份真的。放心，骗术 Lv.12 的出品，从不脸红。");
      } else if (n.name === "老约翰") {
        if (!P.flags.villageEntered) {
          P.flags.villageEntered = true;
          markObj("q2", "enter", true);
          runScript("villageEnter");
        } else say("老约翰", "魔女大人……小的、小的什么都不知道……");
      } else say(n.name, n.type === "villager" ? "（惊恐地看着你）" : "……");
      return;
    }
    notice("附近没有可交互的东西");
  }

  /* 传送符石：跌进黑泥沼泽 */
  function doTeleport() {
    P.x = SWAMP.x; P.y = SWAMP.y;
    P.flags.teleported = true;
    for (let i = 0; i < 26; i++) {
      P.parts.push({ x: P.x + (Math.random() - .5) * 50, y: P.y + (Math.random() - .5) * 40,
        vx: (Math.random() - .5) * 90, vy: (Math.random() - .5) * 90, life: 34, s: 3,
        c: i % 2 ? "#7bd6a8" : "#4f9a78" });
    }
    float("传送成功：黑泥沼泽", P.x, P.y - 46, "#a9e6ff");
    notice("黑泥沼泽：每秒流失生命，往北上岸！");
  }

  function loot() {
    const c = nearest(P.corpses, 46);
    if (!c) { notice("附近没有可翻找的尸体"); return; }
    c.looted = true;
    c.items.forEach(addItem);
    notice("翻找完毕：" + c.items.map(i => S.items[i].name).join("、"));
    if (!P.quests.q1 || !P.quests.q1.done) {
      markObj("q1", "loot", true);
      if (!P.quests.q1) { P.quests.q1 = { id: "q1", done: false, objectives: { loot: true } }; }
      else P.quests.q1.objectives.loot = true;
    }
  }

  function addItem(id) {
    const ex = P.inv.find(i => i.id === id);
    if (ex) ex.count++;
    else P.inv.push({ id, count: 1, known: id === "silver" || id === "core" || id === "seed" });
  }

  function identify() {
    if (!P.skills.includes("鉴定术")) { notice("尚未学会鉴定术（完成任务后获得）"); return; }
    if (P.mp < 10) { notice("魔力不足（鉴定术消耗 10 点）"); return; }
    const un = P.inv.find(i => !i.known);
    if (!un) { notice("背包里没有未鉴定的物品"); return; }
    P.mp -= 10; un.known = true;
    if (un.id === "badge") P.fear = clamp(P.fear + 5, 0, 100);
    if (!P.quests.q1) P.quests.q1 = { id: "q1", done: false, objectives: {} };
    P.quests.q1.objectives.identify = true;
    if (P.quests.q1.objectives.loot && P.quests.q1.objectives.identify) {
      P.quests.q1.done = true;
      gainXp(12);
      notice("任务完成：战利品。经验+12");
    }
    notice("【" + S.items[un.id].name + "】" + S.items[un.id].desc);
    renderInv(); updateHUD();
  }

  /* ---------------- 脚本播放器 ---------------- */
  function runScript(key) {
    if (!S.scripts[key]) return;
    // 正在播别的剧情（比如夜里的银月彩蛋）？排队，绝不半路顶掉主线
    if (dialogueOpen || scriptWaiting || scriptQueue.length || choiceOpen) {
      pendingScripts.push(key); return;
    }
    scriptQueue = S.scripts[key].slice();
    scriptWaiting = false;
    stepScript();
  }

  /* 排队播下一段，等当前对话结束 */
  function queueScript(key) { pendingScripts.push(key); }

  function stepScript() {
    if (scriptWaiting || !scriptQueue.length) { if (!scriptQueue.length) { dialogueOpen = false; hideDialogue(); } return; }
    const c = scriptQueue.shift();
    let wait = false;
    switch (c.t) {
      case "say": say(c.who, c.text); wait = true; break;
      case "narr": say("旁白", c.text); wait = true; break;
      case "choice": showChoices(c.options); wait = true; break;
      case "obj": markObj(c.quest, c.id, c.done !== false); break;
      case "goto":
        if (S.scripts[c.key]) { scriptQueue = S.scripts[c.key].slice(); }
        break;
      case "spawn": {
        const dx = (c.x - 400), dy = (c.y - 200);
        spawnEnemy(c.type, ARENA.x + dx, ARENA.y + dy);
        break;
      }
      case "spawnAt":
        spawnEnemy(c.type, c.tx * T + 16, c.ty * T + 20);
        break;
      case "stat":
        if (c.atk) P.atk += c.atk;
        if (c.maxMp) { P.maxMp += c.maxMp; P.mp = P.maxMp; }
        if (c.maxHp) { P.maxHp += c.maxHp; P.hp = P.maxHp; }
        updateHUD();
        break;
      case "flag": P.flags[c.key] = c.value; break;
      case "reward":
        if (c.xp) gainXp(c.xp);
        if (c.items) c.items.forEach(addItem);
        if (c.silver) addItem("silver");
        if (c.skills) c.skills.forEach(sk => { if (!P.skills.includes(sk)) P.skills.push(sk); });
        break;
      case "end": if (P.quests[c.quest]) P.quests[c.quest].done = true; updateHUD(); break;
      case "fade":
        scriptWaiting = true;
        $("fade").style.opacity = c.out ? "1" : "0";
        fadeTimer = setTimeout(() => { scriptWaiting = false; stepScript(); }, 650);
        return;
      case "emote": notice(c.npc + "：" + c.text); break;
    }
    if (wait) { scriptWaiting = true; return; }
    stepScript();
  }

  function advanceScript() {
    hideDialogue(); dialogueOpen = false; scriptWaiting = false;
    stepScript();
  }

  function say(who, text) {
    dialogueOpen = true;
    $("dwho").textContent = who || "";
    $("dtxt").textContent = text || "";
    $("dialogue").style.display = "block";
  }
  function hideDialogue() { $("dialogue").style.display = "none"; }
  function showChoices(options) {
    choiceOpen = true;
    const box = $("choices"); box.innerHTML = "";
    options.forEach(o => {
      const b = document.createElement("div");
      b.className = "choice"; b.textContent = o.label;
      b.onclick = () => {
        box.innerHTML = ""; box.style.display = "none";
        choiceOpen = false; scriptWaiting = false; scriptQueue = [];
        hideDialogue(); dialogueOpen = false;
        if (o.goto) runScript(o.goto); else stepScript();
      };
      box.appendChild(b);
    });
    box.style.display = "flex";
  }

  function markObj(qid, oid, val) {
    if (!P.quests[qid]) P.quests[qid] = { id: qid, done: false, objectives: {} };
    P.quests[qid].objectives[oid] = val === true ? true : val;
    updateHUD();
  }

  /* 章节推进：图鉴任务靠“采集 3 种植物”自动完成 */
  function checkProgress() {
    if (dialogueOpen || scriptWaiting || choiceOpen || scriptQueue.length || pendingScripts.length) return;
    if (P.quests.q2 && !P.quests.q2.done) {
      const o = P.quests.q2.objectives;
      if (o.enter && o.herb) {
        P.quests.q2.done = true;
        updateHUD();
        queueScript("q3Start");
        return;
      }
    }
    if (P.quests.q3 && !P.quests.q3.done) {
      const n = Object.keys(P.plantKinds || {}).length;
      if (n >= 3) {
        P.quests.q3.done = true;
        P.flags.q3Done = true;
        updateHUD();
        queueScript("q3Done");
      }
    }
  }

  /* ---------------- HUD / 存档 ---------------- */
  // 当前进行中的任务：进度最靠后的已完成任务之后的第一条未完成任务
  function currentQuest() {
    let lastDone = -1;
    S.quests.forEach((x, i) => { if (P.quests[x.id] && P.quests[x.id].done) lastDone = i; });
    return S.quests.find((x, i) => i > lastDone && !(P.quests[x.id] && P.quests[x.id].done)) || null;
  }

  function updateHUD() {
    $("pname").textContent = P.name + " · Lv." + P.level;
    $("hpbar").style.width = (P.hp / P.maxHp * 100) + "%";
    $("hptext").textContent = Math.ceil(P.hp) + "/" + P.maxHp;
    $("mpbar").style.width = (P.mp / P.maxMp * 100) + "%";
    $("mptext").textContent = Math.floor(P.mp) + "/" + P.maxMp;
    $("xpbar").style.width = (P.xp / (P.level * 200) * 100) + "%";
    $("xptext").textContent = Math.floor(P.xp) + "/" + (P.level * 200);
    $("fearline").textContent = "恐惧值 " + P.fear + " · " + (P.wanted ? "通缉中" : "平民 " + npcs.filter(n => !n.dead && n.type === "villager").length + " 在世");
    const dl = $("domainline");
    if (dl) {
      if (P.flags.domainLv2) { dl.hidden = false; dl.textContent = "领地 Lv.2 · 护盾 1000/1000 · 月井 ✓ · 居民 2/100"; }
      else if (P.flags.domainBuilt) { dl.hidden = false; dl.textContent = "领地 Lv.1 · 护盾 100100 · 繁荣 50"; }
      else dl.hidden = true;
    }
    // 任务栏显示「进度最靠后之后的第一条未完成任务」，避免卡在已跳过的旧任务上
    const q = currentQuest();
    if (q) {
      const st = P.quests[q.id] ? P.quests[q.id].objectives : {};
      $("qtitle").textContent = "第" + q.chapter + "章 · " + q.title;
      $("qbody").innerHTML = q.objectives.map(o => {
        let done, label = o.text;
        if (o.need) {
          const n = Math.min(o.need, st[o.id] || 0);
          done = n >= o.need; label += "（" + n + "/" + o.need + "）";
        } else done = !!st[o.id];
        return '<div class="obj ' + (done ? 'done' : '') + '">' + (done ? '✓ ' : '□ ') + label + '</div>';
      }).join("");
    } else { $("qtitle").textContent = "当前无任务"; $("qbody").textContent = "自由探索中。试试拔草、打怪、翻尸。"; }
    const h = Math.floor(P.mins / 60), m = Math.floor(P.mins % 60);
    const moon = P.day % 3 === 0 ? "双月同辉" : (P.day % 3 === 1 ? "大辉月" : "小银月");
    $("moontext").textContent = moon;
    $("timetext").textContent = "第" + P.day + "日 " + (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
  }

  function notice(txt) {
    const n = $("notice"); n.textContent = txt; n.style.opacity = "1";
    clearTimeout(n._t); n._t = setTimeout(() => { n.style.opacity = "0"; }, 2400);
  }

  let lastEdgeWarn = 0;
  function warnEdge(txt) {
    if (gameTime - lastEdgeWarn < 3) return;
    lastEdgeWarn = gameTime;
    notice(txt);
  }

  function toggleInv() {
    const el = $("inventory");
    if (el.style.display === "flex") { el.style.display = "none"; return; }
    el.style.display = "flex";
    renderInv();
  }
  function closeInv() { $("inventory").style.display = "none"; }

  /* ---- 传送地图 ---- */
  function toggleTeleport() {
    const el = $("teleport");
    if (el.style.display === "flex") { el.style.display = "none"; return; }
    if (!P.started || dialogueOpen || choiceOpen || $("inventory").style.display === "flex") return;
    el.style.display = "flex";
    renderTeleport();
  }
  function closeTeleport() { $("teleport").style.display = "none"; }
  function renderTeleport() {
    const g = $("tpgrid"); g.innerHTML = "";
    ANCHORS.forEach(a => {
      const on = !!P.anchors[a.id];
      const el = document.createElement("div");
      el.className = "tpspot " + (on ? "unlocked" : "locked");
      if (on && Math.hypot(P.x - a.x, P.y - a.y) < 44) el.className += " current";
      el.innerHTML = '<span class="tpico">' + (on ? "✦" : "◇") + '</span>' + a.name +
        (on ? '' : '<div style="font-size:10px;margin-top:3px;opacity:.7">尚未点亮 · 走到该地自动解锁</div>');
      if (on) {
        const go = e => { e.preventDefault(); teleportTo(a); };
        el.addEventListener("click", go);
        el.addEventListener("touchstart", go, { passive: false });
      }
      g.appendChild(el);
    });
  }
  function teleportTo(a) {
    if (!P.anchors[a.id]) return;
    closeTeleport();
    P.x = a.x; P.y = a.y;
    // 传送落点若在实体内，向上找一小段空位
    for (let i = 0; i < 4 && solidAt(P.x - 7, P.y - 10, 14, 12); i++) P.y -= T / 2;
    for (let i = 0; i < 30; i++) {
      P.parts.push({ x: P.x + (Math.random() - .5) * 50, y: P.y + (Math.random() - .5) * 40,
        vx: (Math.random() - .5) * 80, vy: (Math.random() - .5) * 80, life: 30, s: 3,
        c: i % 2 ? "#a9e6ff" : "#7fb0d8" });
    }
    notice("传送至：" + a.name);
    save();
  }

  function renderInv() {
    const g = $("invgrid"); g.innerHTML = "";
    if (!P.inv.length) { g.innerHTML = '<div style="grid-column:1/-1;color:#8f83a8;font-size:13px">背包是空的。去翻找尸体或拔草吧。</div>'; return; }
    P.inv.forEach(it => {
      const d = S.items[it.id] || { name: it.id, icon: "?", desc: "" };
      const el = document.createElement("div");
      el.className = "item" + (it.known ? "" : " unknown");
      el.innerHTML = '<span class="ic">' + (it.known ? d.icon : "?") + '</span>' +
        (it.known ? d.name : "未鉴定") + (it.count > 1 ? ' ×' + it.count : '');
      el.title = it.known ? d.desc : "按 Q 使用鉴定术（消耗 10 魔力）";
      g.appendChild(el);
    });
  }

  function save() {
    try {
      const d = {
        name: P.name, x: P.x, y: P.y, level: P.level, xp: P.xp, hp: P.hp, mp: P.mp,
        fear: P.fear, wanted: P.wanted, wantedSpawned: P.wantedSpawned, day: P.day, mins: P.mins,
        inv: P.inv, identified: P.identified, skills: P.skills, flags: P.flags, quests: P.quests,
        corpses: P.corpses, herbs: P.interactedHerbs, moonDone: P.moonDone,
        plantKinds: P.plantKinds, anchors: P.anchors
      };
      localStorage.setItem("eldoria_save", JSON.stringify(d));
      notice("已存档（按 R 读档可回到这里）");
    } catch (e) { notice("存档失败：" + e.message); }
  }
  function load() {
    try {
      const raw = localStorage.getItem("eldoria_save");
      if (!raw) { notice("还没有存档"); return; }
      const d = JSON.parse(raw);
      Object.assign(P, { name: d.name, x: d.x, y: d.y, level: d.level, xp: d.xp, hp: d.hp, mp: d.mp,
        fear: d.fear, wanted: d.wanted, wantedSpawned: d.wantedSpawned, day: d.day, mins: d.mins,
        inv: d.inv, identified: d.identified || {}, skills: d.skills, flags: d.flags, quests: d.quests,
        corpses: d.corpses || [], interactedHerbs: d.herbs || {}, moonDone: d.moonDone,
        plantKinds: d.plantKinds || {}, anchors: d.anchors || {} });
      P.enemies = []; P.shots = []; P.parts = []; P.floats = [];
      if (P.flags.hunterFight && !P.flags.hunterFightDone) {
        spawnEnemy("leader", 50 * T + 16, 22 * T + 20);
        spawnEnemy("archer", 53 * T + 16, 26 * T + 20);
      } else if (P.flags.fightStarted && !P.flags.afterFight) {
        spawnEnemy("cori", ARENA.x, ARENA.y + 6);
      }
      /* 后续篇章：读档时恢复未打完的战斗波次，避免任务卡死 */
      const at = (type, tx, ty) => spawnEnemy(type, tx * T + 16, ty * T + 20);
      if (P.flags.sageFight && !P.flags.sageDone) {
        at("sage", 75, 5); at("mageB", 73, 6); at("mageB", 77, 6);
      } else if (P.flags.ridersFight && !P.flags.ridersDone) {
        at("logan", 44, 32); at("rider", 42, 33); at("rider", 46, 33); at("rider", 44, 35);
      } else if (P.flags.estherFight && !P.flags.estherDone) {
        at("esther", 65, 47);
      } else if (P.flags.innFight && !P.flags.innDone) {
        at("mageR", 62, 45); at("mageR", 64, 46); at("mageR", 66, 45);
        at("mageB", 63, 47); at("mageB", 65, 47); at("mageB", 67, 47);
        at("mageB", 64, 49); at("mageB", 66, 49);
      } else if (P.flags.siege2Fight && !P.flags.siege2Done) {
        at("mageB", 12, 41); at("mageB", 20, 42); at("mageR", 15, 45); at("mageR", 17, 45);
      } else if (P.flags.siege1Fight && !P.flags.siege1Done) {
        at("mageR", 14, 42); at("mageR", 18, 43); at("mageR", 16, 44);
      } else if (P.flags.oumFight && !P.flags.oumDone) {
        at("oum", 66, 30);
      } else if (P.flags.trioFight && !P.flags.trioDone) {
        at("evan", 62, 23); at("giles", 66, 26); at("mody", 69, 23);
      } else if (P.flags.tideFight && !P.flags.tideDone) {
        at("owl", 40, 7); at("wolf", 44, 10); at("wolf", 33, 9);
      } else if (P.flags.wolfFight && !P.flags.wolfDead) {
        at("wolf", 36, 10);
      }
      P.hp = P.maxHp;
      notice("已读档");
      updateHUD();
    } catch (e) { notice("读档失败：" + e.message); }
  }

  /* ---------------- 主循环 ---------------- */
  function loop(ts) {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    gameTime += dt;
    if (P.started && !paused) {
      move(dt);
      updateEntities(dt);
      P.mins += dt * 1.2;
      if (!dialogueOpen) {
        P.mp = Math.min(P.maxMp, P.mp + dt * 12); // 加快回蓝：火球放完不到1秒即可再放
        if (P.hp < P.maxHp && !P.wanted) P.hp = Math.min(P.maxHp, P.hp + dt * .8);
      }
      if (P.healCd > 0) P.healCd -= dt;
      if (P.mins >= 1440) { P.mins -= 1440; P.day++; }
      if (!P.moonDone && (P.mins > 20 * 60 || P.mins < 6 * 60)) {
        P.moonDone = true; runScript("silverMoon");
      }
      // 排队中的剧情：等当前对话播完再接着播
      if (pendingScripts.length && !dialogueOpen && !scriptWaiting && !choiceOpen && !scriptQueue.length) {
        runScript(pendingScripts.shift());
      }
      // 走进村庄：触发第4章 NPC 视角过场
      if (!P.flags.villageEntered && P.y > 27 * T) {
        P.flags.villageEntered = true;
        markObj("q2", "enter", true);
        runScript("villageEnter");
      }
      // 走进猎巫人营地（需先完成图鉴）
      if (P.flags.q3Done && !P.flags.hunterMet && !dialogueOpen &&
          Math.hypot(P.x - CAMP.x, P.y - CAMP.y) < 96) {
        P.flags.hunterMet = true;
        runScript("hunterCamp");
      }
      // 走出黑泥沼泽
      if (P.flags.teleported && !P.flags.swampOut && !dialogueOpen && P.y < 38 * T) {
        P.flags.swampOut = true; P.flags.swampUnlocked = true;
        runScript("swampOut");
      }
      /* ===== 第12章起：剧情触发链 ===== */
      // q8 开始（领地建成后）
      if (P.quests.q7 && P.quests.q7.done && !P.flags.q8Started) {
        P.flags.q8Started = true; queueScript("q8Start");
      }
      // 北部森林：浊化狼（只触发一次）
      if (P.flags.q8Started && !P.flags.wolfIntroDone && !dialogueOpen && !scriptQueue.length &&
          P.y < 14 * T && P.x > 28 * T && P.x < 47 * T) {
        P.flags.wolfIntroDone = true;
        runScript("wolfIntro");
      }
      // 青河镇：贝尼塔
      if (P.quests.q8 && P.quests.q8.done && !P.flags.benitaMet &&
          P.x > 59 * T && P.y > 19 * T && P.y < 32 * T) {
        P.flags.benitaMet = true;
        runScript("benitaIntro");
      }
      // 歪脖子橡树：西尔维亚
      if (P.quests.q10 && P.quests.q10.done && !P.flags.sylviaMet && !dialogueOpen &&
          dist(P, OAK) < 90) {
        P.flags.sylviaMet = true; P.flags.sylviaHere = true;
        runScript("sylviaMeet");
      }
      // 契索城：达里安
      if (P.quests.q12 && P.quests.q12.done && !P.flags.dariianMet &&
          P.x > 58 * T && P.y > 41 * T) {
        P.flags.dariianMet = true; P.flags.dariianHere = true;
        runScript("dariianIntro");
      }
      // 村口：佩瓦镇骑兵
      if (P.quests.q13 && P.quests.q13.done && !P.flags.loganMet &&
          Math.hypot(P.x - 45 * T, P.y - 31 * T) < 100) {
        P.flags.loganMet = true;
        runScript("ridersCome");
      }
      // 路过传送锚点：第一次靠近自动点亮
      for (const a of ANCHORS) {
        if (P.anchors[a.id]) continue;
        if (Math.hypot(P.x - a.x, P.y - a.y) < 44) {
          P.anchors[a.id] = true;
          notice("✦ 传送锚点已点亮：" + a.name + "（按 M 打开传送地图）");
        }
      }
      checkProgress();
      updateHUD();
    }
    draw();
    drawMinimap();
    requestAnimationFrame(loop);
  }

  function start() {
    P.name = ($("nameInput").value || "巫尧").trim();
    P.started = true;
    $("overlay").style.display = "none";
    genMap();
    for (const q of S.quests) P.quests[q.id] = { id: q.id, done: false, objectives: {} };
    updateHUD();
    runScript("intro");
    save();
  }

  $("startBtn").onclick = start;
  $("nameInput").addEventListener("keydown", e => { if (e.key === "Enter") start(); });

  /* ---------------- PWA：安装到桌面 ---------------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = $("tbInstall");
    if (btn) btn.style.display = "flex";
  });
  const installBtn = $("tbInstall");
  if (installBtn) {
    const doInstall = e => {
      e.preventDefault();
      if (!deferredPrompt) { notice("请用浏览器菜单中的「添加到主屏幕」安装"); return; }
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(() => { deferredPrompt = null; installBtn.style.display = "none"; });
    };
    installBtn.addEventListener("click", doInstall);
    installBtn.addEventListener("touchstart", e => { e.preventDefault(); doInstall(e); }, { passive: false });
  }

  /* 调试钩子：控制台里 __DBG.P / __DBG.runScript("q3Start") 方便本地排错 */
  window.__DBG = { P, runScript, queueScript, markObj, doTeleport, spawnEnemy, damageEnemy, solidAt, genMap, S };

  genMap();
  requestAnimationFrame(loop);
})();

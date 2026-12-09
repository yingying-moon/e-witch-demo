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

  function drawTile(tx, ty, t, sx, sy) {
    const v = rnd(tx, ty), v2 = rnd(ty + 7, tx + 3), v3 = rnd(tx + 11, ty + 5);
    if (t === 0 || t === 3) {
      // 草地 / 森林空地：底色 + 明暗草皮块 + 草叶簇 + 零星小花
      const base = t === 3 ? "#3f7d59" : "#628f57";
      const shade = t === 3 ? "#356b4b" : "#577f4e";
      const light = t === 3 ? "#4b9068" : "#6d9c60";
      box(sx, sy, T, T, base);
      box(sx, sy, T, 2, shade);
      box(sx, sy + T - 2, T, 2, shade);
      if (v > .35) box(sx + 2, sy + 4, 12, 9, v > .7 ? light : shade);
      if (v2 > .5) box(sx + 16, sy + 17, 13, 11, v2 > .8 ? light : shade);
      // 草叶（三两根小竖线）
      const gx = sx + 4 + ((v * 20) | 0), gy = sy + 6 + ((v2 * 18) | 0);
      box(gx, gy, 1, 4, "#7fb06a"); box(gx + 2, gy + 1, 1, 3, "#53834a"); box(gx + 4, gy, 1, 3, "#7fb06a");
      if (v3 > .82) { box(gx + 9, gy + 2, 2, 2, v3 > .92 ? "#f2d36a" : "#e8a8d8"); }
    } else if (t === 1) {
      // 泥路：底色 + 细碎砂石 + 浅色车辙
      box(sx, sy, T, T, "#a8916b");
      box(sx, sy, T, 2, "#9c8560");
      box(sx + 2 + ((v * 8) | 0), sy + 5, 4, 2, "#bea983");
      box(sx + 14 + ((v2 * 10) | 0), sy + 19, 5, 2, "#96805e");
      box(sx + (v3 * 26 | 0), sy + (v * 24 | 0), 2, 2, "#7d6a4e");
      if (v > .7) box(sx + 10, sy + 12, 2, 2, "#d0bd97");
    } else if (t === 2) {
      // 水：底色 + 流动波纹 + 高光
      box(sx, sy, T, T, "#3f6f9e");
      const ph = (gameTime * 14 | 0) % 20;
      box(sx + 3 + ph, sy + 9, 9, 1, "#6a9cc8");
      box(sx + 14 - ph * .5, sy + 20, 8, 1, "#5b8fbd");
      if (v > .8) box(sx + 6, sy + 25, 3, 1, "#a9d2ef");
    } else if (t === 8) {
      // 黑泥沼泽：暗紫泥 + 气泡 + 黏液拉丝
      box(sx, sy, T, T, "#4c3f52");
      box(sx + 4, sy + 6, 12, 4, "#5a4a60");
      box(sx + 18, sy + 20, 9, 3, "#3d3244");
      const bub = (gameTime * 6 + v * 10 | 0) % 5;
      box(sx + 8 + ((v2 * 12) | 0), sy + 14 - bub, 3, 3, "#6b5a72");
      if (v3 > .75) box(sx + 22, sy + 8, 2, 6, "#7a5f8c");
    } else {
      box(sx, sy, T, T, "#6b5c48");
    }
  }

  function drawTree(x, y) {
    box(x + 13, y + 22, 6, 10, "#5a3f2a");
    box(x + 4, y + 4, 24, 18, "#2f6b4a");
    box(x + 8, y, 16, 20, "#3d8a5c");
    box(x + 12, y + 2, 8, 8, "#4fa36d");
    box(x + 6, y + 18, 5, 4, "#2a5c40");
  }
  function drawHouse(s) {
    const x = s.x, y = s.y, w = s.w, h = s.h;
    box(x, y + 12, w, h - 12, "#c9b99a");
    box(x - 4, y, w + 8, 16, "#8b4545");
    box(x - 6, y + 14, w + 12, 4, "#6e3636");
    box(x + w / 2 - 7, y + h - 18, 14, 18, "#4a3222");
    box(x + w / 2 + 3, y + h - 10, 2, 2, "#e8c56a");
    box(x + 6, y + 22, 9, 9, "#ffe9a8");
    box(x + 10, y + 22, 1, 9, "#7a5c3a");
    box(x + 6, y + 26, 9, 1, "#7a5c3a");
  }
  function drawFence(s) { box(s.x + 4, s.y + 6, 4, 22, "#8a7250"); box(s.x, s.y + 10, 32, 4, "#9d835b"); }
  function drawRock(s) { box(s.x + 6, s.y + 18, 20, 10, "#6f6a72"); box(s.x + 10, s.y + 12, 12, 8, "#8a848e"); }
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
    box(x + 18, y + 34, 12, 26, "#5a3f2a");
    box(x + 6, y + 12, 36, 28, "#2f6b4a");
    box(x + 14, y + 4, 26, 32, "#3d8a5c");
    box(x + 2, y + 20, 16, 16, "#2a5c40");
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
    box(x + 4, y + 26, 58, 26, "#b9a888");
    box(x, y + 10, 66, 18, "#7d4444");
    box(x - 3, y + 24, 72, 5, "#5e3131");
    box(x + 26, y + 34, 14, 18, "#4a3222");
    box(x + 48, y + 16, 11, 11, "#ffe9a8");
    box(x + 53, y + 16, 1, 11, "#7a5c3a");
    ctx.globalAlpha = .5 + .3 * Math.sin(gameTime * 2);
    box(x + 2, y + 6, 4, 4, "#ffe9a8");
    box(x + 60, y + 6, 4, 4, "#ffe9a8");
    ctx.globalAlpha = 1;
  }
  function drawTowerSolid(s) {
    const x = s.x, y = s.y, w = s.w, h = s.h;
    box(x, y, w, h, "#3d3450");
    box(x + 6, y + 8, w - 12, h - 16, "#2e2740");
    box(x + w / 2 - 8, y + h - 26, 16, 26, "#191423");
    ctx.globalAlpha = .5 + .4 * Math.sin(gameTime * 2.4);
    box(x + w / 2 - 5, y + h - 22, 10, 12, "#a9e6ff");
    ctx.globalAlpha = 1;
    box(x - 8, y + h - 6, w + 16, 6, "#241d30");
    box(x + w / 2 - 2, y - 8, 4, 10, "#6d5f8c");
    ctx.globalAlpha = .7;
    box(x + w / 2 - 3, y - 16, 6, 8, "#ffe9a8");
    ctx.globalAlpha = 1;
  }
  function drawTavernSolid(s) {
    const x = s.x, y = s.y, w = s.w, h = s.h;
    box(x, y + 12, w, h - 12, "#a8906c");
    box(x - 4, y, w + 8, 16, "#6e4a30");
    box(x + w / 2 - 8, y + h - 20, 16, 20, "#3a2a1a");
    box(x + 10, y + 20, 14, 10, "#ffe9a8");
    box(x + w - 24, y + 20, 14, 10, "#ffe9a8");
    box(x + w / 2 - 12, y - 6, 24, 8, "#e2602a");
    box(x + w / 2 - 10, y - 4, 20, 4, "#ffe9a8");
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

    for (const s of solids) {
      if (s.x + s.w < camX - 32 || s.x > camX + W + 32 || s.y + s.h < camY - 32 || s.y > camY + H + 32) continue;
      if (s.type === "tree") drawTree(s.x, s.y);
      else if (s.type === "house") drawHouse(s);
      else if (s.type === "fence") drawFence(s);
      else if (s.type === "rock") drawRock(s);
      else if (s.type === "stake") drawStake(s);
      else if (s.type === "tower") drawTowerSolid(s);
      else if (s.type === "tavern") drawTavernSolid(s);
    }
    for (const d of decor) {
      if (d.type === "fire") drawFire(d.x, d.y);
      if (d.type === "oak") drawOak(d.x, d.y);
      if (d.type === "campfire") drawCampfire(d.x, d.y);
      if (d.type === "tent") drawTent(d.x, d.y);
      if (d.type === "domainStone" && !P.flags.domainBuilt) drawDomainStone(d.x, d.y);
    }
    if (P.flags.domainBuilt) {
      drawDomain(DOMAIN.x - 33, DOMAIN.y - 62);
      if (P.flags.domainLv2) {
        drawMoonWell(DOMAIN.x + 46, DOMAIN.y - 40);
        drawDomain(DOMAIN.x - 110, DOMAIN.y - 46);
      }
    }
    for (const h of P.herbs) if (!P.interactedHerbs[h.id]) drawHerb(h);
    for (const c of P.corpses) drawCorpse(c);

    for (const n of npcs) {
      if (n.dead || !npcVisible(n)) continue;
      drawSprite(n.sprite || "villager_m", n.x, n.y, n.dir, n.scale || 0.5, n.role === "hostile");
      drawBar(n.x - 11, n.y - 40, 22, 3, n.hp / n.maxHp, "#d9536a");
      ctx.font = "9px sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = n.role === "hostile" ? "#f0a0a0" : "#e0d6f0";
      ctx.fillText(n.name, n.x, n.y - 44);
      if (n.role === "hostile") { ctx.fillStyle = "#888"; ctx.fillText("[灰ID]", n.x, n.y - 53); }
    }
    for (const e of P.enemies) {
      if (e.type === "wolf") { drawWolf(e); drawBar(e.x - 16, e.y - 34, 32, 4, e.hp / e.maxHp, "#d9536a"); }
      else if (e.type === "owl") { drawOwl(e); drawBar(e.x - 16, e.y - 38, 32, 4, e.hp / e.maxHp, "#d9536a"); }
      else {
        const sp = (e.type === "cori" || e.type === "leader" || ["evan","giles","mody","mageR","mageB","esther","sage"].includes(e.type)) ? "mage" : "villager_m";
        const sc = (e.type === "esther" || e.type === "sage") ? .58 : .5;
        drawSprite(sp, e.x, e.y, e.dir, sc, true);
        drawBar(e.x - 11, e.y - 40, 22, 3, e.hp / e.maxHp, "#d9536a");
      }
      ctx.font = "9px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#f0a0a0";
      ctx.fillText(S.npcs[e.type] ? S.npcs[e.type].name : "士兵", e.x, e.y - 44);
    }

    drawSprite("heroine", P.x, P.y, P.dir, 0.52, false);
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
  const MM_COLORS = { 0: "#628f57", 1: "#a8916b", 2: "#4a7ba8", 3: "#3f7d59", 8: "#4c3f52" };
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
        mbctx.fillStyle = MM_COLORS[tiles[y] ? tiles[y][x] : 0] || "#628f57";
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

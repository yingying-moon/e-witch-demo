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
    herbs: [], interactedHerbs: {}, moonDone: false
  };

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
      solids.push({ x: x * T, y: y * T, w: T, h: T, type: "tree" });
    }
    // 石头
    for (let i = 0; i < 60; i++) {
      const x = ((rnd(i, 91) * MW) | 0), y = ((rnd(i, 53) * MH) | 0);
      if (tiles[y][x] === 1 || tiles[y][x] === 8) continue;
      if (x > 30 && x < 42 && y > 13 && y < 21) continue;
      if (x >= 45 && x <= 55 && y >= 19 && y <= 34) continue;
      if (x >= 12 && x <= 21 && y >= 34 && y <= 40) continue;
      solids.push({ x: x * T, y: y * T, w: T, h: T, type: "rock" });
    }
    // 可采集草丛（三种植物轮流出现，对应“采集 3 种”任务）
    const KINDS = ["grass", "mushroom", "glowgrass"];
    [[33, 22], [38, 23], [31, 24], [40, 26], [34, 27], [44, 31], [29, 29], [42, 29],
     [48, 24], [50, 30], [46, 35], [33, 40], [38, 41], [52, 38], [18, 33], [22, 36],
     [26, 24], [45, 22], [36, 42], [30, 44]].forEach((g, i) => {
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
    const cols = ["#628f57", "#a8916b", "#3f6f9e", "#3f7d59", "#6b5c48", "#7a6a58", "#8b7b62", "#6b5f52", "#4c3f52", "#8b7f6e"];
    box(sx, sy, T, T, cols[t] || "#628f57");
    const v = rnd(tx, ty);
    if (t === 0) {
      box(sx + (v * 22 | 0), sy + (rnd(ty, tx) * 22 | 0), 3, 2, v > .5 ? "#6fa363" : "#537f4a");
      if (v > .86) box(sx + 10, sy + 18, 2, 4, "#e8d99a");
    } else if (t === 1) {
      box(sx + 4, sy + 6, 4, 2, "#b8a17e");
      box(sx + 20, sy + 22, 5, 2, "#93805e");
    } else if (t === 2) {
      box(sx + 6 + ((gameTime * 12 | 0) % 8), sy + 12, 8, 1, "#6a9cc8");
    } else if (t === 8) {
      box(sx + 8, sy + 10, 10, 3, "#5a4a60");
      box(sx + 18, sy + 24, 6, 2, "#3d3244");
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
    }
    for (const d of decor) {
      if (d.type === "fire") drawFire(d.x, d.y);
      if (d.type === "oak") drawOak(d.x, d.y);
      if (d.type === "campfire") drawCampfire(d.x, d.y);
      if (d.type === "tent") drawTent(d.x, d.y);
      if (d.type === "domainStone" && !P.flags.domainBuilt) drawDomainStone(d.x, d.y);
    }
    if (P.flags.domainBuilt) drawDomain(DOMAIN.x - 33, DOMAIN.y - 62);
    for (const h of P.herbs) if (!P.interactedHerbs[h.id]) drawHerb(h);
    for (const c of P.corpses) drawCorpse(c);

    for (const n of npcs) {
      if (n.dead) continue;
      drawSprite(n.sprite || "villager_m", n.x, n.y, n.dir, 0.5, n.role === "hostile");
      drawBar(n.x - 11, n.y - 40, 22, 3, n.hp / n.maxHp, "#d9536a");
      ctx.font = "9px sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = n.role === "hostile" ? "#f0a0a0" : "#e0d6f0";
      ctx.fillText(n.name, n.x, n.y - 44);
      if (n.role === "hostile") { ctx.fillStyle = "#888"; ctx.fillText("[灰ID]", n.x, n.y - 53); }
    }
    for (const e of P.enemies) {
      const sp = (e.type === "cori" || e.type === "leader") ? "mage" : "villager_m";
      drawSprite(sp, e.x, e.y, e.dir, 0.5, true);
      drawBar(e.x - 11, e.y - 40, 22, 3, e.hp / e.maxHp, "#d9536a");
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

  /* ---------------- 输入与移动 ---------------- */
  document.addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) e.preventDefault();
    if (k === " " || k === "enter") {
      if (dialogueOpen && !choiceOpen) { advanceScript(); return; }
    }
    if (!P.started) return;
    if (k === "escape") { toggleInv(); return; }
    if ($("inventory").style.display === "flex") return;
    if (dialogueOpen || choiceOpen) return;
    if (k === "j") fireball();
    if (k === "q") identify();
    if (k === "e") interact();
    if (k === "f") loot();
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
  tap("tbSave", () => { if (P.started) save(); });
  tap("tbLoad", () => { if (P.started) load(); });

  /* 背包关闭：右上角 ✕，或点空白处 */
  const invClose = $("invClose");
  invClose.addEventListener("click", e => { e.preventDefault(); closeInv(); });
  invClose.addEventListener("touchstart", e => { e.preventDefault(); closeInv(); }, { passive: false });
  $("inventory").addEventListener("click", e => { if (e.target.id === "inventory") closeInv(); });
  $("dialogue").addEventListener("touchstart", e => {
    e.preventDefault();
    if (dialogueOpen && !choiceOpen) advanceScript();
  }, { passive: false });

  function healTest() { P.hp = P.maxHp; P.mp = P.maxMp; notice("调试：生命与魔力已回满"); }

  function move(dt) {
    if (!P.started || dialogueOpen || choiceOpen || $("inventory").style.display === "flex") return;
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
    const mpAtCast = P.mp;
    const dmg = mpAtCast * 2;
    P.mp -= 10;
    let vx, vy;
    let target = null, td = 190;
    for (const e of P.enemies) {
      const dd = dist(P, e);
      if (dd < td) { td = dd; target = e; }
    }
    for (const n of npcs) {
      if (n.dead) continue;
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
    P.shots.push({ x: P.x, y: P.y - 6, vx: vx, vy: vy, life: 1.2, dmg: dmg, burnT: mpAtCast * 0.5 });
    for (let i = 0; i < 4; i++) P.parts.push({ x: P.x + (Math.random() - .5) * 8, y: P.y - 6 + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 40, vy: -Math.random() * 40, life: 20, s: 2, c: "#ffb347" });
  }

  function spawnEnemy(type, x, y) {
    const def = S.npcs[type] || S.npcs.soldier;
    P.enemies.push({ type, x, y, hp: def.hp, maxHp: def.hp, color: def.color, dir: 2, anim: 0, atkCd: 0, burn: 0, burnT: 0 });
  }

  function damageEnemy(e, dmg, burnT) {
    e.hp -= dmg;
    float("-" + dmg.toFixed(0), e.x, e.y - 38, "#ffe9a8");
    if (burnT) { e.burn = 5; e.burnT = burnT; }
    if (e.hp > 0) return;
    const idx = P.enemies.indexOf(e);
    if (idx >= 0) P.enemies.splice(idx, 1);
    // 自动掉落并自动拾取：击杀瞬间物品直接进背包
    const drops = e.type === "cori" ? ["robe", "potion", "badge"] :
                  (e.type === "official" ? ["potion", "badge", "silver"] :
                  (e.type === "leader" ? ["potion"] : (e.type === "archer" ? ["arrow"] : ["potion", "silver"])));
    drops.forEach(addItem);
    if (!P.quests.q1) P.quests.q1 = { id: "q1", done: false, objectives: {} };
    P.quests.q1.objectives.loot = true;
    updateHUD();
    float("掉落：" + drops.map(i => S.items[i].name).join("、"), e.x, e.y - 58, "#a9e6ff");
    notice("自动拾取：" + drops.map(i => S.items[i].name).join("、"));
    // 尸体保留，留一点银币当翻找彩蛋
    P.corpses.push({ x: e.x, y: e.y, color: e.color, type: e.type, looted: false, items: ["silver"] });
    const xp = e.type === "cori" ? 23.2 :
               (e.type === "leader" ? 120 :
               (e.type === "archer" ? 80 :
               (e.type === "official" ? 158 : 11.6)));
    gainXp(xp);
    float("经验+" + xp, e.x, e.y - 48, "#c9a227");
    if (P.enemies.length === 0 && P.flags.hunterFight && !P.flags.hunterFightDone) {
      P.flags.hunterFightDone = true;
      queueScript("hunterKilled");
    } else if (P.enemies.length === 0 && P.flags.fightStarted && !P.flags.afterFight) {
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
        if (dist(s, e) < 16) { damageEnemy(e, s.dmg, s.burnT); hit = true; break; }
      }
      if (!hit) for (const n of npcs) {
        if (!n.dead && dist(s, n) < 16) { hurtVillager(n, s.dmg); hit = true; break; }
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
        e.atkCd = 1.8; P.hp = Math.max(0, P.hp - 6);
        float("-6", P.x, P.y - 30, "#e24b4a");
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
    // 领地石台（第11章）
    if (P.flags.swampOut && !P.flags.domainBuilt && Math.hypot(P.x - DOMAIN.x, P.y - DOMAIN.y) < 80) {
      P.flags.domainBuilt = true;
      runScript("buildDomain");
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
    const n = npcs.filter(x => !x.dead).sort((a, b) => dist(P, a) - dist(P, b))[0];
    if (n && dist(P, n) < 52) {
      if (n.name === "老约翰") {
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
      if (P.flags.domainBuilt) { dl.hidden = false; dl.textContent = "领地 Lv.1 · 护盾 100100 · 繁荣 50"; }
      else dl.hidden = true;
    }
    // 任务栏显示「进度最靠后之后的第一条未完成任务」，避免卡在已跳过的旧任务上
    let lastDone = -1;
    S.quests.forEach((x, i) => { if (P.quests[x.id] && P.quests[x.id].done) lastDone = i; });
    const q = S.quests.find((x, i) => i > lastDone && !(P.quests[x.id] && P.quests[x.id].done));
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
        plantKinds: P.plantKinds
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
        plantKinds: d.plantKinds || {} });
      P.enemies = []; P.shots = []; P.parts = []; P.floats = [];
      if (P.flags.hunterFight && !P.flags.hunterFightDone) {
        spawnEnemy("leader", 50 * T + 16, 22 * T + 20);
        spawnEnemy("archer", 53 * T + 16, 26 * T + 20);
      } else if (P.flags.fightStarted && !P.flags.afterFight) {
        spawnEnemy("cori", ARENA.x, ARENA.y + 6);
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
        P.mp = Math.min(P.maxMp, P.mp + dt * 3);
        if (P.hp < P.maxHp && !P.wanted) P.hp = Math.min(P.maxHp, P.hp + dt * .8);
      }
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
      checkProgress();
      updateHUD();
    }
    draw();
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

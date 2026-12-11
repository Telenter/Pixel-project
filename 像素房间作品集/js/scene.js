/* =========================================================
   scene.js — 把整间夜房画进一张 480×300 的像素画布
   ========================================================= */
window.SCENE = (function () {
  'use strict';
  var P = window.PX;
  var S = window.SPR;
  var C = S.C;

  /* 场景可交互状态：时段 / 收音机 / 窗帘宽度 */
  var state = { hour: 21, radioOn: true, curtainL: 38, curtainR: 38 };
  var mainCanvas = null;

  /* ---------------- 时段配色 ---------------- */

  function hexRgb(hex) {
    var h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function mix(c1, c2, t) {
    var a = hexRgb(c1), b = hexRgb(c2);
    var r = Math.round(a[0] + (b[0] - a[0]) * t);
    var g = Math.round(a[1] + (b[1] - a[1]) * t);
    var bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  function lerpList(a, b, t) {
    return a.map(function (c, i) { return mix(c, b[i], t); });
  }

  var STOPS = [
    { h: 0, sky: ['#241a3d', '#2f2354', '#3f2c6c', '#543a83', '#754a97', '#9c5fa4', '#c77cb2'], sea: ['#3badd9', '#3599c2', '#2d84b0', '#25739e', '#1f628c', '#1a5278'] },
    { h: 6, sky: ['#3a2b5c', '#7a4b7a', '#c77cb2', '#ff9ecb', '#ffb6da', '#ffd27a', '#ffe9b0'], sea: ['#6fd9f5', '#5ccbe8', '#4ec4ea', '#3badd9', '#2d95c6', '#257fb4'] },
    { h: 12, sky: ['#3badd9', '#4ec4ea', '#6fd9f5', '#8fe9ff', '#bff2ff', '#dff6ff', '#fff6e9'], sea: ['#8fe9ff', '#6fd9f5', '#4ec4ea', '#3badd9', '#2d95c6', '#257fb4'] },
    { h: 18, sky: ['#3a2b5c', '#5a3b6f', '#a95f8f', '#e0759f', '#ff9ecb', '#ffb68a', '#ffd27a'], sea: ['#5a8fb5', '#4f7fa6', '#456f96', '#3b5f86', '#325076', '#2a4266'] },
    { h: 24, sky: ['#241a3d', '#2f2354', '#3f2c6c', '#543a83', '#754a97', '#9c5fa4', '#c77cb2'], sea: ['#3badd9', '#3599c2', '#2d84b0', '#25739e', '#1f628c', '#1a5278'] }
  ];

  function palette(hour) {
    var h = ((hour % 24) + 24) % 24;
    var i = 0;
    while (i < STOPS.length - 2 && h >= STOPS[i + 1].h) i++;
    var a = STOPS[i], b = STOPS[i + 1];
    var t = (h - a.h) / (b.h - a.h);
    return { sky: lerpList(a.sky, b.sky, t), sea: lerpList(a.sea, b.sea, t), day: h >= 7 && h < 17 };
  }

  /* ---------------- 小画框 ---------------- */

  function miniSea(g, x, y, w, h) {
    P.bands(g, x, y, w, h, ['#ffd0e6', '#ffb6da', '#ff9ecb', '#f48bbf'], false);
    P.circle(g, x + w - 12, y + 12, 5, '#ffe9a8');
    var seaY = y + Math.round(h * 0.62);
    P.r(g, x, seaY, w, h - Math.round(h * 0.62), '#6fd9f5');
    P.r(g, x, seaY, w, 2, '#bff2ff');
    P.r(g, x + 4, y + Math.round(h * 0.72), 8, 1, '#fffdf6');
    P.r(g, x + 14, y + Math.round(h * 0.8), 6, 1, '#fffdf6');
    P.ellipse(g, x + 8, y + Math.round(h * 0.62), 7, 3, '#3f7a9e');
    P.r(g, x + 10, y + Math.round(h * 0.5), 1, 6, '#7a4b2a');
    P.r(g, x + 11, y + Math.round(h * 0.5), 4, 3, '#4fae7a');
  }

  function miniCake(g, x, y, w, h) {
    P.r(g, x, y, w, h, '#cbb8ff');
    P.circle(g, x + w / 2, y + h - 10, Math.min(w, h) / 2 - 3, '#ffe9d2');
    P.circle(g, x + w / 2, y + h - 12, 6, '#d9a273');
    P.circle(g, x + 10, y + 10, 5, C.red);
    P.r(g, x + 9, y + 5, 2, 2, '#ff8fa0');
    P.circle(g, x + w - 12, y + h - 14, 4, C.pink2);
  }

  function miniHeart(g, x, y, w, h) {
    P.bands(g, x, y, w, h, ['#3a2b5c', '#4a3768'], false);
    var cx = x + w / 2, cy = y + h / 2;
    P.circle(g, cx - 4, cy - 2, 4, C.pink);
    P.circle(g, cx + 4, cy - 2, 4, C.pink);
    S.poly(g, [[cx - 8, cy - 1], [cx + 8, cy - 1], [cx, cy + 9]], C.pink);
    P.sparkle(g, x + 6, y + 8, 3, C.cream);
  }

  /* 相片框占位底：真实照片由 DOM 层叠上，未加载时是深色像素底 */
  function photoBase(g, x, y, w, h) {
    P.bands(g, x, y, w, h, ['#2b2149', '#3d2a6b'], false);
    P.r(g, x, y, w, 1, '#5d4880');
  }

  /* 墙面四个可点相片框（外框坐标，内部由 main.js 叠 <img>） */
  var PHOTO_FRAMES = [
    { id: 'city',   x: 322, y: 26,  w: 60, h: 44 },
    { id: 'koi',    x: 390, y: 48,  w: 44, h: 34 },
    { id: 'flower', x: 384, y: 92,  w: 26, h: 20 },
    { id: 'tunnel', x: 440, y: 104, w: 28, h: 34 }
  ];

  function frame(g, x, y, w, h, painter) {
    P.r(g, x + 1, y + 3, w, h, 'rgba(20,10,40,.28)');
    P.r(g, x, y, w, h, '#fff6e9');
    P.r(g, x, y, w, 2, '#ffe9d2');
    P.r(g, x + 3, y + 3, w - 6, h - 6, '#241a3d');
    painter(g, x + 4, y + 4, w - 8, h - 8);
    /* 玻璃斜向反光条 */
    S.poly(g, [[x + 4, y + 4], [x + Math.max(6, w * 0.32), y + 4], [x + 4, y + Math.max(8, h * 0.62)]], 'rgba(255,253,246,.16)');
    S.poly(g, [[x + w * 0.42, y + 4], [x + w * 0.56, y + 4], [x + 4, y + h - 6], [x + 4, y + h - 12]], 'rgba(255,253,246,.08)');
    P.r(g, x + w / 2 - 1, y - 1, 2, 2, '#c9b8ff');
  }

  /* ---------------- 窗外景色 ---------------- */

  function windowView(g) {
    var x = 22, y = 20, w = 280, h = 172;
    var pal = palette(state.hour);

    /* 夜空 / 时段色带 */
    P.bands(g, x, y, w, 102, pal.sky, true);
    var rand = P.rng(9);
    var starCount = pal.day ? 14 : 52;
    for (var i = 0; i < starCount; i++) {
      var sx = x + Math.floor(rand() * (w - 4)) + 2;
      var sy = y + Math.floor(rand() * 88) + 3;
      var col = rand() > 0.72 ? C.lilac : C.cream;
      P.r(g, sx, sy, rand() > 0.8 ? 2 : 1, 1, col);
    }
    P.sparkle(g, 64, 44, 5, C.cream, '#fff');
    P.sparkle(g, 188, 34, 4, C.lilac, '#fff');
    P.sparkle(g, 118, 74, 3, C.pink2, '#fff');

    /* 太阳 / 月亮：沿弧线升落 */
    var hh = ((state.hour % 24) + 24) % 24;
    var body = null, bodyCol = null;
    if (hh >= 6 && hh < 18) {
      var p = (hh - 6) / 12;
      body = { x: x + 30 + p * 220, y: 96 - Math.sin(p * Math.PI) * 60 };
      bodyCol = '#fff3cf';
      P.r(g, body.x - 3, body.y - 3, 7, 7, '#ffe0a6');
    } else {
      var np = ((hh + 24 - 18) % 24) / 12;
      body = { x: x + 30 + np * 220, y: 96 - Math.sin(np * Math.PI) * 60 };
      bodyCol = '#fff3cf';
    }
    if (body) {
      var bodyGlow = g.createRadialGradient(body.x, body.y, 2, body.x, body.y, 30);
      bodyGlow.addColorStop(0, pal.day ? 'rgba(255,243,207,.35)' : 'rgba(255,243,207,.28)');
      bodyGlow.addColorStop(1, 'rgba(255,243,207,0)');
      g.fillStyle = bodyGlow;
      g.fillRect(body.x - 30, body.y - 30, 60, 60);
      P.circle(g, body.x, body.y, 7, bodyCol);
      if (bodyCol === '#fff3cf' && hh >= 6 && hh < 18) {
        P.r(g, body.x - 3, body.y - 2, 3, 3, '#ffe0a6');
        P.r(g, body.x + 2, body.y + 1, 2, 2, '#ffe0a6');
      } else {
        P.r(g, body.x - 4, body.y - 3, 3, 3, '#ffe0a6');
        P.r(g, body.x + 1, body.y + 1, 2, 2, '#ffe0a6');
      }
    }

    /* 海平线 */
    P.r(g, x, y + 100, w, 3, '#ffe9d2');

    /* 远景：前后两层对岸小楼，数量更多、高矮宽窄错落；夜晚亮灯、白天熄灯 */
    var townBack = [
      [18, 6, 8], [30, 9, 10], [44, 5, 7], [55, 11, 11], [70, 7, 9], [84, 10, 8],
      [98, 6, 10], [112, 12, 9], [128, 7, 8], [140, 9, 11], [154, 6, 7], [166, 11, 10],
      [182, 8, 9], [196, 10, 8], [210, 6, 10], [224, 12, 11], [240, 7, 8], [254, 9, 10],
      [268, 6, 7], [280, 11, 9], [292, 8, 10], [302, 6, 7]
    ];
    var townFront = [
      [24, 10, 11], [38, 14, 12], [52, 8, 9], [66, 12, 13], [80, 15, 10], [94, 10, 11],
      [108, 13, 9], [126, 9, 12], [142, 14, 11], [156, 8, 9], [170, 12, 13], [186, 15, 10],
      [200, 10, 11], [214, 13, 9], [232, 9, 12], [248, 14, 11], [264, 8, 9], [278, 12, 10]
    ];
    var backCol = pal.day ? '#4a5f72' : '#263a52';
    var wallA = pal.day ? '#5a7186' : '#33526e';
    var lit = pal.day ? 'rgba(58,74,94,.9)' : 'rgba(255,210,140,.9)';
    function drawRow(row, shade, bottomY, scale) {
      for (var t = 0; t < row.length; t++) {
        var bx = x + row[t][0], bh = row[t][1] * scale, bw = row[t][2];
        P.r(g, bx, bottomY - bh, bw, bh, shade);
        P.r(g, bx, bottomY - bh, bw, 1, pal.day ? '#3d4f60' : '#27405a');
        for (var wy = bottomY - bh + 2; wy < bottomY - 1; wy += 4) {
          for (var wx = bx + 2; wx < bx + bw - 1; wx += 4) {
            if (pal.day) P.px(g, wx, wy, lit);
            else if (rand() > 0.5) P.px(g, wx, wy, lit);
          }
        }
      }
    }
    drawRow(townBack, backCol, y + 102, 0.85);
    drawRow(townFront, wallA, y + 103, 1);
    /* 前排楼间点缀深色阴影缝，加强前后关系 */
    for (var f = 0; f < townFront.length; f++) {
      P.r(g, x + townFront[f][0] + townFront[f][2], y + 103 - townFront[f][1], 2, townFront[f][1], 'rgba(20,30,50,.35)');
    }
    /* 城市在水面的微弱倒影，随昼夜变换色调 */
    var reflCol = pal.day ? 'rgba(90,113,134,.22)' : 'rgba(255,210,140,.24)';
    for (var rf = 0; rf < townFront.length; rf++) {
      var rx = x + townFront[rf][0] + 2;
      var rw = Math.max(2, townFront[rf][2] - 4);
      for (var rr = 0; rr < 8; rr++) {
        P.r(g, rx + (rr % 2), y + 106 + rr * 2.6, Math.max(1, rw - (rr % 3)), 1, reflCol);
      }
    }

    /* 远景：小灯塔 */
    P.ellipse(g, 258, y + 101, 16, 4, '#3f6f92');
    P.r(g, 255, y + 88, 6, 13, '#fff6e9');
    P.r(g, 255, y + 92, 6, 2, C.red);
    P.r(g, 255, y + 97, 6, 2, C.red);
    P.r(g, 254, y + 85, 8, 3, C.red);
    P.circle(g, 258, y + 84, 2, '#fff3cf');


    /* 海 */
    P.bands(g, x, y + 103, w, 69, pal.sea, true);
    /* 波光：纯白亮斑，间距拉开，模拟星光倒映 */
    for (var j = 0; j < 26; j++) {
      var wx = x + Math.floor(rand() * (w - 12)) + 4;
      var wy = y + 110 + Math.floor(rand() * 58);
      P.r(g, wx, wy, 4 + Math.floor(rand() * 6), 1, 'rgba(255,255,255,.9)');
      if (rand() > 0.6) P.px(g, wx + 2, wy - 2, 'rgba(255,255,255,.7)');
    }
    /* 月光 / 日辉倒影 */
    if (body) {
      for (var k = 0; k < 9; k++) {
        P.r(g, body.x - 3 + (k % 3) * 4, y + 112 + k * 6, 3, 1, 'rgba(255,243,207,.9)');
      }
    }
  }

  function curtains(g) {
    /* 窗帘杆 */
    P.r(g, 2, 6, 330, 3, '#c9b8ff');
    P.r(g, 2, 6, 330, 1, '#fff6e9');
    P.circle(g, 3, 7, 2, C.lilac);
    P.circle(g, 331, 7, 2, C.lilac);
    /* 白纱帘半透明基底，飘动褶皱交给动效层；宽度可拖拽 */
    P.r(g, 6, 9, state.curtainL, 184, 'rgba(255,255,255,.10)');
    P.r(g, 306 - state.curtainR, 9, state.curtainR, 184, 'rgba(255,255,255,.10)');
    P.r(g, 6, 190, state.curtainL, 3, 'rgba(255,255,255,.16)');
    P.r(g, 306 - state.curtainR, 190, state.curtainR, 3, 'rgba(255,255,255,.16)');
  }

  var WALL_BULBS = [340, 372, 404, 436, 468];
  var WIN_BULBS = [32, 68, 104, 140, 176, 212, 248, 284];
  var WIN_BULB_COLS = [C.butter, C.mint, C.aqua, C.pink2, C.lilac, C.butter, C.mint, C.pink];

  function stringLights(g) {
    /* 墙面右上角串灯 */
    for (var x = 312; x <= 478; x++) {
      var t = (x - 312) / 166;
      var y = 14 + t * 6 + Math.sin(t * Math.PI) * 12;
      P.r(g, x, y, 1, 1, '#8f7ad6');
    }
    for (var i = 0; i < WALL_BULBS.length; i++) {
      var bx = WALL_BULBS[i];
      var tt = (bx - 312) / 166;
      var by = 14 + tt * 6 + Math.sin(tt * Math.PI) * 12 + 2;
      P.r(g, bx - 3, by - 1, 8, 8, 'rgba(255,210,122,.16)');
      P.r(g, bx - 1, by, 4, 5, C.butter);
      P.r(g, bx, by + 1, 2, 3, '#fff6c9');
      P.r(g, bx - 2, by + 5, 6, 1, 'rgba(255,210,122,.35)');
    }
    /* 窗户上沿第二条串灯，柔和下垂 */
    for (var wx = 20; wx <= 300; wx++) {
      var wt = (wx - 20) / 280;
      var wy = 22 + Math.sin(wt * Math.PI) * 5;
      P.r(g, wx, wy, 1, 1, '#c9b8ff');
    }
    for (var j = 0; j < WIN_BULBS.length; j++) {
      var nx = WIN_BULBS[j];
      var nt = (nx - 20) / 280;
      var ny = 22 + Math.sin(nt * Math.PI) * 5 + 1;
      P.r(g, nx - 2, ny - 1, 5, 6, 'rgba(255,210,122,.30)');
      P.r(g, nx - 1, ny, 4, 5, WIN_BULB_COLS[j]);
    }
    /* 灯串垂坠的小叶子 */
    P.r(g, 104, 27, 1, 7, '#c9b8ff');
    S.poly(g, [[104, 34], [101, 38], [104, 40], [107, 38]], '#4fae7a');
    P.r(g, 212, 27, 1, 6, '#c9b8ff');
    S.poly(g, [[212, 33], [209, 37], [212, 39], [215, 37]], '#6ecb95');
  }

  /* 抽屉小拉手 */
  function drawerKnob(g, x, y) {
    P.r(g, x - 2, y - 2, 5, 4, '#fff6e9');
    P.px(g, x - 1, y - 1, '#c9b8ff');
    P.px(g, x, y, C.ink);
  }

  function desk(g) {
    P.r(g, 0, 206, 480, 32, '#f0c9a4');
    P.r(g, 0, 206, 480, 3, '#fff6e9');
    P.r(g, 0, 208, 480, 1, '#ffe3c6');
    P.r(g, 0, 234, 480, 2, '#c98a5e');
    P.r(g, 0, 236, 480, 2, '#a9714a');
    var rand = P.rng(21);
    for (var i = 0; i < 40; i++) {
      var gx = Math.floor(rand() * 470) + 4;
      var gy = 212 + Math.floor(rand() * 20);
      P.r(g, gx, gy, 3 + Math.floor(rand() * 9), 1, '#d9a273');
    }

    /* 桌面前立面：上下两层抽屉 */
    P.bands(g, 0, 238, 480, 62, ['#d9a273', '#c88f61', '#bd8455', '#b07a4c'], false);
    P.r(g, 0, 238, 480, 4, 'rgba(120,70,40,.35)');
    /* 抽屉横档 */
    P.r(g, 0, 272, 480, 2, '#8f5b38');
    /* 竖向隔板 */
    P.r(g, 120, 240, 1, 30, '#8f5b38');
    P.r(g, 240, 240, 1, 30, '#8f5b38');
    P.r(g, 360, 240, 1, 30, '#8f5b38');
    /* 侧边与底部深邃阴影，强化立体 */
    P.r(g, 0, 238, 3, 62, 'rgba(80,44,24,.30)');
    P.r(g, 477, 238, 3, 62, 'rgba(80,44,24,.30)');
    P.r(g, 0, 294, 480, 6, '#7a5236');
    P.r(g, 0, 294, 480, 1, '#5c3a22');

    /* 抽屉小拉手：四列 × 上下两层 */
    var cols = [60, 180, 300, 420];
    for (var ci = 0; ci < cols.length; ci++) {
      drawerKnob(g, cols[ci], 254);
      drawerKnob(g, cols[ci], 277);
    }

    for (var j = 0; j < 26; j++) {
      var vx = Math.floor(rand() * 476) + 2;
      var vy = 245 + Math.floor(rand() * 46);
      P.r(g, vx, vy, 1, 2 + Math.floor(rand() * 5), '#a87148');
    }
  }

  /* 桌沿垂挂：小彩旗 + 小便签本 */
  function frontHangings(g) {
    var flags = [58, 118, 178, 238, 298, 358, 418];
    var fcols = [C.pink, C.butter, C.mint, C.aqua, C.lilac, C.pink2, C.butter];
    P.r(g, 40, 240, 400, 1, '#8f5b38');
    for (var i = 0; i < flags.length; i++) {
      var fx = flags[i];
      S.poly(g, [[fx - 5, 241], [fx + 5, 241], [fx, 250]], fcols[i]);
    }
    /* 垂挂小便签本 */
    P.r(g, 252, 241, 1, 6, '#8f5b38');
    P.r(g, 268, 241, 1, 6, '#8f5b38');
    P.r(g, 251, 247, 18, 16, '#ffe9b0');
    P.r(g, 251, 247, 18, 3, C.butter);
    P.r(g, 254, 253, 12, 1, '#c9a86a');
    P.r(g, 254, 257, 9, 1, '#c9a86a');
  }

  /* 地面波西米亚像素地毯：波浪边 + 条纹菱形 + 流苏 */
  function rug(g) {
    var rx = 56, ry = 281, rw = 368, rh = 17;
    P.r(g, rx, ry + 2, rw, rh - 4, '#f4d9c8');
    for (var x = 0; x < rw; x += 8) {
      P.r(g, rx + x, ry, 6, 2, '#f4d9c8');
      P.r(g, rx + x + 1, ry + rh, 6, 2, '#f4d9c8');
    }
    for (var t = 0; t < rw; t += 12) {
      P.r(g, rx + t, ry + rh + 2, 2, 3, '#e9b79a');
    }
    P.r(g, rx + 3, ry + 3, rw - 6, rh - 6, '#ffd0e6');
    P.r(g, rx + 6, ry + 5, rw - 12, rh - 10, '#f4d9c8');
    for (var d = 0; d < 5; d++) {
      var dx = rx + 28 + d * 64;
      S.poly(g, [[dx, ry + 8], [dx + 9, ry + 11], [dx, ry + 14], [dx - 9, ry + 11]], d % 2 ? C.lilac : C.butter);
    }
    P.r(g, rx + 10, ry + 6, rw - 20, 1, 'rgba(185,163,255,.5)');
    P.r(g, rx + 10, ry + 14, rw - 20, 1, 'rgba(255,143,202,.5)');
  }

  /* 老式大头电脑：近方形 CRT 显示器 + 大键盘 + 鼠标 */
  function computer(g) {
    P.ellipse(g, 384, 227, 54, 3, 'rgba(120,70,40,.24)');
    /* 显示器背光晕，提升吸引度 */
    P.ellipse(g, 384, 178, 50, 40, 'rgba(185,163,255,.16)');
    /* 显示器外壳（近方形），整体水平左移 */
    P.r(g, 338, 142, 92, 72, C.lilac);
    P.r(g, 338, 142, 92, 3, '#d5c8ff');
    P.r(g, 340, 143, 24, 1, '#fffdf6');
    P.r(g, 338, 143, 1, 68, '#e9dcff');
    P.r(g, 338, 210, 92, 4, '#8f7ad6');
    /* 屏幕边框 + 屏幕底色（待机动画由动效层叠上） */
    P.r(g, 343, 147, 78, 52, C.ink);
    P.r(g, 345, 149, 74, 48, '#1d2752');
    /* 屏幕斜向反光 */
    P.r(g, 348, 151, 8, 30, 'rgba(255,255,255,.08)');
    /* 支架与底座 */
    P.r(g, 374, 214, 14, 6, '#8f7ad6');
    P.r(g, 362, 220, 40, 5, '#8f7ad6');
    P.circle(g, 390, 176, 1.6, C.pink3);
    /* 边框贴纸：爱心 / 星星 / 小圆贴 */
    P.r(g, 422, 146, 3, 2, C.pink3);
    P.r(g, 421, 147, 5, 2, C.pink3);
    P.r(g, 422, 149, 3, 1, C.pink3);
    P.sparkle(g, 342, 150, 2, C.butter);
    P.circle(g, 421, 200, 2, C.mint);
    /* 下边框彩色小贴 */
    P.circle(g, 350, 207, 1.6, C.mint);
    P.circle(g, 358, 207, 1.6, C.butter);
    P.circle(g, 366, 207, 1.6, C.aqua);
    P.sparkle(g, 346, 144, 1, C.aqua);
    /* 加大键盘 */
    P.r(g, 334, 225, 76, 12, '#fff6e9');
    P.r(g, 334, 225, 76, 1, '#ffffff');
    for (var kx = 338; kx < 404; kx += 8) P.r(g, kx, 227, 5, 3, '#c9c2d8');
    for (var kx2 = 340; kx2 < 402; kx2 += 8) P.r(g, kx2, 231, 5, 2, '#c9c2d8');
    P.r(g, 342, 233, 40, 2, '#c9c2d8');
    /* 鼠标 */
    P.r(g, 418, 225, 18, 11, '#fff6e9');
    P.r(g, 426, 226, 1, 7, '#c9c2d8');
  }

  /* 桌面后排摆件：书堆 + 小多肉（贴近墙面） */
  function bookStack(g) {
    P.r(g, 176, 218, 20, 4, C.butter);
    P.r(g, 176, 218, 20, 1, '#ffe9b0');
    P.r(g, 179, 214, 16, 4, C.mint);
    P.r(g, 179, 214, 16, 1, '#b8f5df');
    P.r(g, 182, 211, 12, 3, C.pink2);
    P.r(g, 184, 220, 10, 1, '#c98a5e');
    P.ellipse(g, 186, 222, 12, 2, 'rgba(120,70,40,.22)');
  }
  function succulent(g, x, dy) {
    dy = dy || 0;
    P.r(g, x, 212 + dy, 12, 8, '#ff9ecb');
    P.r(g, x, 212 + dy, 12, 2, '#ffd0e6');
    P.r(g, x + 2, 205 + dy, 2, 7, '#4fae7a');
    P.r(g, x + 5, 207 + dy, 2, 5, '#6ecb95');
    P.r(g, x + 8, 206 + dy, 2, 6, '#4fae7a');
    P.r(g, x + 4, 209 + dy, 2, 3, '#8fe9cb');
    P.ellipse(g, x + 6, 221 + dy, 7, 2, 'rgba(120,70,40,.22)');
  }
  /* 桌面后排：笔筒 */
  function pencilCup(g, x) {
    P.r(g, x, 214, 10, 12, C.lilac);
    P.r(g, x, 214, 10, 2, '#d5c8ff');
    P.r(g, x + 2, 207, 2, 7, C.butter);
    P.r(g, x + 5, 206, 2, 8, C.aqua);
    P.r(g, x + 8, 208, 2, 6, C.pink3);
    P.r(g, x + 5, 210, 2, 2, C.pink2);
    P.ellipse(g, x + 5, 227, 7, 2, 'rgba(120,70,40,.22)');
  }
  /* 散落彩铅：像素小杆 + 木色笔尖 */
  function pencil(g, x, y, col) {
    P.r(g, x, y, 9, 2, col);
    P.r(g, x + 9, y, 2, 2, '#ffe9d2');
    P.px(g, x + 11, y, C.ink);
  }

  /* 桌面前排：马克杯（前立面） */
  function mug(g, x, y) {
    P.r(g, x, y, 12, 10, C.pink2);
    P.r(g, x, y, 12, 2, C.pink);
    P.r(g, x + 12, y + 3, 3, 4, C.pink2);
    P.r(g, x + 2, y + 4, 8, 3, '#fff6e9');
    P.ellipse(g, x + 6, y + 11, 8, 2, 'rgba(120,70,40,.22)');
  }

  /* 高瘦落地绿植：打破左右高度平衡 */
  function tallPlant(g, x) {
    P.ellipse(g, x + 5, 227, 8, 2, 'rgba(120,70,40,.22)');
    P.r(g, x, 218, 11, 9, C.pink);
    P.r(g, x, 218, 11, 2, C.pink2);
    P.r(g, x + 5, 176, 2, 42, '#3d8f78');
    P.r(g, x + 1, 188, 3, 12, '#4fae7a');
    P.r(g, x + 7, 180, 3, 14, '#6ecb95');
    P.r(g, x + 2, 170, 3, 10, '#4fae7a');
    P.r(g, x + 6, 164, 3, 10, '#6ecb95');
    P.r(g, x + 4, 158, 3, 8, '#8fe9cb');
  }

  /* 电脑后侧立牌小日历 */
  function deskCalendar(g, x) {
    P.r(g, x, 184, 16, 20, '#fff6e9');
    P.r(g, x, 184, 16, 4, C.lilac);
    P.r(g, x + 3, 192, 10, 1, '#c9c2d8');
    P.r(g, x + 3, 196, 10, 1, '#c9c2d8');
    P.r(g, x + 3, 200, 6, 1, C.pink);
    P.ellipse(g, x + 8, 206, 9, 2, 'rgba(120,70,40,.24)');
  }

  /* 横倒的马克杯 + 少量洒出 */
  function tippedMug(g, x, y) {
    P.r(g, x, y, 10, 8, C.pink2);
    P.r(g, x, y, 10, 2, C.pink);
    P.r(g, x + 10, y + 2, 3, 4, C.pink2);
    P.r(g, x, y + 2, 2, 4, '#fff6e9');
    P.ellipse(g, x - 3, y + 7, 4, 2, 'rgba(255,210,122,.5)');
    P.ellipse(g, x + 12, y + 8, 3, 1.5, 'rgba(255,210,122,.4)');
    P.ellipse(g, x + 5, y + 9, 8, 2, 'rgba(120,70,40,.24)');
  }
  /* 像素游戏手柄 */
  function gamepad(g, x, y) {
    P.ellipse(g, x + 11, y + 17, 12, 2, 'rgba(120,70,40,.22)');
    P.r(g, x + 3, y + 5, 16, 8, C.lilac);
    P.ellipse(g, x + 3, y + 9, 3.4, 4, C.lilac);
    P.ellipse(g, x + 19, y + 9, 3.4, 4, C.lilac);
    P.r(g, x + 6, y + 7, 4, 1, '#fffdf6');
    P.r(g, x + 7, y + 6, 1, 3, '#fffdf6');
    P.circle(g, x + 15, y + 7, 1.4, C.pink3);
    P.circle(g, x + 16, y + 10, 1.4, C.aqua);
  }
  /* 像素卡带 */
  function cartridge(g, x, y, col) {
    P.r(g, x, y, 12, 9, col);
    P.r(g, x, y, 12, 2, '#fffdf6');
    P.r(g, x + 2, y + 3, 8, 3, '#fff6e9');
    P.r(g, x + 3, y + 4, 6, 1, '#c9c2d8');
    P.ellipse(g, x + 6, y + 10, 7, 2, 'rgba(120,70,40,.2)');
  }

  /* 摊在桌面上的几张设计草图：产品外形 / 界面线框 / 色卡 */
  function sketchSheets(g) {
    /* 后景：产品外形草稿（右移到桌面右侧空白） */
    P.r(g, 210, 221, 30, 18, '#fff6e9');
    P.r(g, 210, 237, 30, 1, '#d9c0a6');
    P.r(g, 216, 225, 12, 10, '#8a7aa8');
    P.r(g, 216, 225, 12, 1, '#fff6e9');
    P.r(g, 219, 228, 6, 1, '#fff6e9');
    P.r(g, 220, 231, 4, 1, '#c9c2d8');
    P.r(g, 230, 224, 6, 1, '#c9c2d8');

    /* 中景：界面线框草稿 */
    P.r(g, 232, 218, 32, 20, '#fffdf6');
    P.r(g, 232, 236, 32, 1, '#d9c0a6');
    P.r(g, 236, 222, 24, 12, '#8a7aa8');
    P.r(g, 236, 222, 24, 2, '#8a7aa8');
    P.r(g, 239, 226, 10, 5, '#c9c2d8');
    P.r(g, 252, 226, 6, 2, '#c9c2d8');
    P.r(g, 252, 230, 8, 1, '#c9c2d8');
    P.circle(g, 239, 233, 1, C.pink);
    P.circle(g, 243, 233, 1, C.mint);

    /* 前景：色卡与标注曲线 */
    P.r(g, 256, 222, 28, 16, '#fff6e9');
    P.r(g, 256, 236, 28, 1, '#d9c0a6');
    P.r(g, 260, 225, 5, 5, C.pink2);
    P.r(g, 267, 225, 5, 5, C.mint);
    P.r(g, 274, 225, 5, 5, C.aqua);
    P.r(g, 260, 232, 18, 1, '#8a7aa8');
    P.r(g, 263, 230, 10, 1, '#c9c2d8');

    /* 横放的铅笔 */
    P.r(g, 210, 230, 16, 2, '#ffd27a');
    P.r(g, 226, 230, 2, 2, '#fffdf6');
    P.r(g, 228, 230, 2, 2, '#3d2d5c');
  }

  function deskDecor(g) {
    /* 便签（前立面） */
    P.r(g, 138, 252, 24, 26, '#fff6e9');
    P.r(g, 138, 252, 24, 2, '#ffd0e6');
    P.r(g, 141, 258, 17, 1, '#c9c2d8');
    P.r(g, 141, 262, 14, 1, '#c9c2d8');
    P.r(g, 141, 266, 16, 1, '#ff8fca');

    /* 浅色长条桌垫 */
    P.r(g, 18, 221, 286, 11, 'rgba(255,233,176,.40)');
    P.r(g, 18, 221, 286, 1, 'rgba(255,246,233,.7)');
    P.r(g, 18, 231, 286, 1, 'rgba(201,138,94,.35)');

    /* 后排：贴近墙面，高低错落；左侧高绿植挡住桌角 */
    tallPlant(g, 2);
    pencilCup(g, 120);
    bookStack(g);
    succulent(g, 200, -14);
    deskCalendar(g, 330);
    succulent(g, 312);
    tallPlant(g, 452);

    /* 右侧大头电脑 */
    computer(g);

    /* 前排：横倒马克杯 + 立面正放马克杯 */
    tippedMug(g, 96, 228);
    mug(g, 176, 256);

    /* 散落纸团：桌面中部一枚，左边缘滑出一枚 */
    P.ellipse(g, 299, 225, 5, 4, '#fff6e9');
    P.px(g, 297, 224, '#d9c0a6');
    P.px(g, 301, 226, '#d9c0a6');
    P.px(g, 299, 223, '#efe6d8');
    P.ellipse(g, 10, 228, 4, 3, '#fff6e9');
    P.px(g, 9, 227, '#d9c0a6');
    P.px(g, 12, 229, '#efe6d8');

    /* 游戏手柄（爱玩游戏的小痕迹） */
    gamepad(g, 58, 228);
    /* 摊开的设计草图 */
    sketchSheets(g);
    /* 两叠卡带 */
    cartridge(g, 132, 230, C.lilac);
    cartridge(g, 136, 226, C.aqua);

    /* 摆件旁的 Y2K 碎闪 */
    P.sparkle(g, 126, 208, 2, C.butter, '#fff');
    P.sparkle(g, 256, 212, 2, C.pink2, '#fff');
    P.sparkle(g, 318, 206, 2, C.mint, '#fff');
  }

  /* 红色可立闹钟（窗台，可指定中心） */
  function clockWidget(g, cx) {
    var cy = 184, r = 14;
    P.ellipse(g, cx, cy + r + 3, 12, 2, 'rgba(120,70,40,.24)');
    /* 支脚 */
    P.r(g, cx - 9, cy + r - 1, 4, 3, C.red);
    P.r(g, cx + 5, cy + r - 1, 4, 3, C.red);
    /* 双铃 */
    P.circle(g, cx - 9, cy - r - 2, 4, C.red);
    P.circle(g, cx + 9, cy - r - 2, 4, C.red);
    P.r(g, cx - 1, cy - r - 4, 2, 2, C.ink);
    /* 红色钟体 */
    P.circle(g, cx, cy, r, C.red);
    P.circle(g, cx, cy, r - 1, '#ff7d92');
    /* 左上纯白高光 */
    P.r(g, cx - 7, cy - 9, 3, 1, '#fffdf6');
    P.px(g, cx - 8, cy - 7, '#fffdf6');
    /* 奶油钟面 */
    P.circle(g, cx, cy, 9, '#fff6e9');
    P.circle(g, cx, cy, 8, '#fbf7ee');
    /* 刻度 */
    P.px(g, cx, cy - 7, C.ink);
    P.px(g, cx, cy + 6, C.ink);
    P.px(g, cx - 7, cy, C.ink);
    P.px(g, cx + 6, cy, C.ink);
    /* 中央太阳 / 月亮 */
    var pal = palette(state.hour);
    if (pal.day) {
      P.circle(g, cx, cy, 3.6, C.butter);
      P.r(g, cx - 1, cy - 5, 2, 1, C.butter);
      P.r(g, cx - 1, cy + 4, 2, 1, C.butter);
    } else {
      P.circle(g, cx, cy, 3.6, '#c9c2d8');
      g.globalCompositeOperation = 'destination-out';
      P.circle(g, cx + 2, cy - 1, 2.6, '#000');
      g.globalCompositeOperation = 'source-over';
    }
    /* 指针：角度对应 24 小时 */
    var ang = (state.hour / 24) * Math.PI * 2 - Math.PI / 2;
    var hx = cx + Math.cos(ang) * 6;
    var hy = cy + Math.sin(ang) * 6;
    P.line(g, cx, cy, hx, hy, C.pink3);
    P.px(g, cx, cy, C.ink);
  }

  function sill(g) {
    P.r(g, 12, 192, 300, 10, '#fff6e9');
    P.r(g, 12, 200, 300, 2, '#d9c0a6');
    /* 左盆栽 */
    P.r(g, 34, 186, 14, 7, '#ff9ecb');
    P.r(g, 34, 186, 14, 2, '#ffd0e6');
    P.r(g, 38, 172, 6, 14, '#4fae7a');
    P.r(g, 36, 176, 3, 4, '#6ecb95');
    P.r(g, 43, 174, 3, 4, '#6ecb95');
    P.r(g, 40, 170, 2, 2, C.pink);
    /* 右盆栽 */
    P.r(g, 290, 178, 9, 15, '#2f6f5e');
    P.r(g, 291, 179, 7, 13, '#3d8f78');
    P.r(g, 293, 181, 2, 10, '#8fe9cb');
    P.r(g, 292, 176, 5, 3, '#bff2ff');
    P.r(g, 293, 174, 3, 2, '#fffdf6');

    /* 闹钟与收音机挪到右侧角落，左侧留白给绿植 */
    var radio = S.radio();
    g.drawImage(radio, 214, 170);
    P.ellipse(g, 231, 197, 17, 2, 'rgba(120,70,40,.22)');
    clockWidget(g, 262);
  }

  function wallDecor(g) {
    /* 软木板底板：暖棕底色 + 像素颗粒 */
    P.r(g, 296, 18, 182, 126, '#a9714a');
    P.dither(g, 296, 18, 182, 126, '#8f5b38', 0.28);
    P.r(g, 296, 18, 182, 2, '#c88f61');
    P.r(g, 296, 142, 182, 2, '#8f5b38');

    frame(g, 322, 26, 60, 44, photoBase);
    frame(g, 390, 48, 44, 34, photoBase);
    frame(g, 440, 104, 28, 34, photoBase);

    /* 加密照片墙：错落的小画框与拍立得 */
    frame(g, 298, 92, 18, 16, miniHeart);
    frame(g, 384, 92, 26, 20, photoBase);
    frame(g, 452, 58, 22, 18, miniCake);
    frame(g, 414, 118, 20, 15, miniHeart);

    P.r(g, 326, 102, 38, 26, '#fffdf6');
    P.r(g, 326, 102, 38, 5, C.pink);
    P.r(g, 330, 112, 24, 1, '#c9c2d8');
    P.r(g, 330, 116, 18, 1, '#c9c2d8');
    star(g, 350, 120, 4, C.butter);

    /* 贴歪的便利贴 + 随意胶带 + 图钉细影 */
    P.r(g, 362, 88, 20, 16, '#ffe9b0');
    P.r(g, 362, 88, 20, 3, C.butter);
    P.r(g, 365, 94, 12, 1, '#c9a86a');
    P.r(g, 365, 98, 9, 1, '#c9a86a');
    P.r(g, 372, 84, 5, 2, C.aqua);
    P.r(g, 430, 54, 5, 2, C.pink2);
    P.px(g, 351, 27, 'rgba(20,10,40,.3)');
    P.px(g, 411, 49, 'rgba(20,10,40,.3)');
    P.px(g, 453, 59, 'rgba(20,10,40,.3)');

    /* 墙面 Y2K 星芒加密 */
    P.sparkle(g, 306, 58, 3, C.pink2, '#fff');
    P.sparkle(g, 470, 84, 2, C.butter, '#fff');
    P.sparkle(g, 358, 66, 2, C.lilac, '#fff');
    P.sparkle(g, 300, 150, 2, C.aqua, '#fff');
    P.sparkle(g, 330, 120, 2, C.cream, '#fff');
    P.sparkle(g, 452, 150, 2, C.pink, '#fff');
    P.sparkle(g, 316, 96, 2, C.butter, '#fff');
    P.sparkle(g, 420, 118, 2, C.lilac, '#fff');

    P.r(g, 327, 101, 36, 1, 'rgba(20,10,40,.2)');

    /* 更多 Y2K 星芒：画框 / 电脑边框 */
    P.sparkle(g, 328, 30, 2, C.pink2, '#fff');
    P.sparkle(g, 418, 50, 2, C.butter, '#fff');
    P.sparkle(g, 470, 110, 2, C.mint, '#fff');
    P.sparkle(g, 360, 152, 2, C.lilac, '#fff');
    P.sparkle(g, 458, 152, 2, C.pink, '#fff');

    /* 胶带小贴 + 墙面像素小花，丰富千禧年细节 */
    P.r(g, 320, 24, 6, 3, C.pink2);
    P.r(g, 400, 46, 6, 3, C.aqua);
    P.r(g, 442, 102, 6, 3, C.butter);
    P.px(g, 312, 140, C.mint); P.px(g, 314, 140, C.mint); P.px(g, 313, 138, C.mint);
    P.px(g, 480, 130, C.pink2); P.px(g, 482, 130, C.pink2); P.px(g, 481, 128, C.pink2);
  }

  function star(g, cx, cy, r, color) {
    S.poly(g, S.starPts(cx, cy, r, r * 0.45), color);
  }

  /* 前景棕榈叶：贴画面边角入镜，拉开前后层次，避开交互物 */
  function palmFrond(g, bx, by, ang, len, col) {
    var spread = [-0.45, -0.22, 0, 0.22, 0.45];
    for (var i = 0; i < spread.length; i++) {
      var a = ang + spread[i];
      var L = len * (i === 2 ? 1 : 0.8);
      var tx = bx + Math.cos(a) * L;
      var ty = by + Math.sin(a) * L;
      var perp = a + Math.PI / 2;
      var w = i === 2 ? 4 : 3;
      var pts = [
        [bx + Math.cos(perp) * w, by + Math.sin(perp) * w],
        [tx + Math.cos(perp) * 1, ty + Math.sin(perp) * 1],
        [tx - Math.cos(perp) * 1, ty - Math.sin(perp) * 1],
        [bx - Math.cos(perp) * w, by - Math.sin(perp) * w]
      ];
      S.poly(g, pts, col);
    }
    P.line(g, bx, by, bx + Math.cos(ang) * len * 0.5, by + Math.sin(ang) * len * 0.5, '#245c46');
  }

  function foreground(g) {
    /* 左下角：四瓣自底边伸入，下部叶片更大，沿左边缘不压交互物 */
    palmFrond(g, 1, 299, -Math.PI / 2 - 0.16, 62, '#2f6f5e');
    palmFrond(g, 1, 299, -Math.PI / 2 + 0.08, 54, '#3d8f78');
    palmFrond(g, 1, 299, -Math.PI / 2 + 0.34, 42, '#4aa88c');
    palmFrond(g, 1, 299, -Math.PI / 2 + 0.58, 30, '#5cbfa0');
    /* 右上角：三瓣自顶边垂入 */
    palmFrond(g, 479, 1, Math.PI / 2 + 0.34, 50, '#2f6f5e');
    palmFrond(g, 479, 1, Math.PI / 2 + 0.10, 40, '#3d8f78');
    palmFrond(g, 479, 1, Math.PI / 2 - 0.12, 30, '#4aa88c');
    /* 右下角：三瓣自底边伸入，下部加大 */
    palmFrond(g, 479, 299, -Math.PI / 2 - 0.32, 46, '#3d8f78');
    palmFrond(g, 479, 299, -Math.PI / 2 - 0.10, 54, '#2f6f5e');
    palmFrond(g, 479, 299, -Math.PI / 2 + 0.14, 36, '#4aa88c');
  }

  function screenRect() { return { x: 345, y: 149, w: 74, h: 48 }; }

  function paintScene(canvas) {
    mainCanvas = canvas;
    var g = P.ctx(canvas);
    var W = canvas.width, H = canvas.height;
    g.clearRect(0, 0, W, H);

    var pal = palette(state.hour);
    var wallTop = pal.day ? '#3a3158' : '#2b2149';
    P.bands(g, 0, 0, W, 208, [wallTop, '#322652', '#392a59', '#413063', '#4a3768', '#523d70']);
    for (var y = 8; y < 200; y += 14) {
      for (var x = 8; x < W; x += 16) {
        if ((x + y) % 3 === 0) P.r(g, x, y, 1, 1, '#5d4880');
        else P.r(g, x + 2, y + 3, 1, 1, '#4e3d74');
      }
    }

    var cool = g.createRadialGradient(160, 110, 30, 160, 120, 250);
    if (pal.day) {
      cool.addColorStop(0, 'rgba(150,225,255,.28)');
      cool.addColorStop(0.45, 'rgba(150,200,255,.12)');
      cool.addColorStop(1, 'rgba(120,160,255,0)');
    } else {
      cool.addColorStop(0, 'rgba(150,225,255,.22)');
      cool.addColorStop(0.45, 'rgba(150,200,255,.10)');
      cool.addColorStop(1, 'rgba(120,160,255,0)');
    }
    g.fillStyle = cool;
    g.fillRect(0, 0, W, 208);

    P.r(g, 14, 12, 296, 186, '#fff6e9');
    P.r(g, 14, 12, 296, 3, '#ffffff');
    P.r(g, 18, 16, 288, 178, '#3a2b5c');
    windowView(g);
    /* 玻璃左上角斜向半透反光 */
    S.poly(g, [[24, 18], [72, 18], [46, 72], [20, 62]], 'rgba(255,253,246,.07)');
    S.poly(g, [[124, 18], [142, 18], [112, 58], [98, 52]], 'rgba(255,253,246,.05)');
    P.r(g, 14, 190, 296, 2, '#d9c0a6');

    curtains(g);
    sill(g);
    wallDecor(g);
    stringLights(g);

    desk(g);
    frontHangings(g);

    /* 小猫由 DOM 热点承载（可点击喵叫），右下角地毯边的卧姿投影 */
    P.ellipse(g, 410, 291, 15, 3, 'rgba(120,70,40,.24)');

    deskDecor(g);
    rug(g);
    foreground(g);

    var vig = g.createRadialGradient(W / 2, H * 0.42, 120, W / 2, H * 0.42, 340);
    vig.addColorStop(0, 'rgba(15,8,30,0)');
    vig.addColorStop(1, 'rgba(15,8,30,.34)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
  }

  /* ---------------- 动效层 ---------------- */
  var fxCanvas = null, fxG = null, rafId = 0, lastTs = 0;
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var gulls = [], meteors = [], foam = [], fishes = [], dust = [];
  var gullTimer = 5, meteorTimer = 10;
  var fxTime = 0;

  (function initDust() {
    var r = P.rng(41);
    for (var i = 0; i < 14; i++) {
      dust.push({
        x: 24 + r() * 432,
        y: 212 + r() * 72,
        vx: (r() - 0.5) * 6,
        vy: -(2 + r() * 4),
        ph: r() * 6,
        col: [C.butter, C.aqua, C.pink2, C.mint][i % 4]
      });
    }
  })();

  (function initFoam() {
    var r = P.rng(77);
    for (var row = 0; row < 3; row++) {
      for (var i = 0; i < 9; i++) {
        foam.push({
          x: 18 + r() * 288,
          y: 126 + row * 5 + Math.round(r() * 2),
          w: 4 + Math.round(r() * 5),
          v: (row % 2 ? -1 : 1) * (5 + r() * 5),
          a: 0.35 + r() * 0.3
        });
      }
    }
  })();

  var FISH_COLORS = [C.aqua, C.pink, C.butter, C.lilac];

  function spawnGull() {
    var dir = Math.random() > 0.5 ? 1 : -1;
    gulls.push({ x: dir > 0 ? 12 : 310, y: 30 + Math.random() * 42, vx: dir * (24 + Math.random() * 14), phase: Math.random() * 6 });
  }
  function spawnMeteor() {
    meteors.push({ x: 228 + Math.random() * 70, y: 18 + Math.random() * 24, vx: -(96 + Math.random() * 30), vy: 56 + Math.random() * 20, life: 1.15, maxLife: 1.15 });
  }

  /* 点击海面：跳出不同颜色的小鱼 */
  function spawnFish(x) {
    var n = 1 + Math.floor(Math.random() * 2);
    for (var i = 0; i < n; i++) {
      fishes.push({
        x: clampArt(x + (Math.random() * 40 - 20), 30, 290),
        y: 150,
        vy: -(58 + Math.random() * 26),
        vx: (Math.random() * 2 - 1) * 18,
        color: FISH_COLORS[Math.floor(Math.random() * FISH_COLORS.length)],
        t: 0,
        splash: []
      });
    }
  }
  function clampArt(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function drawGull(g, x, y, frame) {
    var col = '#fff6e9';
    var ix = Math.round(x), iy = Math.round(y);
    P.r(g, ix + 3, iy, 2, 1, col);
    if (frame) {
      P.px(g, ix + 1, iy + 2, col); P.px(g, ix + 2, iy + 1, col);
      P.px(g, ix + 6, iy + 2, col); P.px(g, ix + 5, iy + 1, col);
    } else {
      P.px(g, ix + 1, iy - 1, col); P.px(g, ix + 2, iy, col);
      P.px(g, ix + 6, iy - 1, col); P.px(g, ix + 5, iy, col);
    }
  }

  function drawMeteor(g, m) {
    var fade = Math.max(0, m.life / m.maxLife);
    var hx = Math.round(m.x), hy = Math.round(m.y);
    P.r(g, hx - 3, hy - 3, 7, 7, 'rgba(185,163,255,' + (fade * 0.45).toFixed(2) + ')');
    P.r(g, hx - 1, hy - 1, 3, 3, 'rgba(255,253,246,' + fade.toFixed(2) + ')');
    P.px(g, hx, hy, '#ffffff');
    for (var k = 1; k <= 13; k++) {
      var tx = m.x - m.vx * k * 0.022;
      var ty = m.y - m.vy * k * 0.022;
      var a = fade * (1 - k / 14);
      var col = k <= 3 ? 'rgba(255,253,246,' : 'rgba(185,163,255,';
      P.px(g, Math.round(tx), Math.round(ty), col + a.toFixed(2) + ')');
    }
  }

  function drawFoam(g, t) {
    for (var i = 0; i < foam.length; i++) {
      var f = foam[i];
      var sway = Math.sin(t * 0.9 + f.y) * 3;
      P.r(g, Math.round(f.x + sway), f.y, f.w, 1, 'rgba(255,253,246,' + f.a.toFixed(2) + ')');
    }
  }

  function drawCurtains(g, t) {
    var sides = [
      { sx: 6, w: state.curtainL },
      { sx: 306 - state.curtainR, w: state.curtainR }
    ];
    for (var s = 0; s < sides.length; s++) {
      var sx = sides[s].sx, w = sides[s].w;
      for (var x = 0; x < w; x++) {
        var off = Math.round(Math.sin(t * 1.8 + x * 0.55) * 11);
        var a = 0.10 + 0.20 * Math.abs(Math.sin(x * 0.9));
        g.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')';
        g.fillRect(sx + x + off, 9, 2, 184);
      }
      for (var hx = 0; hx < w; hx += 4) {
        var hoff = Math.round(Math.sin(t * 1.8 + hx * 0.55) * 10);
        var hemY = 190 + Math.round(Math.sin(t * 1.8 + hx * 0.22) * 5);
        g.fillStyle = 'rgba(255,255,255,.24)';
        g.fillRect(sx + hx + hoff, hemY, 4, 2);
      }
    }
  }

  function drawFish(g, f) {
    var x = Math.round(f.x), y = Math.round(f.y);
    var tailDir = f.vx >= 0 ? 1 : -1;
    P.ellipse(g, x, y, 4, 3, f.color);
    S.poly(g, [[x - tailDir * 4, y], [x - tailDir * 8, y - 3], [x - tailDir * 8, y + 3]], f.color);
    P.px(g, x + tailDir * 2, y - 1, C.ink);
    P.r(g, x - 1, y - 3, 2, 1, '#fffdf6');
    for (var i = 0; i < f.splash.length; i++) {
      var sp = f.splash[i];
      P.px(g, sp.x, sp.y, 'rgba(255,253,246,.9)');
    }
  }

  /* 灯串：柔和循环发光 */
  function drawStringGlow(g, t) {
    for (var i = 0; i < WALL_BULBS.length; i++) {
      var bx = WALL_BULBS[i];
      var tt = (bx - 312) / 166;
      var by = 14 + tt * 6 + Math.sin(tt * Math.PI) * 12 + 2;
      var pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.3);
      g.fillStyle = 'rgba(255,210,122,' + (0.14 + pulse * 0.22).toFixed(2) + ')';
      g.beginPath();
      g.arc(bx, by + 2, 3 + pulse * 2.4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,246,201,' + (0.45 + pulse * 0.5).toFixed(2) + ')';
      g.fillRect(bx - 1, by, 3, 3);
    }
    for (var j = 0; j < WIN_BULBS.length; j++) {
      var nx = WIN_BULBS[j];
      var nt = (nx - 20) / 280;
      var ny = 22 + Math.sin(nt * Math.PI) * 5 + 1;
      var np = 0.5 + 0.5 * Math.sin(t * 2.6 + j * 1.1);
      g.fillStyle = 'rgba(255,214,150,' + (0.20 + np * 0.30).toFixed(2) + ')';
      g.beginPath();
      g.arc(nx, ny + 1, 3 + np * 2.2, 0, Math.PI * 2);
      g.fill();
    }
  }

  /* XP 桌面：蓝天绿地壁纸 + 整齐文件图标 + 闪烁选中光标 */
  function drawScreensaver(g, t) {
    var r = screenRect();
    g.save();
    g.beginPath();
    g.rect(r.x, r.y, r.w, r.h);
    g.clip();

    /* 蓝天色带 */
    var sky = ['#5fa8e6', '#83c2f0', '#aedcf7', '#d8f0ff'];
    for (var sy = 0; sy < sky.length; sy++) {
      P.r(g, r.x, r.y + sy * Math.round(r.h / 4), r.w, Math.ceil(r.h / 4) + 1, sky[sy]);
    }
    /* 一朵像素云 */
    P.r(g, r.x + 34, r.y + 7, 16, 3, 'rgba(255,255,255,.9)');
    P.r(g, r.x + 38, r.y + 5, 8, 2, 'rgba(255,255,255,.9)');
    /* 绿地丘陵 */
    P.ellipse(g, r.x + 22, r.y + r.h + 6, 30, 10, '#79c466');
    P.ellipse(g, r.x + 58, r.y + r.h + 7, 26, 9, '#5aa85a');

    /* 三个桌面图标（文件夹 / 记事本 / 信封） */
    var icons = [
      { x: r.x + 5, y: r.y + 6,  body: C.butter, top: '#ffe9b0', kind: 'folder' },
      { x: r.x + 5, y: r.y + 18, body: '#fff6e9', top: C.aqua,   kind: 'note' },
      { x: r.x + 5, y: r.y + 30, body: C.pink2,   top: C.pink,   kind: 'mail' }
    ];
    icons.forEach(function (ic) {
      P.r(g, ic.x, ic.y, 8, 6, ic.body);
      P.r(g, ic.x, ic.y, 8, 2, ic.top);
      P.r(g, ic.x + 1, ic.y + 3, 6, 1, 'rgba(36,26,61,.18)');
      /* 图标下的像素标签条 */
      P.r(g, ic.x - 1, ic.y + 7, 10, 2, 'rgba(255,255,255,.85)');
    });

    /* 选中高亮 + 节奏闪烁的箭头光标 */
    var blink = Math.sin(t * 4) > 0;
    P.r(g, icons[0].x - 2, icons[0].y - 2, 12, 10, 'rgba(255,255,255,.28)');
    if (blink) {
      P.r(g, icons[0].x + 10, icons[0].y + 1, 2, 4, '#fffdf6');
      P.r(g, icons[0].x + 10, icons[0].y + 1, 2, 1, C.ink);
    }
    g.restore();
  }

  /* 收音机音符：常显轻跳提示可交互，开启后更亮更欢 */
  function drawRadioNotes(g, t) {
    var on = state.radioOn;
    var cols = [C.pink3, C.aqua, C.butter];
    var notes = [
      { x: 218, y: 152, ph: 0 },
      { x: 231, y: 146, ph: 1.6 },
      { x: 243, y: 153, ph: 3.1 }
    ];
    var a = on ? 0.95 : 0.6;
    var speed = on ? 3.2 : 1.6;
    for (var i = 0; i < notes.length; i++) {
      var n = notes[i];
      var bob = Math.round(Math.sin(t * speed + n.ph) * 3);
      var nx = n.x, ny = n.y + bob;
      g.globalAlpha = a;
      P.circle(g, nx, ny, 2, cols[i]);
      P.r(g, nx, ny - 5, 1, 6, cols[i]);
      P.r(g, nx + 1, ny - 5, 2, 1, cols[i]);
    }
    g.globalAlpha = 1;
  }

  /* 全屋漂浮的 Y2K 星芒 */
  var TW = [
    [306, 58], [470, 84], [358, 66], [300, 150], [330, 120],
    [452, 150], [316, 96], [420, 118], [384, 84], [300, 30],
    [486, 40], [330, 170], [430, 200], [292, 120], [458, 176],
    [372, 36], [296, 78], [400, 190]
  ];
  function drawTwinkle(g, t) {
    for (var i = 0; i < TW.length; i++) {
      var a = 0.2 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 0.9));
      var col = [C.pink2, C.butter, C.lilac, C.aqua, C.cream][i % 5];
      g.fillStyle = col;
      g.globalAlpha = a.toFixed(2);
      g.fillRect(TW[i][0] - 1, TW[i][1], 3, 1);
      g.fillRect(TW[i][0], TW[i][1] - 1, 1, 3);
    }
    g.globalAlpha = 1;
  }

  /* 桌面漂浮的萤火小粉尘 */
  function drawDust(g, t) {
    for (var i = 0; i < dust.length; i++) {
      var d = dust[i];
      var a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.2 + d.ph));
      g.globalAlpha = a.toFixed(2);
      P.r(g, Math.round(d.x) - 1, Math.round(d.y) - 1, 3, 3, d.col);
      P.px(g, Math.round(d.x), Math.round(d.y), '#fffdf6');
    }
    g.globalAlpha = 1;
  }

  /* 夜空星星：固定点位循环明暗闪烁 */
  var SKY_STARS = [
    [34, 34], [52, 58], [76, 28], [94, 66], [120, 40], [146, 52],
    [168, 30], [190, 58], [214, 36], [236, 50], [262, 30], [284, 62],
    [44, 82], [158, 74], [228, 72]
  ];
  function drawSkyTwinkle(g, t) {
    for (var i = 0; i < SKY_STARS.length; i++) {
      var tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
      g.globalAlpha = tw.toFixed(2);
      P.px(g, SKY_STARS[i][0], SKY_STARS[i][1], i % 3 ? C.cream : C.lilac);
    }
    g.globalAlpha = 1;
  }

  /* 水面第二层细波光：缓慢横向漂移 */
  var shimmer = [];
  (function () {
    var r = P.rng(91);
    for (var i = 0; i < 14; i++) {
      shimmer.push({
        x: 18 + r() * 288,
        y: 112 + Math.floor(r() * 58),
        w: 3 + Math.floor(r() * 6),
        v: (r() > 0.5 ? 1 : -1) * (3 + r() * 4),
        a: 0.12 + r() * 0.15
      });
    }
  })();
  function drawShimmer(g, t) {
    for (var i = 0; i < shimmer.length; i++) {
      var s = shimmer[i];
      var xx = ((s.x + t * s.v) % 288 + 288) % 288 + 18;
      P.r(g, Math.round(xx), s.y, s.w, 1, 'rgba(255,253,246,' + s.a.toFixed(2) + ')');
    }
  }

  /* 灯塔光束：双向扫掠，仅夜晚可见 */
  function drawLighthouseBeam(g, t) {
    var pal = palette(state.hour);
    if (pal.day) return;
    var lx = 258, ly = 104;
    var ang = t * 1.1, spread = 0.18;
    for (var s = 0; s < 2; s++) {
      var a = ang + s * Math.PI;
      var pts = [
        [lx, ly],
        [lx + Math.cos(a - spread) * 22, ly + Math.sin(a - spread) * 9],
        [lx + Math.cos(a + spread) * 22, ly + Math.sin(a + spread) * 9]
      ];
      S.poly(g, pts, 'rgba(255,243,207,.20)');
    }
    P.circle(g, lx, ly, 2.5, 'rgba(255,243,207,.9)');
  }

  /* 屏幕冷光晕 + 桌面暖光漫反射，烘托层次 */
  function drawScreenGlow(g) {
    var r = screenRect();
    var grd = g.createRadialGradient(r.x + r.w / 2, r.y + r.h / 2, 6, r.x + r.w / 2, r.y + r.h / 2, 60);
    grd.addColorStop(0, 'rgba(111,217,245,.18)');
    grd.addColorStop(1, 'rgba(111,217,245,0)');
    g.fillStyle = grd;
    g.fillRect(r.x - 20, r.y - 20, r.w + 40, r.h + 40);
    /* 蓝光溢到键盘与右侧墙面 */
    g.fillStyle = 'rgba(111,217,245,.10)';
    g.fillRect(356, 216, 92, 12);
    g.fillRect(358, 225, 78, 5);
    g.fillRect(452, 150, 16, 62);
    g.fillStyle = 'rgba(111,217,245,.06)';
    g.fillRect(350, 150, 18, 70);
    var dg = g.createRadialGradient(398, 228, 4, 398, 228, 46);
    dg.addColorStop(0, 'rgba(255,210,122,.14)');
    dg.addColorStop(1, 'rgba(255,210,122,0)');
    g.fillStyle = dg;
    g.fillRect(350, 214, 96, 24);
  }
  function updateFx(dt) {
    fxTime += dt;
    if (reduced) return;
    gullTimer -= dt; meteorTimer -= dt;
    if (gullTimer <= 0) { spawnGull(); gullTimer = 7 + Math.random() * 8; }
    if (meteorTimer <= 0) { spawnMeteor(); meteorTimer = 10 + Math.random() * 8; }
    var i;
    for (i = gulls.length - 1; i >= 0; i--) {
      var gl = gulls[i];
      gl.x += gl.vx * dt;
      if (gl.x < 6 || gl.x > 316) gulls.splice(i, 1);
    }
    for (i = meteors.length - 1; i >= 0; i--) {
      var mt = meteors[i];
      mt.x += mt.vx * dt; mt.y += mt.vy * dt; mt.life -= dt;
      if (mt.life <= 0 || mt.y > 100) meteors.splice(i, 1);
    }
    for (i = 0; i < foam.length; i++) {
      var f = foam[i];
      f.x += f.v * dt;
      if (f.x < 14) f.x = 300;
      if (f.x > 302) f.x = 16;
    }
    for (i = 0; i < dust.length; i++) {
      var ds = dust[i];
      ds.x += ds.vx * dt;
      ds.y += ds.vy * dt;
      if (ds.y < 208) { ds.y = 286; ds.x = 24 + Math.random() * 432; }
      if (ds.x < 16) ds.x = 460;
      if (ds.x > 464) ds.x = 20;
    }
    for (i = fishes.length - 1; i >= 0; i--) {
      var fs = fishes[i];
      fs.t += dt;
      fs.vy += 120 * dt;
      fs.x += fs.vx * dt;
      fs.y += fs.vy * dt;
      for (var s = 0; s < fs.splash.length; s++) {
        fs.splash[s].y += 22 * dt;
        fs.splash[s].x += fs.splash[s].vx * dt;
      }
      if (fs.y >= 150 && fs.vy > 0) {
        fs.splash = [{ x: fs.x - 3, y: 149, vx: -8 }, { x: fs.x + 3, y: 149, vx: 8 }, { x: fs.x, y: 148, vx: 0 }];
        fishes.splice(i, 1);
      }
    }
  }

  function drawFx() {
    if (!fxG) return;
    fxG.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    fxG.save();
    fxG.beginPath();
    fxG.rect(18, 16, 288, 178);
    fxG.clip();
    var frame = Math.floor(performance.now() / 180) % 2;
    for (var i = 0; i < gulls.length; i++) drawGull(fxG, gulls[i].x, gulls[i].y, frame);
    for (i = 0; i < meteors.length; i++) drawMeteor(fxG, meteors[i]);
    drawFoam(fxG, fxTime);
    drawShimmer(fxG, fxTime);
    drawSkyTwinkle(fxG, fxTime);
    drawLighthouseBeam(fxG, fxTime);
    for (i = 0; i < fishes.length; i++) drawFish(fxG, fishes[i]);
    fxG.restore();
    if (!reduced) {
      drawCurtains(fxG, fxTime);
      drawStringGlow(fxG, fxTime);
      drawScreensaver(fxG, fxTime);
      drawTwinkle(fxG, fxTime);
      drawDust(fxG, fxTime);
      drawRadioNotes(fxG, fxTime);
      drawScreenGlow(fxG);
    }
  }

  function loop(ts) {
    var dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    updateFx(dt);
    drawFx();
    rafId = requestAnimationFrame(loop);
  }

  function attachFx(canvas) {
    fxCanvas = canvas;
    fxG = P.ctx(canvas);
    if (!reduced) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    } else {
      drawFx();
    }
  }

  function repaint() { if (mainCanvas) paintScene(mainCanvas); }

  function toggleRadio() {
    state.radioOn = window.Radio ? window.Radio.toggle() : !state.radioOn;
    repaint();
    return state.radioOn;
  }

  function setHour(h) {
    state.hour = ((h % 24) + 24) % 24;
    repaint();
  }
  function getHour() { return state.hour; }
  function clockPos() { return { x: 262, y: 184, r: 14 }; }
  function radioPos() { return { x: 214, y: 170, w: 34, h: 26 }; }
  function seaArea() { return { x: 18, y: 116, w: 288, h: 66 }; }

  function setCurtain(side, w) {
    w = Math.max(12, Math.min(96, Math.round(w)));
    if (side === 'L') state.curtainL = w;
    else state.curtainR = w;
    repaint();
  }
  function curtainSize(side) { return side === 'L' ? state.curtainL : state.curtainR; }

  return {
    paintScene: paintScene,
    attachFx: attachFx,
    toggleRadio: toggleRadio,
    setHour: setHour,
    getHour: getHour,
    clockPos: clockPos,
    radioPos: radioPos,
    seaArea: seaArea,
    setCurtain: setCurtain,
    curtainSize: curtainSize,
    spawnFish: spawnFish,
    PHOTO_FRAMES: PHOTO_FRAMES
  };
})();

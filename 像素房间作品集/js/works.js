/* =========================================================
   works.js — 四张“作品”也是代码画的像素画
   ========================================================= */
window.WORKS = (function () {
  'use strict';
  var P = window.PX;
  var S = window.SPR;
  var C = S.C;
  var W = 200, H = 133;
  var cache = {};

  function palm(g, x, y, h, trunk, leaf, leaf2) {
    for (var i = 0; i < h; i++) {
      var t = i / h;
      P.r(g, x + Math.round(5 * t * t), y - i, 4 - Math.round(t * 1.4), 1, i % 5 === 0 ? '#8a5c3a' : trunk);
    }
    var tx = x + 5, ty = y - h;
    var dirs = [[-16, -2, 16], [-12, -8, 14], [-3, -11, 12], [7, -9, 13], [15, -4, 12], [12, 2, 10]];
    for (var d = 0; d < dirs.length; d++) {
      var dd = dirs[d];
      S.poly(g, [
        [tx, ty],
        [tx + dd[0] * 0.45, ty + dd[1] * 0.7 - 2],
        [tx + dd[0], ty + dd[1]],
        [tx + dd[0] * 0.55, ty + dd[1] + 3]
      ], d % 2 === 0 ? leaf : leaf2);
    }
    P.r(g, tx - 2, ty - 1, 4, 3, leaf2);
    P.r(g, tx - 1, ty, 2, 1, '#c8ffe8');
  }

  function waveLines(g, x, y, w, h, col, rand, count) {
    for (var i = 0; i < count; i++) {
      P.r(g, x + Math.floor(rand() * (w - 10)) + 3, y + Math.floor(rand() * h), 4 + Math.floor(rand() * 7), 1, col);
    }
  }

  /* ---------- 1. 夜色泳池 ---------- */
  function pool(g) {
    P.bands(g, 0, 0, W, 64, ['#2b2149', '#3d2a6b', '#5b3a86', '#8a4f9e', '#c268ad', '#ef8fbb', '#ffc2dd'], true);
    var rand = P.rng(3);
    for (var i = 0; i < 34; i++) {
      P.r(g, Math.floor(rand() * W), Math.floor(rand() * 50), rand() > .7 ? 2 : 1, 1, C.cream);
    }
    P.sparkle(g, 150, 16, 5, C.cream, '#fff');
    P.sparkle(g, 62, 26, 4, C.pink2, '#fff');
    P.circle(g, 178, 26, 8, '#fff3cf');
    P.r(g, 174, 22, 3, 3, '#ffe0a6');

    /* 海 */
    P.bands(g, 0, 64, W, 26, ['#8fe9ff', '#6fd9f5', '#4ec4ea', '#3badd9'], true);
    P.r(g, 0, 63, W, 2, '#fff6e9');
    waveLines(g, 0, 66, W, 22, 'rgba(255,253,246,.9)', rand, 22);
    P.ellipse(g, 40, 66, 22, 4, '#3f7a9e');

    /* 露台 */
    P.r(g, 0, 90, W, 43, '#fff3e2');
    P.r(g, 0, 90, W, 2, '#ffffff');
    for (var tx = 0; tx < W; tx += 26) P.r(g, tx, 90, 1, 43, '#f0d8c0');
    for (var ty = 96; ty < H; ty += 13) P.r(g, 0, ty, W, 1, '#f0d8c0');

    /* 泳池 */
    P.r(g, 28, 100, 148, 33, '#fffdf6');
    P.r(g, 30, 102, 144, 29, '#4ec4ea');
    P.r(g, 30, 102, 144, 3, '#bff2ff');
    for (var px = 44; px < 174; px += 22) P.r(g, px, 102, 1, 29, '#8fe9ff');
    for (var py = 112; py < 131; py += 10) P.r(g, 30, py, 144, 1, '#8fe9ff');
    waveLines(g, 32, 105, 140, 24, 'rgba(255,255,255,.8)', rand, 16);
    P.r(g, 30, 131, 144, 1, '#2d95c6');

    /* 火烈鸟救生圈 */
    P.ring(g, 78, 116, 13, 5, C.pink);
    P.ring(g, 78, 116, 13, 2, C.pink2);
    P.r(g, 60, 112, 4, 6, C.pink3);
    P.circle(g, 59, 110, 4, C.pink3);
    P.r(g, 56, 108, 2, 2, C.cream);
    P.r(g, 57, 109, 1, 1, C.ink);

    /* 小桌 + 阳伞 */
    P.r(g, 158, 92, 2, 20, '#fffdf6');
    P.r(g, 150, 90, 18, 4, C.mint);
    P.r(g, 150, 90, 18, 1, '#c8ffe8');
    P.r(g, 152, 86, 1, 6, '#fffdf6');
    P.r(g, 166, 86, 1, 6, '#fffdf6');

    /* 棕榈 */
    palm(g, 4, 104, 52, '#a9714a', '#4fae7a', '#6ecb95');
    palm(g, 186, 100, 34, '#a9714a', '#4fae7a', '#6ecb95');

    for (var s = 0; s < 8; s++) {
      P.sparkle(g, 10 + Math.floor(rand() * 180), 40 + Math.floor(rand() * 84), 2 + Math.floor(rand() * 2), C.cream, '#fff');
    }
  }

  /* ---------- 2. 草莓奶油 ---------- */
  function strawberry(g, cx, cy, r) {
    P.circle(g, cx, cy, r, C.red);
    P.ellipse(g, cx, cy + 1, r, Math.round(r * 0.92), C.red);
    P.r(g, cx - r + 2, cy - 2, 2, 3, '#ff8fa0');
    var seeds = [[-3, -3], [2, -4], [-1, 2], [3, 3], [-4, 4], [0, -1]];
    for (var i = 0; i < seeds.length; i++) {
      P.r(g, cx + seeds[i][0], cy + seeds[i][1], 1, 1, '#ffe9a8');
    }
    S.poly(g, [[cx - 4, cy - r], [cx + 4, cy - r], [cx, cy - r - 5]], '#4fae7a');
    P.r(g, cx, cy - r - 6, 2, 3, '#4fae7a');
  }

  function swirl(g, cx, cy, r, c1, c2) {
    P.circle(g, cx, cy, r, c1);
    for (var a = 0; a < 3; a++) {
      P.ring(g, cx, cy, r - a * 3, 2, c2);
    }
  }

  function cream(g) {
    P.r(g, 0, 0, W, H, '#c9dcff');
    P.r(g, 3, 3, W - 6, H - 6, '#eef4ff');
    P.r(g, 3, 3, W - 6, 3, '#ffffff');
    P.r(g, 3, H - 9, W - 6, 6, '#dbe7ff');

    /* 奶油卷 */
    P.r(g, 0, 62, 96, 71, '#fffdf6');
    for (var i = 0; i < 5; i++) {
      P.circle(g, 24 + i * 4, 74 + i * 11, 18 - i * 1.5, i % 2 ? '#efe0cc' : '#fffdf6');
      P.circle(g, 40 + i * 6, 78 + i * 10, 12, '#efe0cc');
    }
    P.r(g, 0, 62, 96, 3, '#ffffff');

    /* 蛋糕主角 */
    P.circle(g, 118, 78, 36, '#ffe0a6');
    P.circle(g, 118, 74, 32, '#d9a273');
    P.circle(g, 118, 72, 28, '#e8bb84');
    P.circle(g, 110, 64, 9, '#c98a5e');
    P.circle(g, 110, 63, 6, '#b07a4c');
    P.r(g, 84, 96, 68, 12, '#ffd27a');
    P.r(g, 84, 96, 68, 3, '#ffe9b0');

    /* 左下粉色奶油 */
    swirl(g, 52, 118, 22, C.pink2, C.pink);
    swirl(g, 30, 104, 14, '#fffdf6', '#efe0cc');

    /* 草莓 */
    strawberry(g, 40, 26, 15);
    strawberry(g, 172, 88, 12);
    strawberry(g, 74, 112, 9);
    strawberry(g, 150, 118, 8);

    /* 橙子瓣 */
    S.poly(g, [[124, 26], [142, 20], [142, 38], [124, 40]], '#ffb03a');
    P.r(g, 126, 24, 15, 2, '#ffd27a');
    P.r(g, 132, 26, 1, 12, '#ffe9b0');

    for (var s = 0; s < 7; s++) {
      P.sparkle(g, 12 + Math.floor(P.rng(11 + s)() * 180), 12 + Math.floor(P.rng(31 + s)() * 110), 2 + (s % 2), C.cream, '#fff');
    }
  }

  /* ---------- 3. 海边树屋 ---------- */
  function tree(g) {
    P.bands(g, 0, 0, W, 96, ['#8fe9ff', '#a9f2f7', '#c8fbf1', '#e7fff5'], true);
    var rand = P.rng(5);
    /* 太阳光 */
    for (var i = 0; i < 10; i++) {
      S.poly(g, [[26, 10], [26 + 90 + i * 8, 96], [26 + 78 + i * 8, 96]], 'rgba(255,253,246,.18)');
    }
    P.circle(g, 26, 12, 9, '#fff3cf');
    P.sparkle(g, 26, 12, 6, '#fff9e8', '#fff');

    /* 彩虹 */
    S.halfRing(g, 96, 88, 52, 5, '#ff9ecb');
    S.halfRing(g, 96, 88, 47, 4, '#ffd27a');
    S.halfRing(g, 96, 88, 43, 4, '#8fe9cb');
    S.halfRing(g, 96, 88, 39, 4, '#6fd9f5');

    /* 海 */
    P.bands(g, 0, 96, W, 22, ['#6fd9f5', '#4ec4ea', '#3badd9'], true);
    P.r(g, 0, 95, W, 2, '#fffdf6');
    waveLines(g, 0, 98, W, 18, 'rgba(255,253,246,.9)', rand, 20);
    /* 沙 */
    P.r(g, 0, 118, W, 15, '#fff3e2');
    P.r(g, 0, 118, W, 2, '#fffdf6');
    for (var d = 0; d < 26; d++) P.r(g, Math.floor(rand() * W), 122 + Math.floor(rand() * 10), 1, 1, '#f0d8c0');

    /* 大树 */
    P.r(g, 118, 40, 12, 82, '#a9714a');
    P.r(g, 119, 40, 3, 82, '#c98a5e');
    P.r(g, 128, 40, 2, 82, '#8a5c3a');
    for (var r2 = 0; r2 < 5; r2++) {
      P.line(g, 124, 46 + r2 * 14, 112 + r2 * 2, 58 + r2 * 14, '#8a5c3a');
    }
    P.circle(g, 124, 34, 24, '#4fae7a');
    P.circle(g, 108, 30, 14, '#6ecb95');
    P.circle(g, 142, 30, 14, '#6ecb95');
    P.circle(g, 124, 22, 12, '#8fe9cb');
    P.r(g, 112, 22, 6, 3, '#c8ffe8');
    P.r(g, 134, 18, 5, 2, '#c8ffe8');

    /* 秋千 */
    P.r(g, 138, 44, 1, 34, '#fffdf6');
    P.r(g, 152, 44, 1, 34, '#fffdf6');
    P.r(g, 136, 78, 19, 4, '#c98a5e');
    P.r(g, 136, 78, 19, 1, '#ffe6c9');

    /* 树上的心 */
    P.circle(g, 158, 22, 3, C.pink);
    P.circle(g, 164, 22, 3, C.pink);
    S.poly(g, [[155, 22], [167, 22], [161, 31]], C.pink);

    /* 小箱子 */
    P.r(g, 86, 112, 14, 8, '#ff9ecb');
    P.r(g, 86, 112, 14, 2, '#ffd0e6');
    P.r(g, 92, 112, 2, 8, '#ff5fa6');

    for (var s = 0; s < 6; s++) {
      P.sparkle(g, 8 + Math.floor(rand() * 184), 8 + Math.floor(rand() * 100), 2 + (s % 2), C.cream, '#fff');
    }
  }

  /* ---------- 4. 蓝窗房间 ---------- */
  function windowArch(g, x, y, w, h, col1, col2) {
    P.r(g, x, y + 8, w, h - 8, col1);
    for (var i = 0; i < w; i++) {
      var k = (i - w / 2) / (w / 2);
      var top = 8 - Math.round(8 * Math.sqrt(Math.max(0, 1 - k * k)));
      P.r(g, x + i, y + top, 1, h - top, col1);
    }
    P.r(g, x + 2, y + 10, w - 4, h - 12, col2);
    P.r(g, x + w / 2 - 1, y + 4, 2, h - 6, '#ffffff');
    P.r(g, x + 2, y + h / 2, w - 4, 2, '#ffffff');
  }

  function blueRoom(g) {
    P.r(g, 0, 0, W, H, '#dfe9ff');
    P.bands(g, 0, 0, W, 92, ['#e9f1ff', '#dfe9ff', '#d3e2ff'], false);
    /* 墙纸细纹 */
    for (var x = 6; x < W; x += 10) P.r(g, x, 0, 1, 92, 'rgba(255,255,255,.5)');

    /* 三扇拱窗 */
    windowArch(g, 22, 12, 44, 62, '#9ec6f5', '#6fd9f5');
    windowArch(g, 78, 6, 50, 68, '#a9d2f7', '#8fe9ff');
    windowArch(g, 138, 12, 44, 62, '#9ec6f5', '#6fd9f5');
    /* 窗里的海 */
    [22, 78, 138].forEach(function (wx, idx) {
      var ww = idx === 1 ? 50 : 44;
      P.r(g, wx + 3, 44 + (idx === 1 ? 0 : 2), ww - 6, 14, '#4ec4ea');
      P.r(g, wx + 3, 44 + (idx === 1 ? 0 : 2), ww - 6, 2, '#bff2ff');
      P.r(g, wx + 5, 52 + (idx === 1 ? 0 : 2), 6, 1, '#fffdf6');
      P.r(g, wx + ww - 12, 56 + (idx === 1 ? 0 : 2), 5, 1, '#fffdf6');
    });
    /* 窗帘 */
    for (var c = 0; c < 3; c++) {
      var cx0 = [8, 64, 124][c];
      P.r(g, cx0, 4, 16, 76, 'rgba(160,190,255,.55)');
      P.r(g, cx0, 4, 16, 2, '#c9dcff');
      P.r(g, cx0 + 4, 4, 2, 76, 'rgba(200,220,255,.8)');
    }
    /* 挂灯 */
    P.r(g, 10, 0, 180, 1, '#b9a3ff');
    P.r(g, 40, 2, 2, 4, '#ffd27a');
    P.r(g, 100, 2, 2, 4, '#ffd27a');
    P.r(g, 160, 2, 2, 4, '#ffd27a');

    /* 地板 */
    P.r(g, 0, 92, W, 41, '#f6f9ff');
    for (var fy = 92; fy < H; fy += 10) {
      for (var fx = 0; fx < W; fx += 20) {
        var odd = ((fx / 20) + (fy / 10)) % 2 === 0;
        P.r(g, fx, fy, 20, 10, odd ? '#eef4ff' : '#dfe9ff');
      }
    }

    /* 瑜伽垫 */
    function mat(x, y) {
      P.r(g, x, y, 46, 14, '#b9a3ff');
      P.r(g, x, y, 46, 3, '#d5c8ff');
      P.r(g, x + 2, y + 11, 42, 2, '#9c86e0');
    }
    mat(24, 100);
    mat(96, 96);
    mat(150, 102);

    /* 植物 */
    function pot(x, y, col) {
      P.r(g, x, y + 8, 12, 7, col);
      P.r(g, x, y + 8, 12, 2, '#ffe9d2');
      P.r(g, x + 5, y, 2, 9, '#4fae7a');
      P.r(g, x + 2, y + 3, 3, 2, '#6ecb95');
      P.r(g, x + 7, y + 2, 3, 2, '#6ecb95');
    }
    pot(8, 96, '#ff9ecb');
    pot(182, 98, '#8fe9cb');

    for (var s = 0; s < 5; s++) {
      P.sparkle(g, 10 + Math.floor(P.rng(41 + s)() * 180), 8 + Math.floor(P.rng(61 + s)() * 80), 2 + (s % 2), C.cream, '#fff');
    }
  }

  var painters = { pool: pool, cream: cream, tree: tree, blue: blueRoom };

  function get(kind) {
    if (cache[kind]) return cache[kind];
    var c = P.canvas(W, H);
    var g = P.ctx(c);
    (painters[kind] || pool)(g);
    cache[kind] = c;
    return c;
  }

  function paintInto(kind, canvas) {
    var g = P.ctx(canvas);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(get(kind), 0, 0, canvas.width, canvas.height);
  }

  return { get: get, paintInto: paintInto, painters: painters, W: W, H: H };
})();

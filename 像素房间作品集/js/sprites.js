/* =========================================================
   sprites.js — 桌上物件、贴纸素材、像素小人都用代码画
   尺寸单位是“美术像素”，显示时统一放大 3 倍
   ========================================================= */
window.SPR = (function () {
  'use strict';
  var P = window.PX;

  var C = {
    ink: '#241a3d',
    cream: '#fff6e9',
    cream2: '#ffe9d2',
    pink: '#ff8fca',
    pink2: '#ffd0e6',
    pink3: '#ff5fa6',
    mint: '#8fe9cb',
    aqua: '#6fd9f5',
    aqua2: '#bff2ff',
    lilac: '#b9a3ff',
    butter: '#ffd27a',
    butter2: '#ffe9b0',
    red: '#ff4f6d',
    brown: '#a9714a',
    brown2: '#d9a273',
    sky1: '#2b2149',
    sky2: '#4a3768'
  };

  function poly(g, pts, color) {
    g.fillStyle = color;
    var minY = Math.floor(Math.min.apply(null, pts.map(function (p) { return p[1]; })));
    var maxY = Math.ceil(Math.max.apply(null, pts.map(function (p) { return p[1]; })));
    for (var y = minY; y <= maxY; y++) {
      var xs = [];
      for (var i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
          xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
      }
      xs.sort(function (p, q) { return p - q; });
      for (var k = 0; k + 1 < xs.length; k += 2) {
        var x0 = Math.round(xs[k]), x1 = Math.round(xs[k + 1]);
        g.fillRect(x0, y, Math.max(1, x1 - x0), 1);
      }
    }
  }

  function halfRing(g, cx, cy, rad, thick, color) {
    g.fillStyle = color;
    for (var dy = -rad; dy <= 0; dy++) {
      var outer = Math.floor(Math.sqrt(Math.max(0, rad * rad - dy * dy)));
      var inner = rad - thick;
      var ih = Math.abs(dy) <= inner ? Math.floor(Math.sqrt(Math.max(0, inner * inner - dy * dy))) : 0;
      g.fillRect(cx - outer, cy + dy, outer - ih, 1);
      g.fillRect(cx + ih + 1, cy + dy, outer - ih, 1);
    }
  }

  function starPts(cx, cy, R, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 === 0 ? R : r;
      pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
    }
    return pts;
  }

  /* ---------------- 桌上物件 ---------------- */


  function album() {
    var c = P.canvas(30, 28), g = P.ctx(c);
    P.r(g, 1, 4, 28, 22, C.lilac);
    P.r(g, 1, 4, 28, 3, '#d5c8ff');
    P.r(g, 3, 6, 24, 18, C.cream);
    P.r(g, 14, 6, 2, 18, '#e9dcc9');
    P.r(g, 4, 8, 9, 7, C.aqua);
    P.r(g, 4, 8, 9, 2, C.aqua2);
    P.r(g, 7, 11, 3, 3, C.butter);
    P.r(g, 5, 14, 7, 2, '#4a8fb5');
    P.r(g, 17, 9, 8, 1, '#c9b8ff');
    P.r(g, 17, 12, 6, 1, '#c9b8ff');
    P.r(g, 17, 15, 8, 1, '#c9b8ff');
    P.r(g, 17, 18, 5, 1, '#c9b8ff');
    P.r(g, 12, 4, 2, 2, C.pink3);
    return c;
  }

  function folder() {
    var c = P.canvas(36, 24), g = P.ctx(c);
    P.r(g, 2, 6, 32, 16, C.butter);
    P.r(g, 2, 4, 13, 4, C.butter2);
    P.r(g, 5, 5, 22, 4, C.cream);
    P.r(g, 8, 6, 14, 1, '#d7c9b6');
    P.r(g, 3, 10, 30, 12, C.butter2);
    P.r(g, 3, 10, 30, 2, '#fff1cd');
    P.r(g, 3, 20, 30, 3, '#e0ab52');
    P.circle(g, 27, 15, 3, C.pink3);
    P.sparkle(g, 27, 15, 2, C.cream);
    P.r(g, 8, 14, 12, 1, '#d9b06a');
    P.r(g, 8, 17, 9, 1, '#d9b06a');
    return c;
  }

  function studentCard() {
    var c = P.canvas(32, 18), g = P.ctx(c);
    P.r(g, 2, 2, 28, 14, C.cream);
    P.r(g, 2, 2, 28, 3, C.mint);
    P.r(g, 2, 13, 28, 3, '#e2d6c6');
    P.r(g, 5, 7, 7, 7, C.aqua);
    P.r(g, 5, 7, 7, 2, '#3a2b5c');
    P.r(g, 6, 10, 2, 2, C.ink);
    P.r(g, 9, 10, 2, 2, C.ink);
    P.r(g, 15, 7, 12, 1, '#b9a3ff');
    P.r(g, 15, 10, 10, 1, '#c9c2d8');
    P.r(g, 15, 12, 8, 1, '#c9c2d8');
    P.r(g, 23, 14, 5, 1, C.ink);
    P.r(g, 24, 14, 1, 2, C.cream);
    P.r(g, 26, 14, 1, 2, C.cream);
    return c;
  }

  function sheep() {
    var c = P.canvas(22, 16), g = P.ctx(c);
    P.r(g, 6, 12, 2, 3, '#3d2d5c');
    P.r(g, 11, 12, 2, 3, '#3d2d5c');
    P.r(g, 15, 12, 2, 3, '#3d2d5c');
    P.r(g, 3, 5, 13, 7, '#fff6e9');
    P.circle(g, 5, 6, 2, '#fff6e9');
    P.circle(g, 9, 4, 2, '#fff6e9');
    P.circle(g, 13, 6, 2, '#fff6e9');
    P.r(g, 15, 6, 4, 6, '#5a4780');
    P.px(g, 17, 8, '#fff');
    P.r(g, 14, 5, 2, 2, '#5a4780');
    P.r(g, 1, 7, 2, 3, '#5a4780');
    return c;
  }

  function mailbox() {
    var c = P.canvas(40, 40), g = P.ctx(c);
    P.r(g, 4, 8, 32, 30, C.pink);
    P.r(g, 4, 8, 32, 4, C.pink2);
    P.r(g, 4, 34, 32, 4, '#e77bb4');
    P.r(g, 6, 6, 28, 3, C.cream);
    /* 投信口 / 门后的暗色内部 */
    P.r(g, 10, 18, 20, 16, '#3a2b5c');
    P.r(g, 10, 18, 20, 2, '#2a1d48');
    /* 邮票 */
    P.r(g, 24, 10, 8, 7, C.cream);
    P.r(g, 26, 12, 4, 3, C.aqua);
    P.r(g, 26, 12, 4, 1, C.aqua2);
    /* 小旗 */
    P.r(g, 33, 4, 2, 8, C.cream);
    P.r(g, 35, 4, 5, 4, C.pink3);
    /* 底座 */
    P.r(g, 6, 38, 28, 2, '#cf5f8f');
    return c;
  }

  function mailboxDoor() {
    var c = P.canvas(20, 16), g = P.ctx(c);
    P.r(g, 0, 0, 20, 16, C.pink2);
    P.r(g, 0, 0, 20, 2, '#fff0f7');
    P.r(g, 0, 12, 20, 4, '#e77bb4');
    P.r(g, 3, 5, 14, 5, '#ffb6da');
    P.r(g, 3, 5, 14, 1, C.cream);
    P.r(g, 8, 7, 4, 2, C.pink3);
    return c;
  }

  function postcardSmall() {
    var c = P.canvas(22, 16), g = P.ctx(c);
    P.r(g, 1, 1, 20, 14, C.cream);
    P.r(g, 1, 1, 20, 2, '#ffffff');
    P.r(g, 1, 12, 20, 3, '#f3e4d2');
    P.r(g, 13, 4, 5, 4, C.aqua);
    P.r(g, 13, 4, 5, 1, C.aqua2);
    P.sparkle(g, 5, 5, 2, C.pink3);
    P.r(g, 4, 10, 8, 1, '#d7c9b6');
    P.r(g, 4, 8, 6, 1, '#d7c9b6');
    return c;
  }

  function cat() {
    var c = P.canvas(26, 15), g = P.ctx(c);
    var fur = C.cream, furD = '#e9dcc9', belly = '#fffdf6';
    /* 蜷卧身体 */
    P.r(g, 5, 6, 17, 6, fur);
    P.ellipse(g, 13, 11, 10, 2, fur);
    P.r(g, 7, 8, 11, 3, belly);
    /* 头部（左侧枕着） */
    poly(g, [[2, 6], [3, 2], [6, 6]], fur);
    poly(g, [[6, 6], [9, 3], [10, 6]], fur);
    P.r(g, 2, 5, 8, 7, fur);
    P.r(g, 3, 3, 1, 2, C.pink);
    P.r(g, 7, 4, 1, 2, C.pink);
    /* 前爪 */
    P.r(g, 2, 11, 3, 2, fur);
    P.r(g, 3, 12, 1, 1, C.pink);
    /* 右侧卷尾 */
    P.r(g, 20, 7, 3, 5, fur);
    P.r(g, 21, 5, 2, 2, fur);
    P.r(g, 21, 8, 1, 1, furD);
    /* 睡脸：闭眼线 + 鼻子 + 胡须 */
    P.r(g, 4, 8, 2, 1, C.ink);
    P.r(g, 7, 8, 2, 1, C.ink);
    P.r(g, 5, 10, 2, 1, C.pink3);
    P.r(g, 1, 9, 1, 1, C.pink2);
    P.r(g, 10, 9, 1, 1, C.pink2);
    return c;
  }

  function avatar() {
    var c = P.canvas(24, 28), g = P.ctx(c);
    P.circle(g, 12, 11, 8, '#3a2b5c');
    P.circle(g, 12, 12, 6, C.cream);
    P.r(g, 6, 6, 12, 4, '#3a2b5c');
    P.r(g, 6, 9, 2, 5, '#3a2b5c');
    P.r(g, 16, 9, 2, 5, '#3a2b5c');
    P.r(g, 9, 12, 2, 1, C.ink);
    P.r(g, 13, 12, 2, 1, C.ink);
    P.r(g, 8, 15, 2, 1, C.pink);
    P.r(g, 14, 15, 2, 1, C.pink);
    P.r(g, 11, 15, 2, 1, C.pink3);
    P.r(g, 6, 19, 12, 3, C.mint);
    P.r(g, 10, 19, 4, 2, C.cream);
    P.r(g, 7, 22, 3, 1, C.aqua);
    return c;
  }

  /* 收音机：窗台摆件（放大版） */
  function radio() {
    var c = P.canvas(34, 26), g = P.ctx(c);
    P.r(g, 3, 8, 28, 15, C.lilac);
    P.r(g, 3, 8, 28, 2, '#d5c8ff');
    P.r(g, 5, 9, 10, 1, '#e9dcff');
    P.r(g, 3, 21, 28, 2, '#8f7ad6');
    P.line(g, 10, 8, 4, 2, C.brown2);
    P.circle(g, 4, 2, 1.6, C.pink3);
    P.circle(g, 12, 15, 5.5, C.ink);
    P.circle(g, 12, 15, 3.2, C.lilac);
    P.circle(g, 12, 15, 1.5, '#8f7ad6');
    P.r(g, 19, 11, 9, 4, '#fffdf6');
    P.r(g, 20, 12, 7, 1, '#c9c2d8');
    P.px(g, 22, 12, C.pink3);
    P.px(g, 25, 12, C.pink3);
    P.circle(g, 27, 16, 2, C.butter);
    P.r(g, 19, 17, 8, 2, C.aqua);
    P.r(g, 5, 23, 4, 2, '#8f7ad6');
    P.r(g, 25, 23, 4, 2, '#8f7ad6');
    P.sparkle(g, 26, 12, 2, C.cream, '#fff');
    return c;
  }

  /* ---------------- 贴纸 ---------------- */

  function stHeart() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.circle(g, 7, 8, 4, C.pink);
    P.circle(g, 13, 8, 4, C.pink);
    var rows = [[5, 15], [4, 16], [4, 16], [4, 16], [5, 15], [6, 14], [7, 13], [8, 12], [9, 11]];
    for (var i = 0; i < rows.length; i++) {
      P.r(g, rows[i][0], 10 + i, rows[i][1] - rows[i][0] + 1, 1, C.pink);
    }
    P.r(g, 5, 6, 3, 2, C.pink2);
    P.r(g, 12, 6, 2, 1, C.pink2);
    return c;
  }

  function stStar() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    poly(g, starPts(10, 10, 9, 4), C.butter);
    P.r(g, 9, 6, 2, 2, '#fff3cf');
    P.r(g, 6, 11, 2, 1, '#fff3cf');
    return c;
  }

  function stSparkle() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.sparkle(g, 10, 9, 8, C.aqua, C.cream);
    P.sparkle(g, 4, 15, 3, C.pink, C.cream);
    P.sparkle(g, 16, 15, 3, C.lilac, C.cream);
    return c;
  }

  function stButterfly() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.ellipse(g, 6, 8, 5, 6, C.lilac);
    P.ellipse(g, 14, 8, 5, 6, C.lilac);
    P.ellipse(g, 6, 14, 4, 4, C.pink);
    P.ellipse(g, 14, 14, 4, 4, C.pink);
    P.r(g, 5, 6, 2, 3, C.cream);
    P.r(g, 13, 6, 2, 3, C.cream);
    P.r(g, 9, 4, 2, 12, C.ink);
    P.r(g, 9, 2, 1, 2, C.ink);
    P.r(g, 10, 2, 1, 2, C.ink);
    return c;
  }

  function stFlower() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    var cx = 10, cy = 10;
    P.circle(g, cx, cy - 5, 4, C.pink2);
    P.circle(g, cx - 5, cy - 1, 4, C.pink2);
    P.circle(g, cx + 5, cy - 1, 4, C.pink2);
    P.circle(g, cx - 3, cy + 4, 4, C.pink2);
    P.circle(g, cx + 3, cy + 4, 4, C.pink2);
    P.circle(g, cx, cy, 4, C.butter);
    P.r(g, cx - 1, cy - 1, 1, 1, C.ink);
    P.r(g, cx + 1, cy - 1, 1, 1, C.ink);
    P.r(g, cx - 1, cy + 1, 2, 1, C.pink3);
    return c;
  }

  function stBow() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    poly(g, [[9, 8], [2, 4], [2, 15], [9, 12]], C.pink);
    poly(g, [[11, 8], [18, 4], [18, 15], [11, 12]], C.pink);
    P.r(g, 8, 7, 4, 5, C.pink3);
    P.r(g, 3, 5, 2, 2, C.pink2);
    P.r(g, 15, 5, 2, 2, C.pink2);
    return c;
  }

  function stRainbow() {
    var c = P.canvas(22, 18), g = P.ctx(c);
    halfRing(g, 11, 15, 10, 2, C.pink3);
    halfRing(g, 11, 15, 8, 2, C.butter);
    halfRing(g, 11, 15, 6, 2, C.mint);
    halfRing(g, 11, 15, 4, 2, C.aqua);
    P.ellipse(g, 2, 15, 3, 3, '#fffdf6');
    P.ellipse(g, 20, 15, 3, 3, '#fffdf6');
    return c;
  }

  function stCloud() {
    var c = P.canvas(22, 18), g = P.ctx(c);
    P.circle(g, 7, 10, 4, '#fffdf6');
    P.circle(g, 12, 8, 5, '#fffdf6');
    P.circle(g, 16, 11, 4, '#fffdf6');
    P.r(g, 3, 10, 16, 5, '#fffdf6');
    P.r(g, 5, 12, 10, 2, C.aqua2);
    P.r(g, 15, 6, 2, 1, C.aqua);
    return c;
  }

  function stMoon() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.circle(g, 10, 10, 8, C.butter);
    P.r(g, 6, 7, 2, 2, '#fff3cf');
    g.globalCompositeOperation = 'destination-out';
    P.circle(g, 14, 8, 7, '#000');
    g.globalCompositeOperation = 'source-over';
    P.sparkle(g, 5, 15, 3, C.cream);
    return c;
  }

  function stCherry() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.circle(g, 6, 14, 4, C.red);
    P.circle(g, 15, 13, 4, C.red);
    P.r(g, 4, 12, 2, 2, '#ff8fa0');
    P.r(g, 13, 11, 2, 2, '#ff8fa0');
    P.line(g, 7, 10, 11, 4, '#7a4b2a');
    P.line(g, 14, 9, 11, 4, '#7a4b2a');
    P.ellipse(g, 13, 4, 4, 2, C.mint);
    return c;
  }

  function stPaw() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.ellipse(g, 10, 13, 6, 5, C.pink2);
    P.circle(g, 4, 8, 2, C.pink2);
    P.circle(g, 8, 5, 2, C.pink2);
    P.circle(g, 12, 5, 2, C.pink2);
    P.circle(g, 16, 8, 2, C.pink2);
    P.ellipse(g, 10, 13, 3, 2, C.pink);
    return c;
  }

  function stCassette() {
    var c = P.canvas(22, 18), g = P.ctx(c);
    P.r(g, 1, 3, 20, 13, C.lilac);
    P.r(g, 1, 3, 20, 2, '#d5c8ff');
    P.r(g, 3, 5, 16, 6, '#fffdf6');
    P.circle(g, 7, 8, 2, C.ink);
    P.circle(g, 15, 8, 2, C.ink);
    P.r(g, 8, 8, 6, 1, '#c9c2d8');
    P.r(g, 3, 12, 16, 3, C.pink);
    P.r(g, 5, 13, 8, 1, C.pink2);
    return c;
  }

  function stEnvelope() {
    var c = P.canvas(20, 18), g = P.ctx(c);
    P.r(g, 2, 4, 16, 11, '#fffdf6');
    P.r(g, 2, 4, 16, 2, C.cream2);
    poly(g, [[2, 5], [10, 11], [18, 5]], C.pink2);
    P.r(g, 2, 13, 16, 2, '#efe0cc');
    P.circle(g, 10, 12, 2, C.pink3);
    return c;
  }

  function stCrown() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    poly(g, [[3, 15], [3, 6], [7, 11], [10, 3], [13, 11], [17, 6], [17, 15]], C.butter);
    P.r(g, 3, 14, 15, 3, '#e8b34f');
    P.r(g, 9, 5, 2, 2, C.pink3);
    P.r(g, 5, 8, 1, 1, C.aqua);
    P.r(g, 14, 8, 1, 1, C.aqua);
    return c;
  }

  function stSmile() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.circle(g, 10, 10, 8, C.butter);
    P.r(g, 7, 9, 1, 1, C.ink);
    P.r(g, 12, 9, 1, 1, C.ink);
    P.r(g, 8, 12, 4, 1, C.ink);
    P.r(g, 8, 13, 4, 1, C.ink);
    P.r(g, 6, 12, 1, 1, C.ink);
    P.r(g, 13, 12, 1, 1, C.ink);
    P.r(g, 5, 7, 2, 1, C.pink);
    P.r(g, 13, 7, 2, 1, C.pink);
    return c;
  }

  function stFish() {
    var c = P.canvas(20, 14), g = P.ctx(c);
    P.ellipse(g, 10, 7, 6, 4, C.aqua);
    poly(g, [[15, 7], [19, 3], [19, 11]], C.aqua2);
    P.px(g, 7, 6, C.ink);
    P.r(g, 5, 8, 3, 1, '#3badd9');
    P.r(g, 10, 4, 2, 1, '#bff2ff');
    return c;
  }

  function stStarfish() {
    var c = P.canvas(20, 18), g = P.ctx(c);
    poly(g, starPts(10, 9, 8, 3.6), C.butter);
    P.r(g, 9, 8, 2, 2, '#e8b34f');
    P.px(g, 6, 10, '#e8b34f');
    P.px(g, 13, 10, '#e8b34f');
    return c;
  }

  function stShell() {
    var c = P.canvas(18, 16), g = P.ctx(c);
    poly(g, [[3, 14], [9, 3], [15, 14]], C.pink2);
    P.line(g, 9, 3, 6, 14, '#ffb6da');
    P.line(g, 9, 3, 12, 14, '#ffb6da');
    P.r(g, 3, 13, 12, 2, C.pink);
    return c;
  }

  function stMushroom() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.r(g, 7, 9, 4, 7, '#fffdf6');
    P.circle(g, 9, 7, 6, C.red);
    P.r(g, 4, 8, 10, 2, C.red);
    P.px(g, 6, 5, '#fffdf6');
    P.px(g, 11, 6, '#fffdf6');
    P.px(g, 8, 8, '#fffdf6');
    return c;
  }

  function stIcecream() {
    var c = P.canvas(14, 20), g = P.ctx(c);
    poly(g, [[5, 9], [9, 9], [7, 19]], '#d9a273');
    P.circle(g, 7, 7, 3, C.pink);
    P.circle(g, 7, 4, 3, C.butter);
    P.px(g, 7, 1, C.pink3);
    P.r(g, 6, 12, 2, 1, '#a9714a');
    return c;
  }

  function stBear() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.circle(g, 5, 5, 3, C.brown);
    P.circle(g, 13, 5, 3, C.brown);
    P.circle(g, 9, 10, 7, C.brown2);
    P.circle(g, 9, 11, 4, '#fff3cf');
    P.px(g, 7, 9, C.ink);
    P.px(g, 11, 9, C.ink);
    P.px(g, 9, 11, C.ink);
    return c;
  }

  function stSun() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.circle(g, 9, 9, 5, C.butter);
    P.r(g, 9, 1, 1, 3, C.butter);
    P.r(g, 9, 14, 1, 3, C.butter);
    P.r(g, 1, 9, 3, 1, C.butter);
    P.r(g, 14, 9, 3, 1, C.butter);
    P.r(g, 3, 3, 2, 2, C.butter);
    P.r(g, 13, 3, 2, 2, C.butter);
    P.r(g, 3, 13, 2, 2, C.butter);
    P.r(g, 13, 13, 2, 2, C.butter);
    return c;
  }

  function stDrink() {
    var c = P.canvas(14, 20), g = P.ctx(c);
    P.r(g, 4, 7, 7, 11, C.aqua);
    P.r(g, 4, 7, 7, 2, C.aqua2);
    P.r(g, 7, 2, 1, 6, C.pink3);
    P.r(g, 7, 2, 3, 1, C.pink3);
    P.circle(g, 7, 12, 2, '#fffdf6');
    P.r(g, 5, 17, 5, 1, '#3badd9');
    return c;
  }

  /* ------- 形状类（新增） ------- */

  function stDiamond() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    poly(g, [[9, 2], [15, 7], [9, 16], [3, 7]], C.aqua);
    poly(g, [[9, 2], [15, 7], [9, 8], [3, 7]], C.lilac);
    P.line(g, 9, 2, 9, 16, '#fffdf6');
    P.line(g, 3, 7, 15, 7, '#fffdf6');
    P.sparkle(g, 6, 5, 2, C.cream, '#fff');
    P.px(g, 12, 11, C.aqua2);
    return c;
  }

  function stComet() {
    var c = P.canvas(20, 14), g = P.ctx(c);
    P.circle(g, 14, 7, 4, C.lilac);
    P.px(g, 13, 6, C.cream);
    P.r(g, 8, 6, 4, 1, C.aqua);
    P.r(g, 5, 5, 3, 1, C.aqua);
    P.r(g, 2, 4, 3, 1, C.pink2);
    P.r(g, 8, 8, 4, 1, C.pink2);
    P.r(g, 5, 9, 3, 1, C.butter);
    P.sparkle(g, 15, 7, 2, C.cream);
    return c;
  }

  function stSwirl() {
    var c = P.canvas(18, 20), g = P.ctx(c);
    P.r(g, 8, 12, 2, 7, C.brown2);
    P.circle(g, 9, 7, 6, C.pink);
    P.circle(g, 9, 7, 3.6, C.cream);
    P.circle(g, 9, 7, 1.6, C.pink3);
    P.px(g, 7, 5, C.cream);
    P.sparkle(g, 13, 5, 2, C.cream);
    return c;
  }

  function stRing() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.ring(g, 9, 9, 7, 3, C.aqua);
    P.ring(g, 9, 9, 4, 1.6, C.aqua2);
    P.sparkle(g, 6, 5, 2, C.cream, '#fff');
    return c;
  }

  function stOctstar() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.sparkle(g, 10, 10, 8, C.lilac, C.cream);
    P.sparkle(g, 10, 10, 4, C.pink, C.cream);
    P.r(g, 9, 9, 2, 2, C.butter);
    return c;
  }

  function stClover() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.circle(g, 6, 6, 3.4, C.mint);
    P.circle(g, 12, 6, 3.4, C.mint);
    P.circle(g, 6, 12, 3.4, C.mint);
    P.circle(g, 12, 12, 3.4, C.mint);
    P.r(g, 8, 8, 2, 2, '#4ec9a4');
    P.line(g, 10, 12, 13, 16, '#4fae7a');
    P.sparkle(g, 12, 5, 2, C.cream);
    return c;
  }

  /* ------- 萌系（新增） ------- */

  function stBunny() {
    var c = P.canvas(18, 20), g = P.ctx(c);
    P.r(g, 4, 1, 3, 7, '#fffdf6');
    P.r(g, 11, 1, 3, 7, '#fffdf6');
    P.r(g, 5, 2, 1, 5, C.pink2);
    P.r(g, 12, 2, 1, 5, C.pink2);
    P.circle(g, 9, 12, 6, '#fffdf6');
    P.px(g, 6, 11, C.ink); P.px(g, 12, 11, C.ink);
    P.px(g, 9, 13, C.pink3);
    P.r(g, 7, 15, 4, 1, C.ink);
    P.r(g, 3, 14, 2, 2, C.pink2);
    P.r(g, 13, 14, 2, 2, C.pink2);
    return c;
  }

  function stCatface() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    poly(g, [[3, 5], [5, 1], [8, 5]], C.butter);
    poly(g, [[15, 5], [13, 1], [10, 5]], C.butter);
    P.circle(g, 9, 10, 6.4, C.butter);
    P.px(g, 6, 9, C.ink); P.px(g, 12, 9, C.ink);
    P.px(g, 9, 11, C.pink3);
    P.r(g, 7, 13, 4, 1, C.brown);
    return c;
  }

  function stDonut() {
    var c = P.canvas(20, 18), g = P.ctx(c);
    P.circle(g, 10, 9, 7.5, '#d9a273');
    P.circle(g, 10, 9, 7.5, C.pink);
    g.globalCompositeOperation = 'destination-out';
    P.circle(g, 10, 9, 2.6, '#000');
    g.globalCompositeOperation = 'source-over';
    P.px(g, 6, 6, C.butter); P.px(g, 13, 7, C.mint);
    P.px(g, 7, 12, C.aqua); P.px(g, 12, 12, C.butter);
    P.sparkle(g, 14, 5, 2, C.cream);
    return c;
  }

  function stFrog() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.circle(g, 5, 5, 2.6, C.mint);
    P.circle(g, 13, 5, 2.6, C.mint);
    P.circle(g, 9, 10, 6.4, C.mint);
    P.circle(g, 5, 5, 1.4, '#fffdf6');
    P.circle(g, 13, 5, 1.4, '#fffdf6');
    P.px(g, 5, 5, C.ink); P.px(g, 13, 5, C.ink);
    P.r(g, 7, 12, 4, 1, '#2f6f5e');
    return c;
  }

  function stPanda() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.circle(g, 5, 4, 2.6, C.ink);
    P.circle(g, 13, 4, 2.6, C.ink);
    P.circle(g, 9, 10, 6.4, '#fffdf6');
    P.circle(g, 6, 9, 1.8, C.ink);
    P.circle(g, 12, 9, 1.8, C.ink);
    P.px(g, 6, 9, '#fffdf6'); P.px(g, 12, 9, '#fffdf6');
    P.circle(g, 9, 12, 1.4, C.ink);
    P.r(g, 7, 14, 4, 1, C.ink);
    return c;
  }

  /* ------- 海洋类（新增） ------- */

  function stOctopus() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.circle(g, 9, 8, 5, C.pink);
    P.r(g, 4, 12, 3, 3, C.pink);
    P.r(g, 8, 13, 2, 3, C.pink);
    P.r(g, 12, 12, 3, 3, C.pink);
    P.px(g, 7, 8, C.ink); P.px(g, 11, 8, C.ink);
    P.r(g, 6, 10, 2, 1, C.pink2);
    P.r(g, 10, 10, 2, 1, C.pink2);
    P.sparkle(g, 13, 6, 2, C.cream);
    return c;
  }

  function stCrab() {
    var c = P.canvas(20, 16), g = P.ctx(c);
    P.ellipse(g, 10, 10, 6, 4, C.red);
    P.circle(g, 4, 7, 2.4, C.red);
    P.circle(g, 16, 7, 2.4, C.red);
    P.px(g, 8, 9, '#fffdf6'); P.px(g, 12, 9, '#fffdf6');
    P.px(g, 8, 9, C.ink); P.px(g, 12, 9, C.ink);
    P.r(g, 4, 13, 3, 2, C.red);
    P.r(g, 13, 13, 3, 2, C.red);
    return c;
  }

  function stBubble() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.ring(g, 9, 9, 6, 1.6, C.aqua2);
    P.circle(g, 4, 4, 1.6, C.aqua2);
    P.circle(g, 14, 13, 1.2, C.aqua2);
    P.sparkle(g, 7, 6, 2, '#fffdf6');
    return c;
  }

  function stWave() {
    var c = P.canvas(20, 14), g = P.ctx(c);
    P.r(g, 2, 9, 16, 3, C.aqua);
    P.ellipse(g, 6, 8, 4, 3, C.aqua);
    P.ellipse(g, 13, 7, 4, 3, C.aqua2);
    P.r(g, 3, 6, 3, 1, '#fffdf6');
    P.r(g, 11, 5, 3, 1, '#fffdf6');
    return c;
  }

  function stAnchor() {
    var c = P.canvas(16, 20), g = P.ctx(c);
    P.r(g, 7, 2, 2, 13, C.brown2);
    P.circle(g, 8, 3, 2, '#fffdf6');
    P.r(g, 5, 5, 6, 1, C.brown2);
    P.r(g, 2, 12, 12, 2, C.brown2);
    poly(g, [[2, 12], [4, 17], [7, 14]], C.brown2);
    poly(g, [[14, 12], [12, 17], [9, 14]], C.brown2);
    return c;
  }

  function stGull() {
    var c = P.canvas(20, 12), g = P.ctx(c);
    P.r(g, 8, 5, 4, 1, '#fffdf6');
    P.r(g, 4, 3, 4, 1, '#fffdf6');
    P.r(g, 3, 4, 2, 1, '#fffdf6');
    P.r(g, 12, 3, 4, 1, '#fffdf6');
    P.r(g, 15, 4, 2, 1, '#fffdf6');
    P.px(g, 12, 5, C.ink);
    return c;
  }

  function stPearl() {
    var c = P.canvas(18, 14), g = P.ctx(c);
    poly(g, [[3, 11], [9, 4], [15, 11]], C.lilac);
    P.circle(g, 9, 10, 3, '#fffdf6');
    P.px(g, 8, 9, C.cream);
    P.sparkle(g, 12, 7, 2, C.cream);
    return c;
  }

  function stJelly() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.circle(g, 9, 7, 5, C.pink2);
    P.r(g, 4, 7, 10, 3, C.pink2);
    P.r(g, 5, 10, 1, 4, C.pink);
    P.r(g, 8, 11, 1, 4, C.pink);
    P.r(g, 11, 10, 1, 4, C.pink);
    P.px(g, 7, 7, C.ink); P.px(g, 11, 7, C.ink);
    P.sparkle(g, 13, 5, 2, C.cream);
    return c;
  }

  /* ------- Y2K 类（新增） ------- */

  function stCd() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.circle(g, 9, 9, 7, '#fffdf6');
    P.ring(g, 9, 9, 5, 1, C.lilac);
    P.circle(g, 9, 9, 2, C.aqua);
    P.px(g, 6, 6, C.pink2); P.px(g, 12, 12, C.mint);
    P.sparkle(g, 13, 5, 2, C.cream);
    return c;
  }

  function stGamepad() {
    var c = P.canvas(22, 16), g = P.ctx(c);
    P.r(g, 3, 5, 16, 8, C.lilac);
    P.ellipse(g, 4, 9, 3.4, 4, C.lilac);
    P.ellipse(g, 18, 9, 3.4, 4, C.lilac);
    P.r(g, 6, 7, 4, 1, '#fffdf6');
    P.r(g, 7, 6, 1, 3, '#fffdf6');
    P.circle(g, 15, 7, 1.4, C.pink3);
    P.circle(g, 16, 10, 1.4, C.aqua);
    return c;
  }

  function stPixelheart() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    var rows = [[4, 11], [3, 12], [3, 12], [4, 11], [5, 10], [6, 9], [7, 8], [8, 7]];
    for (var i = 0; i < rows.length; i++) {
      P.r(g, rows[i][0], 4 + i, rows[i][1] - rows[i][0] + 1, 1, C.pink3);
      P.r(g, 18 - rows[i][1] - 1, 4 + i, rows[i][1] - rows[i][0] + 1, 1, C.pink3);
    }
    P.r(g, 4, 3, 3, 2, C.pink2);
    P.sparkle(g, 12, 5, 2, C.cream);
    return c;
  }

  function stLock() {
    var c = P.canvas(16, 18), g = P.ctx(c);
    P.ring(g, 8, 6, 3.4, 1.8, C.butter);
    P.r(g, 3, 7, 10, 8, C.butter);
    P.circle(g, 8, 11, 1.6, C.ink);
    P.r(g, 8, 12, 1, 2, C.ink);
    P.sparkle(g, 12, 9, 2, C.cream);
    return c;
  }

  function stBadge() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    poly(g, starPts(9, 8, 7, 3), C.aqua);
    P.r(g, 7, 13, 4, 3, C.aqua);
    P.r(g, 8, 6, 2, 2, '#fffdf6');
    P.sparkle(g, 12, 6, 2, C.cream);
    return c;
  }

  function stDisco() {
    var c = P.canvas(18, 18), g = P.ctx(c);
    P.circle(g, 9, 9, 7, C.lilac);
    P.r(g, 4, 6, 10, 1, '#fffdf6');
    P.r(g, 4, 10, 10, 1, '#fffdf6');
    P.r(g, 7, 4, 1, 10, '#fffdf6');
    P.r(g, 11, 4, 1, 10, '#fffdf6');
    P.sparkle(g, 9, 9, 2, C.butter, '#fff');
    return c;
  }

  /* ---------------- 邮票图案：半身人物 / 风景 / 可爱（20×20） ---------------- */

  var SKIN = '#f6c89a', SKIN2 = '#e8a878', HAIR = '#a9714a';

  function stampBody(g, shirt) {
    P.r(g, 5, 15, 10, 5, shirt);
    P.r(g, 4, 16, 2, 3, shirt);
    P.r(g, 14, 16, 2, 3, shirt);
    P.r(g, 8, 15, 4, 1, SKIN);
  }
  function stampFace(g, skin) { P.ellipse(g, 10, 10, 5, 5.5, skin); }

  function avBrownBoy() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#8fe9cb');
    stampFace(g, SKIN);
    P.r(g, 5, 4, 10, 4, HAIR);
    P.r(g, 4, 7, 2, 3, HAIR); P.r(g, 14, 7, 2, 3, HAIR);
    P.px(g, 7, 10, C.ink); P.px(g, 13, 10, C.ink);
    P.r(g, 8, 13, 4, 1, '#c47a5a');
    return c;
  }

  function avSunglass() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#b9a3ff');
    stampFace(g, SKIN2);
    P.r(g, 5, 3, 10, 3, C.ink);
    P.r(g, 5, 9, 10, 3, C.ink);
    P.px(g, 7, 10, '#ff8fca'); P.px(g, 13, 10, '#ff8fca');
    return c;
  }

  function avQQCap() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#6fd9f5');
    stampFace(g, SKIN);
    P.r(g, 4, 2, 12, 4, '#ff4f6d');
    P.r(g, 6, 5, 8, 3, '#fffdf6');
    P.r(g, 8, 6, 2, 1, '#ff4f6d'); P.r(g, 11, 6, 2, 1, '#ff4f6d');
    P.r(g, 14, 4, 3, 1, '#ff4f6d');
    P.px(g, 7, 10, C.ink); P.px(g, 13, 10, C.ink);
    return c;
  }

  function avBlondeGirl() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#ff8fca');
    stampFace(g, SKIN);
    P.r(g, 4, 3, 3, 12, '#ffd27a');
    P.r(g, 13, 3, 3, 12, '#ffd27a');
    P.r(g, 5, 3, 10, 4, '#ffd27a');
    P.px(g, 7, 10, C.ink); P.px(g, 13, 10, C.ink);
    P.r(g, 8, 13, 4, 1, '#ff5fa6');
    return c;
  }

  function avBaldKid() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#ffd27a');
    stampFace(g, SKIN);
    P.px(g, 8, 3, C.ink); P.px(g, 10, 2, C.ink); P.px(g, 12, 3, C.ink);
    P.circle(g, 7, 10, 1.6, C.ink); P.circle(g, 13, 10, 1.6, C.ink);
    P.r(g, 8, 13, 4, 1, '#c47a5a');
    return c;
  }

  function avBigEar() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#ff4f6d');
    P.ellipse(g, 3, 10, 2.4, 3, SKIN2); P.ellipse(g, 17, 10, 2.4, 3, SKIN2);
    stampFace(g, SKIN);
    P.r(g, 6, 5, 8, 3, SKIN2);
    P.circle(g, 7, 10, 1.6, C.ink); P.circle(g, 13, 10, 1.6, C.ink);
    P.r(g, 8, 13, 4, 1, '#ff4f6d');
    return c;
  }

  function avRedGirl() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#ffe9d2');
    stampFace(g, SKIN);
    P.r(g, 5, 3, 10, 5, '#b34a6a');
    P.r(g, 4, 6, 3, 7, '#b34a6a'); P.r(g, 13, 6, 3, 7, '#b34a6a');
    P.px(g, 15, 6, '#ffe9b0');
    P.px(g, 7, 10, C.ink); P.px(g, 13, 10, C.ink);
    P.r(g, 8, 13, 4, 1, '#ff5fa6');
    return c;
  }

  function avBeardMan() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#241a3d');
    P.ellipse(g, 10, 10, 5, 5, SKIN2);
    P.r(g, 5, 3, 10, 3, C.ink);
    P.r(g, 6, 11, 8, 4, C.ink);
    P.r(g, 8, 12, 4, 2, '#fffdf6');
    P.px(g, 7, 9, C.ink); P.px(g, 13, 9, C.ink);
    return c;
  }

  function avTwinBun() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#ffd0e6');
    P.circle(g, 4, 5, 2.4, '#ff8fca'); P.circle(g, 16, 5, 2.4, '#ff8fca');
    stampFace(g, '#ffd0e6');
    P.r(g, 6, 4, 8, 3, '#ff8fca');
    P.px(g, 7, 10, C.ink); P.px(g, 13, 10, C.ink);
    P.r(g, 7, 9, 1, 1, C.ink); P.r(g, 13, 9, 1, 1, C.ink);
    P.r(g, 8, 13, 4, 1, '#ff5fa6');
    return c;
  }

  function avBrownFlowerGirl() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    stampBody(g, '#bff2ff');
    stampFace(g, SKIN);
    P.r(g, 5, 3, 10, 5, HAIR);
    P.r(g, 4, 6, 3, 8, HAIR); P.r(g, 13, 6, 3, 8, HAIR);
    P.circle(g, 15, 4, 1.6, '#ffd27a');
    P.px(g, 15, 4, '#fffdf6');
    P.px(g, 7, 10, C.ink); P.px(g, 13, 10, C.ink);
    P.r(g, 8, 13, 4, 1, '#ff8fca');
    return c;
  }

  /* ---- 风景 ---- */

  function scSunset() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.bands(g, 0, 0, 20, 15, ['#3a2160', '#a55a93', '#ffb27a'], true);
    P.circle(g, 10, 10, 3, '#ffd27a');
    P.r(g, 0, 15, 20, 5, '#2d95c6');
    P.r(g, 3, 17, 4, 1, '#fffdf6'); P.r(g, 12, 18, 5, 1, '#fffdf6');
    return c;
  }

  function scMountain() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.r(g, 0, 0, 20, 20, '#bff2ff');
    poly(g, [[2, 16], [9, 6], [16, 16]], '#6b8fb8');
    poly(g, [[7, 9], [9, 6], [11, 9]], '#fffdf6');
    P.r(g, 0, 16, 20, 4, '#8fe9cb');
    return c;
  }

  function scStarNight() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.r(g, 0, 0, 20, 20, '#241a3d');
    P.px(g, 3, 4, '#fffdf6'); P.px(g, 7, 3, '#d5c8ff'); P.px(g, 14, 5, '#fffdf6');
    P.px(g, 17, 9, '#d5c8ff'); P.px(g, 5, 9, '#fffdf6'); P.px(g, 12, 12, '#fffdf6');
    P.circle(g, 15, 4, 2.4, '#fff3cf'); P.circle(g, 14, 3, 1.6, '#241a3d');
    return c;
  }

  function scSakura() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.r(g, 0, 0, 20, 20, '#ffd0e6');
    P.r(g, 2, 18, 16, 2, '#a9714a');
    P.circle(g, 5, 7, 2.5, '#ff8fca'); P.circle(g, 13, 5, 2, '#fff6e9');
    P.circle(g, 15, 12, 2.5, '#ff8fca'); P.circle(g, 8, 12, 2, '#fff6e9');
    return c;
  }

  function scBeach() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.r(g, 0, 12, 20, 4, '#6fd9f5');
    P.r(g, 0, 16, 20, 4, '#ffe9b0');
    P.r(g, 13, 7, 2, 9, '#a9714a');
    poly(g, [[13, 7], [7, 5], [12, 8]], '#4ec9a4');
    poly(g, [[14, 7], [19, 5], [14, 8]], '#4ec9a4');
    P.circle(g, 4, 5, 2, '#fff3cf');
    return c;
  }

  function scCity() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.r(g, 0, 0, 20, 20, '#1a1230');
    P.r(g, 2, 8, 5, 10, '#4a3768'); P.r(g, 9, 5, 5, 13, '#332554'); P.r(g, 15, 9, 4, 9, '#4a3768');
    P.px(g, 3, 10, '#ffd27a'); P.px(g, 5, 10, '#ffd27a'); P.px(g, 10, 7, '#ffd27a');
    P.px(g, 12, 7, '#ffd27a'); P.px(g, 10, 11, '#ffd27a'); P.px(g, 16, 11, '#ffd27a');
    P.circle(g, 16, 3, 1.8, '#fff6e9');
    return c;
  }

  /* ---- 可爱 / 动物 ---- */

  function avPenguinRed() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.ellipse(g, 10, 11, 7, 8, C.ink);
    P.ellipse(g, 10, 13, 4, 5, '#fffdf6');
    P.circle(g, 7, 9, 1.6, '#fffdf6'); P.circle(g, 13, 9, 1.6, '#fffdf6');
    P.px(g, 7, 9, C.ink); P.px(g, 13, 9, C.ink);
    poly(g, [[9, 11], [11, 11], [10, 13]], '#ffd27a');
    P.r(g, 5, 12, 10, 2, '#ff4f6d');
    P.r(g, 6, 18, 3, 1, '#ffd27a'); P.r(g, 11, 18, 3, 1, '#ffd27a');
    return c;
  }

  function avFlowerPenguin() {
    var c = P.canvas(20, 20), g = P.ctx(c);
    P.ellipse(g, 10, 11, 7, 8, C.ink);
    P.ellipse(g, 10, 13, 4, 5, '#fffdf6');
    P.circle(g, 7, 9, 1.6, '#fffdf6'); P.circle(g, 13, 9, 1.6, '#fffdf6');
    P.px(g, 7, 9, C.ink); P.px(g, 13, 9, C.ink);
    poly(g, [[9, 11], [11, 11], [10, 13]], '#ffd27a');
    P.circle(g, 15, 4, 1.6, '#ff8fca');
    P.circle(g, 15, 4, 0.8, '#ff5fa6');
    P.r(g, 6, 18, 3, 1, '#ffd27a'); P.r(g, 11, 18, 3, 1, '#ffd27a');
    return c;
  }

  var STAMP_AVATARS = [
    /* 人物 1..10 */
    { id: 'qb-boy', name: '棕发少年', group: 'person', draw: avBrownBoy },
    { id: 'qb-cool', name: '墨镜酷哥', group: 'person', draw: avSunglass },
    { id: 'qb-cap', name: 'QQ 帽男孩', group: 'person', draw: avQQCap },
    { id: 'qb-blonde', name: '金发女孩', group: 'person', draw: avBlondeGirl },
    { id: 'qb-bald', name: '三毛小孩', group: 'person', draw: avBaldKid },
    { id: 'qb-ear', name: '大耳朵娃娃', group: 'person', draw: avBigEar },
    { id: 'qb-redhair', name: '红发女孩', group: 'person', draw: avRedGirl },
    { id: 'qb-beard', name: '胡子大叔', group: 'person', draw: avBeardMan },
    { id: 'qb-bun', name: '粉双马尾', group: 'person', draw: avTwinBun },
    { id: 'qb-browngirl', name: '棕花女孩', group: 'person', draw: avBrownFlowerGirl },
    /* 风景 11..16 */
    { id: 'sc-sunset', name: '落日海', group: 'scenery', draw: scSunset },
    { id: 'sc-mountain', name: '雪山', group: 'scenery', draw: scMountain },
    { id: 'sc-star', name: '星夜', group: 'scenery', draw: scStarNight },
    { id: 'sc-sakura', name: '樱花', group: 'scenery', draw: scSakura },
    { id: 'sc-beach', name: '棕榈海滩', group: 'scenery', draw: scBeach },
    { id: 'sc-city', name: '城市夜景', group: 'scenery', draw: scCity },
    /* 可爱 17..24 */
    { id: 'cu-penred', name: '红围巾企鹅', group: 'cute', draw: avPenguinRed },
    { id: 'cu-penfl', name: '花企鹅', group: 'cute', draw: avFlowerPenguin },
    { id: 'cu-bear', name: '小熊', group: 'cute', draw: stBear },
    { id: 'cu-bunny', name: '小兔', group: 'cute', draw: stBunny },
    { id: 'cu-cat', name: '橘猫', group: 'cute', draw: stCatface },
    { id: 'cu-frog', name: '青蛙', group: 'cute', draw: stFrog },
    { id: 'cu-mush', name: '蘑菇', group: 'cute', draw: stMushroom },
    { id: 'cu-donut', name: '甜甜圈', group: 'cute', draw: stDonut }
  ];

  var stampCache = {};
  function stampAvatar(i) {
    if (stampCache[i]) return stampCache[i];
    var def = STAMP_AVATARS[i];
    if (!def) return null;
    stampCache[i] = def.draw();
    return stampCache[i];
  }

  var STICKER_DEFS = [
    { id: 'heart', name: '爱心', cat: 'shape', draw: stHeart },
    { id: 'star', name: '星星', cat: 'shape', draw: stStar },
    { id: 'sparkle', name: '闪光', cat: 'shape', draw: stSparkle },
    { id: 'moon', name: '月亮', cat: 'shape', draw: stMoon },
    { id: 'sun', name: '太阳', cat: 'shape', draw: stSun },
    { id: 'cloud', name: '云朵', cat: 'shape', draw: stCloud },
    { id: 'rainbow', name: '彩虹', cat: 'shape', draw: stRainbow },
    { id: 'diamond', name: '宝石', cat: 'shape', draw: stDiamond },
    { id: 'comet', name: '流星', cat: 'shape', draw: stComet },
    { id: 'swirl', name: '棒棒糖', cat: 'shape', draw: stSwirl },
    { id: 'ring', name: '泡泡环', cat: 'shape', draw: stRing },
    { id: 'octstar', name: '八角星', cat: 'shape', draw: stOctstar },
    { id: 'clover', name: '四叶草', cat: 'shape', draw: stClover },
    { id: 'butterfly', name: '蝴蝶', cat: 'cute', draw: stButterfly },
    { id: 'flower', name: '小花', cat: 'cute', draw: stFlower },
    { id: 'bow', name: '蝴蝶结', cat: 'cute', draw: stBow },
    { id: 'cherry', name: '樱桃', cat: 'cute', draw: stCherry },
    { id: 'paw', name: '猫爪', cat: 'cute', draw: stPaw },
    { id: 'bear', name: '小熊', cat: 'cute', draw: stBear },
    { id: 'mushroom', name: '蘑菇', cat: 'cute', draw: stMushroom },
    { id: 'icecream', name: '冰淇淋', cat: 'cute', draw: stIcecream },
    { id: 'bunny', name: '小兔', cat: 'cute', draw: stBunny },
    { id: 'catface', name: '橘猫', cat: 'cute', draw: stCatface },
    { id: 'donut', name: '甜甜圈', cat: 'cute', draw: stDonut },
    { id: 'frog', name: '青蛙', cat: 'cute', draw: stFrog },
    { id: 'panda', name: '熊猫', cat: 'cute', draw: stPanda },
    { id: 'fish', name: '小鱼', cat: 'sea', draw: stFish },
    { id: 'starfish', name: '海星', cat: 'sea', draw: stStarfish },
    { id: 'shell', name: '贝壳', cat: 'sea', draw: stShell },
    { id: 'octopus', name: '章鱼', cat: 'sea', draw: stOctopus },
    { id: 'crab', name: '螃蟹', cat: 'sea', draw: stCrab },
    { id: 'bubble', name: '泡泡', cat: 'sea', draw: stBubble },
    { id: 'wave', name: '海浪', cat: 'sea', draw: stWave },
    { id: 'anchor', name: '船锚', cat: 'sea', draw: stAnchor },
    { id: 'gull', name: '海鸥', cat: 'sea', draw: stGull },
    { id: 'pearl', name: '珍珠', cat: 'sea', draw: stPearl },
    { id: 'jelly', name: '水母', cat: 'sea', draw: stJelly },
    { id: 'cassette', name: '磁带', cat: 'y2k', draw: stCassette },
    { id: 'envelope', name: '信封', cat: 'y2k', draw: stEnvelope },
    { id: 'crown', name: '皇冠', cat: 'y2k', draw: stCrown },
    { id: 'smile', name: '笑脸', cat: 'y2k', draw: stSmile },
    { id: 'drink', name: '汽水', cat: 'y2k', draw: stDrink },
    { id: 'cd', name: '唱片', cat: 'y2k', draw: stCd },
    { id: 'gamepad', name: '手柄', cat: 'y2k', draw: stGamepad },
    { id: 'pixelheart', name: '像素心', cat: 'y2k', draw: stPixelheart },
    { id: 'lock', name: '小锁', cat: 'y2k', draw: stLock },
    { id: 'badge', name: '徽章', cat: 'y2k', draw: stBadge },
    { id: 'disco', name: '迪斯科', cat: 'y2k', draw: stDisco }
  ];

  var stickerCache = {};
  function sticker(id) {
    if (stickerCache[id]) return stickerCache[id];
    var def = null;
    for (var i = 0; i < STICKER_DEFS.length; i++) if (STICKER_DEFS[i].id === id) def = STICKER_DEFS[i];
    if (!def) return null;
    var raw = def.draw();
    var out = P.outline(raw, 2, '#fffdf6');
    stickerCache[id] = out;
    return out;
  }

  /* ---------------- 物件清单 ---------------- */

  var OBJECTS = [
    {
      id: 'mailbox', cn: '信箱', en: 'MAILBOX', x: 22, y: 176,
      build: function () { return P.outline(P.fitInto(mailbox(), 54, 54), 2, '#fffdf6'); },
      hint: '做一张明信片，投进去',
      note: '给我写一张明信片，做完可以亲手投进信箱。'
    }
  ];

  return {
    C: C,
    poly: poly,
    OBJECTS: OBJECTS,
    album: album,
    folder: folder,
    studentCard: studentCard,
    sheep: sheep,
    mailbox: mailbox,
    mailboxDoor: mailboxDoor,
    postcardSmall: postcardSmall,
    cat: cat,
    avatar: avatar,
    radio: radio,
    STICKER_DEFS: STICKER_DEFS,
    STAMP_AVATARS: STAMP_AVATARS,
    stampAvatar: stampAvatar,
    sticker: sticker,
    starPts: starPts,
    halfRing: halfRing
  };
})();

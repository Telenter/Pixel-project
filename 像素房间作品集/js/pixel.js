/* =========================================================
   pixel.js — 极小的像素绘制工具
   所有函数都在“美术像素”坐标系里工作，坐标是整数，
   画面最后由 CSS 放大并保持 image-rendering:pixelated。
   ========================================================= */
window.PX = (function () {
  'use strict';

  var BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function canvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return c;
  }

  function ctxOf(c) {
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return g;
  }

  function r(g, x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function px(g, x, y, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }

  /* 横向色带 + 交界处的棋盘过渡（像素画的经典做法） */
  function bands(g, x, y, w, h, colors, seam) {
    var n = colors.length;
    var bh = h / n;
    for (var i = 0; i < n; i++) {
      r(g, x, y + i * bh, w, Math.ceil(bh) + 1, colors[i]);
    }
    if (seam === false) return;
    for (var k = 1; k < n; k++) {
      var yy = Math.round(y + k * bh);
      for (var row = -1; row <= 0; row++) {
        for (var col = 0; col < w; col++) {
          var v = BAYER[(row + 4) % 4][col % 4];
          var th = row === -1 ? 9 : 5;
          if (v < th) {
            g.fillStyle = colors[row === -1 ? k - 1 : k];
            g.fillRect(x + col, yy + row, 1, 1);
          }
        }
      }
    }
  }

  function dither(g, x, y, w, h, color, ratio) {
    g.fillStyle = color;
    for (var j = 0; j < h; j++) {
      for (var i = 0; i < w; i++) {
        if (BAYER[j % 4][i % 4] / 16 < ratio) g.fillRect(x + i, y + j, 1, 1);
      }
    }
  }

  function circle(g, cx, cy, rad, color) {
    g.fillStyle = color;
    for (var dy = -rad; dy <= rad; dy++) {
      var half = Math.floor(Math.sqrt(Math.max(0, rad * rad - dy * dy)));
      g.fillRect(Math.round(cx - half), Math.round(cy + dy), half * 2 + 1, 1);
    }
  }

  function ellipse(g, cx, cy, rx, ry, color) {
    g.fillStyle = color;
    for (var dy = -ry; dy <= ry; dy++) {
      var k = 1 - (dy * dy) / (ry * ry);
      if (k < 0) continue;
      var half = Math.floor(rx * Math.sqrt(k));
      g.fillRect(Math.round(cx - half), Math.round(cy + dy), half * 2 + 1, 1);
    }
  }

  function ring(g, cx, cy, rad, thick, color) {
    g.fillStyle = color;
    for (var dy = -rad; dy <= rad; dy++) {
      var outer = Math.floor(Math.sqrt(Math.max(0, rad * rad - dy * dy)));
      var inner = rad - thick;
      var ih = Math.abs(dy) <= inner ? Math.floor(Math.sqrt(Math.max(0, inner * inner - dy * dy))) : 0;
      g.fillRect(Math.round(cx - outer), Math.round(cy + dy), outer - ih, 1);
      g.fillRect(Math.round(cx + ih + 1), Math.round(cy + dy), outer - ih, 1);
    }
  }

  function line(g, x0, y0, x1, y1, color) {
    g.fillStyle = color;
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    var dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    var err = dx + dy;
    while (true) {
      g.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      var e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  /* 四角星闪光 */
  function sparkle(g, cx, cy, size, color, core) {
    cx = Math.round(cx); cy = Math.round(cy);
    g.fillStyle = color;
    g.fillRect(cx - size, cy, size * 2 + 1, 1);
    g.fillRect(cx, cy - size, 1, size * 2 + 1);
    if (size > 2) {
      g.fillRect(cx - 1, cy - 1, 3, 3);
    }
    if (core) {
      g.fillStyle = core;
      g.fillRect(cx, cy, 1, 1);
    }
  }

  /* 给精灵加一圈粗白边（贴纸感的关键） */
  function outline(src, t, color) {
    t = t || 2;
    color = color || '#fffdf6';
    var w = src.width + t * 2, h = src.height + t * 2;
    var tmp = canvas(w, h);
    var tc = tmp.getContext('2d');
    tc.drawImage(src, t, t);
    var data = tc.getImageData(0, 0, w, h).data;

    var mask = new Uint8Array(w * h);
    for (var i = 0; i < w * h; i++) mask[i] = data[i * 4 + 3] > 40 ? 1 : 0;

    var grown = mask;
    for (var pass = 0; pass < t; pass++) {
      var next = new Uint8Array(w * h);
      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          var idx = y * w + x;
          if (grown[idx]) { next[idx] = 1; continue; }
          if ((x > 0 && grown[idx - 1]) || (x < w - 1 && grown[idx + 1]) ||
              (y > 0 && grown[idx - w]) || (y < h - 1 && grown[idx + w])) {
            next[idx] = 1;
          }
        }
      }
      grown = next;
    }

    var out = canvas(w, h);
    var og = out.getContext('2d');
    var img = og.createImageData(w, h);
    var rgb = hexToRgb(color);
    for (var j = 0; j < w * h; j++) {
      if (grown[j] && !mask[j]) {
        img.data[j * 4] = rgb[0];
        img.data[j * 4 + 1] = rgb[1];
        img.data[j * 4 + 2] = rgb[2];
        img.data[j * 4 + 3] = 255;
      }
    }
    og.putImageData(img, 0, 0);
    og.drawImage(tmp, 0, 0);
    return out;
  }

  function hexToRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  /* 可复现的伪随机 */
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s += 0x6D2B79F5;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* 放大一张精灵画布（保持硬边） */
  function scaled(src, factor) {
    var c = canvas(Math.round(src.width * factor), Math.round(src.height * factor));
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(src, 0, 0, c.width, c.height);
    return c;
  }

  /* 把画布降采样成缩略图（保持硬边） */
  function fitInto(src, w, h) {
    var c = canvas(w, h);
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(src, 0, 0, w, h);
    return c;
  }

  return {
    canvas: canvas,
    ctx: ctxOf,
    r: r,
    px: px,
    bands: bands,
    dither: dither,
    circle: circle,
    ellipse: ellipse,
    ring: ring,
    line: line,
    sparkle: sparkle,
    outline: outline,
    rng: rng,
    scaled: scaled,
    fitInto: fitInto
  };
})();

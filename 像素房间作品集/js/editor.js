/* =========================================================
   editor.js — 明信片编辑器（Canvas 版，无第三方库）
   画布 600×400：底版 / 自定义底图 / 边框 / 文字色 / 邮票（人物·风景·可爱·上传）
   贴纸拖拽 / 45° 吸附旋转 / 角柄缩放 / 画笔 / PNG 导出 / 本地保存
   ========================================================= */
window.Studio = (function () {
  'use strict';
  var P = window.PX;
  var S = window.SPR;
  var Share = window.Share;

  var CW = 600, CH = 400;
  var MAX_STICKERS = 15;
  var CUSTOM_STAMP = S.STAMP_AVATARS.length + 1;

  var INK = [
    { name: '墨紫', color: '#241a3d' },
    { name: '莓粉', color: '#ff5fa6' },
    { name: '海蓝', color: '#2d95c6' },
    { name: '薄荷', color: '#2f9e7f' },
    { name: '琥珀', color: '#c47a2a' },
    { name: '酒红', color: '#b33a52' }
  ];

  var FRAMES = ['极简白边', '双线描边', '珠点花边', '星饰角', '彩带虚线'];

  /* ---------------- 十五种底版 ---------------- */

  function tplNight(g) {
    P.bands(g, 0, 0, 300, 200, ['#241a3d', '#2f2354', '#3f2c6c', '#543a83', '#754a97', '#9c5fa4', '#c77cb2', '#e29ac2'], true);
    var rand = P.rng(77);
    for (var i = 0; i < 50; i++) {
      P.r(g, Math.floor(rand() * 296) + 2, Math.floor(rand() * 110) + 4, rand() > 0.75 ? 2 : 1, 1, rand() > 0.5 ? '#fffdf6' : '#d5c8ff');
    }
    P.circle(g, 248, 42, 10, '#fff3cf');
    P.r(g, 243, 38, 4, 4, '#ffe0a6');
    P.r(g, 250, 46, 3, 3, '#ffe0a6');
    P.r(g, 0, 118, 300, 2, '#ffe9d2');
    P.bands(g, 0, 120, 300, 80, ['#9defff', '#6fd9f5', '#4ec4ea', '#3badd9', '#2d95c6'], true);
    for (var j = 0; j < 30; j++) {
      P.r(g, Math.floor(rand() * 280) + 6, 126 + Math.floor(rand() * 68), 3 + Math.floor(rand() * 8), 1, 'rgba(255,253,246,.85)');
    }
    P.sparkle(g, 46, 30, 5, '#fffdf6', '#fff');
    P.sparkle(g, 168, 52, 3, '#ffd0e6', '#fff');
  }

  function tplNeon(g) {
    P.bands(g, 0, 0, 300, 200, ['#ffd0e6', '#ffb6da', '#ff9ecb', '#ff7fbe', '#ff5fa6'], true);
    for (var x = -200; x < 300; x += 34) {
      S.poly(g, [[x, 200], [x + 18, 200], [x + 118, 0], [x + 100, 0]], 'rgba(255,253,246,.22)');
    }
    var rand = P.rng(33);
    for (var i = 0; i < 12; i++) {
      var hx = 20 + Math.floor(rand() * 250), hy = 18 + Math.floor(rand() * 150);
      P.circle(g, hx - 2, hy, 3, '#fffdf6');
      P.circle(g, hx + 2, hy, 3, '#fffdf6');
      S.poly(g, [[hx - 5, hy], [hx + 5, hy], [hx, hy + 7]], '#fffdf6');
    }
    for (var y = 158; y < 200; y += 12) {
      for (var xx = 0; xx < 300; xx += 12) {
        if (((xx / 12) + (y / 12)) % 2 === 0) P.r(g, xx, y, 12, 12, 'rgba(36,26,61,.22)');
      }
    }
    for (var s = 0; s < 5; s++) P.sparkle(g, 30 + s * 55, 26 + (s % 3) * 14, 3, '#fffdf6', '#fff');
  }

  function tplMono(g) {
    P.r(g, 0, 0, 300, 200, '#fbf7ee');
    for (var x = 0; x < 300; x += 12) {
      for (var y = 62; y < 200; y += 12) {
        if (((x / 12) + (y / 12)) % 2 === 0) P.r(g, x, y, 12, 12, '#efe7da');
      }
    }
    P.r(g, 0, 0, 300, 62, '#241a3d');
    for (var bx = 8; bx < 292; bx += 14) {
      for (var by = 8; by < 54; by += 14) P.r(g, bx, by, 4, 4, '#f6f0e6');
    }
    P.r(g, 0, 62, 300, 3, '#241a3d');
    var mx = 226, my = 88;
    P.r(g, mx + 3, my, 8, 2, '#241a3d');
    P.r(g, mx + 1, my + 2, 12, 10, '#241a3d');
    P.r(g, mx + 3, my + 12, 8, 2, '#241a3d');
    P.r(g, mx + 4, my + 4, 2, 2, '#fffdf6');
    P.r(g, mx + 9, my + 7, 2, 2, '#fffdf6');
    P.r(g, mx + 6, my + 9, 2, 2, 'rgba(255,253,246,.7)');
    for (var s = 0; s < 3; s++) P.sparkle(g, 26 + s * 36, 84 + (s % 2) * 22, 3, '#fffdf6', '#fff');
  }

  function tplMint(g) {
    P.bands(g, 0, 0, 300, 200, ['#dcfff2', '#b8f5df', '#8fe9cb', '#6fd9b8', '#4ec9a4'], true);
    for (var x = 0; x < 300; x += 20) P.r(g, x, 0, 1, 200, 'rgba(255,253,246,.55)');
    for (var y = 0; y < 200; y += 20) P.r(g, 0, y, 300, 1, 'rgba(255,253,246,.55)');
    P.ring(g, 78, 142, 26, 8, '#ffd0e6');
    P.ring(g, 78, 142, 26, 3, '#ff8fca');
    P.ring(g, 210, 104, 18, 6, '#fff6e9');
    P.ring(g, 210, 104, 18, 2, '#ff5fa6');
    var rand = P.rng(9);
    for (var i = 0; i < 18; i++) P.r(g, Math.floor(rand() * 288) + 6, Math.floor(rand() * 190) + 5, 4, 1, 'rgba(255,255,255,.85)');
    P.sparkle(g, 170, 42, 4, '#fffdf6', '#fff');
  }

  function tplSunset(g) {
    P.bands(g, 0, 0, 300, 200, ['#3a2160', '#6b3a86', '#a55a93', '#e07f93', '#ffb27a', '#ffd9a0'], true);
    P.circle(g, 150, 108, 16, '#ffd27a');
    P.r(g, 138, 100, 24, 5, '#ffe8b0');
    P.r(g, 134, 108, 32, 6, '#ffc46b');
    P.bands(g, 0, 132, 300, 68, ['#5a3573', '#7a4680', '#9c5f86'], true);
    var rand = P.rng(51);
    for (var i = 0; i < 26; i++) {
      P.r(g, 120 + Math.floor(rand() * 60), 138 + Math.floor(rand() * 54), 3 + Math.floor(rand() * 10), 1, 'rgba(255,210,122,.8)');
    }
    for (var s = 0; s < 6; s++) P.sparkle(g, 24 + s * 48, 26 + (s % 2) * 18, 3, '#ffd0e6', '#fff');
  }

  function tplChecker(g) {
    P.r(g, 0, 0, 300, 200, '#fff6e9');
    for (var x = 0; x < 300; x += 24) {
      for (var y = 0; y < 200; y += 24) {
        if (((x / 24) + (y / 24)) % 2 === 0) P.r(g, x, y, 24, 24, '#cdb6ff');
      }
    }
    P.circle(g, 150, 100, 24, '#ff8fca');
    P.circle(g, 150, 100, 20, '#fff6e9');
    P.px(g, 142, 94, '#241a3d');
    P.px(g, 158, 94, '#241a3d');
    P.r(g, 144, 104, 12, 2, '#241a3d');
    P.r(g, 146, 106, 8, 2, '#ff5fa6');
    for (var s = 0; s < 4; s++) P.sparkle(g, 36 + s * 76, 156 + (s % 2) * 14, 3, '#fffdf6', '#fff');
  }

  function tplCoral(g) {
    P.bands(g, 0, 0, 300, 200, ['#2d95c6', '#4ec4ea', '#6fd9f5', '#8fe9cb', '#ffb6da'], true);
    var rand = P.rng(61);
    var cols = ['#ff8fca', '#ffd27a', '#fffdf6', '#8fe9cb'];
    for (var i = 0; i < 22; i++) {
      P.circle(g, Math.floor(rand() * 288) + 6, Math.floor(rand() * 184) + 6, 2 + Math.floor(rand() * 3), cols[i % cols.length]);
    }
    P.ring(g, 230, 60, 18, 4, '#fffdf6');
  }

  function tplDots(g) {
    P.r(g, 0, 0, 300, 200, '#fff6e9');
    var rand = P.rng(71);
    var cols = ['#8fe9cb', '#ffd0e6', '#b9a3ff', '#6fd9f5'];
    for (var i = 0; i < 34; i++) {
      P.circle(g, Math.floor(rand() * 288) + 6, Math.floor(rand() * 184) + 6, 3 + Math.floor(rand() * 2), cols[i % cols.length]);
    }
  }

  function tplLilac(g) {
    P.bands(g, 0, 0, 300, 200, ['#2f2354', '#4a3768', '#6b4a8f', '#9c7fb8', '#cdb6ff'], true);
    var rand = P.rng(81);
    for (var i = 0; i < 40; i++) P.px(g, Math.floor(rand() * 296) + 2, Math.floor(rand() * 120) + 4, rand() > 0.5 ? '#fffdf6' : '#d5c8ff');
    P.ring(g, 60, 60, 12, 4, '#fff3cf');
    for (var s = 0; s < 5; s++) P.sparkle(g, 120 + s * 36, 40 + (s % 2) * 22, 3, '#ffd0e6', '#fff');
  }

  function tplPeach(g) {
    P.r(g, 0, 0, 300, 200, '#ffe9d2');
    for (var x = -100; x < 300; x += 40) {
      S.poly(g, [[x, 200], [x + 20, 200], [x + 120, 0], [x + 100, 0]], '#ffb6da');
    }
    var rand = P.rng(91);
    for (var i = 0; i < 14; i++) P.circle(g, Math.floor(rand() * 288) + 6, Math.floor(rand() * 184) + 6, 3, '#fff6e9');
  }

  function tplMidnight(g) {
    P.bands(g, 0, 0, 300, 200, ['#1a1230', '#241a3d', '#332554', '#4a3768'], true);
    var rand = P.rng(101);
    for (var i = 0; i < 60; i++) P.px(g, Math.floor(rand() * 296) + 2, Math.floor(rand() * 196) + 2, rand() > 0.6 ? '#fffdf6' : '#b9a3ff');
    P.circle(g, 230, 50, 12, '#fff6e9');
    P.circle(g, 226, 46, 10, '#241a3d');
    P.sparkle(g, 70, 50, 4, '#6fd9f5', '#fff');
    P.sparkle(g, 150, 90, 3, '#ffd0e6', '#fff');
  }

  function tplGrass(g) {
    P.r(g, 0, 0, 300, 200, '#dcfff2');
    for (var x = 0; x < 300; x += 20) {
      for (var y = 0; y < 200; y += 20) {
        if (((x / 20) + (y / 20)) % 2 === 0) P.r(g, x, y, 20, 20, '#6fd9b8');
      }
    }
    P.circle(g, 80, 150, 10, '#ffd0e6');
    P.circle(g, 80, 150, 5, '#ff5fa6');
    P.circle(g, 210, 60, 8, '#fff6e9');
  }

  function tplSakura(g) {
    P.r(g, 0, 0, 300, 200, '#ffd0e6');
    var rand = P.rng(111);
    for (var i = 0; i < 26; i++) {
      var px = Math.floor(rand() * 288) + 6, py = Math.floor(rand() * 184) + 6;
      P.circle(g, px, py, 3, '#fff6e9');
      P.circle(g, px + 2, py + 1, 2, '#ff8fca');
    }
    for (var s = 0; s < 4; s++) P.sparkle(g, 40 + s * 70, 36 + (s % 2) * 30, 3, '#fffdf6', '#fff');
  }

  function tplNavy(g) {
    P.r(g, 0, 0, 300, 200, '#241a3d');
    for (var x = 0; x < 300; x += 20) {
      for (var y = 0; y < 200; y += 20) {
        if (((x / 20) + (y / 20)) % 2 === 0) P.r(g, x, y, 20, 20, '#4a3768');
      }
    }
    P.r(g, 0, 88, 300, 4, '#6fd9f5');
    P.circle(g, 150, 100, 14, '#ffd27a');
  }

  function tplCocoa(g) {
    P.r(g, 0, 0, 300, 200, '#d9a273');
    for (var y = 0; y < 200; y += 26) P.r(g, 0, y, 300, 10, '#a9714a');
    var rand = P.rng(121);
    for (var i = 0; i < 18; i++) P.circle(g, Math.floor(rand() * 288) + 6, Math.floor(rand() * 184) + 6, 3, '#fff6e9');
    P.ring(g, 220, 140, 16, 4, '#ffd0e6');
  }

  var TPL = [
    { name: '夜色海', paint: tplNight },
    { name: '荧光粉', paint: tplNeon },
    { name: '黑白格', paint: tplMono },
    { name: '薄荷池', paint: tplMint },
    { name: '落日橘', paint: tplSunset },
    { name: '紫格笑', paint: tplChecker },
    { name: '珊瑚海', paint: tplCoral },
    { name: '奶波点', paint: tplDots },
    { name: '紫云夜', paint: tplLilac },
    { name: '蜜桃条', paint: tplPeach },
    { name: '午夜紫', paint: tplMidnight },
    { name: '青草格', paint: tplGrass },
    { name: '樱花粉', paint: tplSakura },
    { name: '蓝棋盘', paint: tplNavy },
    { name: '可可棕', paint: tplCocoa }
  ];

  var tplCanvases = null;
  function templates() {
    if (tplCanvases) return tplCanvases;
    tplCanvases = TPL.map(function (t) {
      var c = P.canvas(300, 200);
      t.paint(P.ctx(c));
      return c;
    });
    return tplCanvases;
  }

  /* ---------------- 可复现的小工具 ---------------- */

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }

  /* ---------------- 创建编辑器 ---------------- */

  function create(host, opts) {
    opts = opts || {};
    var canvas = el('canvas');
    canvas.id = 'postcard';
    canvas.width = CW;
    canvas.height = CH;
    canvas.setAttribute('aria-label', '明信片画布');
    var ctx = canvas.getContext('2d');

    var state = {
      tpl: 0,
      msg: '',
      sign: '',
      items: [],
      strokes: [],
      brush: { on: false, color: '#241a3d', size: 3 },
      selected: -1,
      stamp: 0,
      stampImg: null,
      bgImg: null,
      frame: 0,
      ink: 0,
      dirty: false
    };
    var readonly = !!opts.readonly;
    var drag = null;
    var strokeNow = null;

    /* --------- DOM --------- */
    var root = el('div', 'studio');
    if (readonly) root.classList.add('view');

    var panelStickers = el('aside', 'studio-col sticker-panel');
    panelStickers.appendChild(el('div', 'panel-head', '<b>贴纸 STICKERS</b><span id="stickerCount">0/' + MAX_STICKERS + '</span>'));
    var tabs = el('div', 'tabs');
    [['all', '全部'], ['shape', '形'], ['cute', '萌'], ['sea', '海'], ['y2k', 'Y2K']].forEach(function (t, i) {
      var b = el('button', '', t[1]);
      b.type = 'button';
      b.dataset.cat = t[0];
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      tabs.appendChild(b);
    });
    panelStickers.appendChild(tabs);
    var grid = el('div', 'sticker-grid');
    grid.id = 'stickerGrid';
    panelStickers.appendChild(grid);

    /* 邮票选择（左侧面板） */
    var stampBlock = el('div', 'stamp-panel');
    stampBlock.appendChild(el('div', 'panel-head', '<b>邮票 STAMP</b><span>右上角</span>'));
    var stampRow = el('div', 'stamp-row');
    stampRow.id = 'stampRow';
    stampBlock.appendChild(stampRow);
    panelStickers.appendChild(stampBlock);

    var panelCanvas = el('section', 'studio-col canvas-panel');
    var holder = el('div', 'postcard-holder');
    holder.appendChild(canvas);
    panelCanvas.appendChild(holder);
    panelCanvas.appendChild(el('div', 'canvas-tip', '拖动贴纸 · 角柄缩放 · 上方圆柄旋转（每 45° 吸附）'));

    var side = el('aside', 'studio-col side-panel');

    /* 底版 */
    var tplBlock = el('div', 'side-block');
    tplBlock.appendChild(el('div', 'side-label', '<span>底版 TEMPLATE</span><span id="tplName">' + TPL[0].name + '</span>'));
    var tplGrid = el('div', 'tpl-grid');
    tplBlock.appendChild(tplGrid);
    side.appendChild(tplBlock);

    /* 边框 */
    var frameBlock = el('div', 'side-block');
    frameBlock.appendChild(el('div', 'side-label', '<span>边框 FRAME</span><span id="frameName">' + FRAMES[0] + '</span>'));
    var frameRow = el('div', 'tool-row frame-row');
    FRAMES.forEach(function (fn, i) {
      var b = el('button', 'tool', fn);
      b.type = 'button';
      b.dataset.frame = i;
      b.setAttribute('aria-label', '边框：' + fn);
      frameRow.appendChild(b);
    });
    frameBlock.appendChild(frameRow);
    side.appendChild(frameBlock);

    /* 文字颜色 */
    var inkBlock = el('div', 'side-block');
    inkBlock.appendChild(el('div', 'side-label', '<span>文字 INK</span><span>留言配色</span>'));
    var inkRow = el('div', 'brush-colors ink-colors');
    INK.forEach(function (ik, i) {
      var b = el('button', 'brush-color');
      b.type = 'button';
      b.dataset.ink = i;
      b.style.background = ik.color;
      b.title = ik.name;
      b.setAttribute('aria-label', '文字颜色：' + ik.name);
      inkRow.appendChild(b);
    });
    inkBlock.appendChild(inkRow);
    side.appendChild(inkBlock);

    /* 自定义底图 */
    var bgBlock = el('div', 'side-block');
    bgBlock.innerHTML =
      '<div class="side-label"><span>底图 BACKGROUND</span><span>覆盖底版</span></div>' +
      '<div class="tool-row">' +
      '<button type="button" class="tool" id="btnUploadBg">上传底图</button>' +
      '<button type="button" class="tool" id="btnClearBg">清除底图</button></div>' +
      '<input type="file" id="bgFile" accept="image/*" hidden>';
    side.appendChild(bgBlock);

    /* 文字 */
    var txtBlock = el('div', 'side-block');
    txtBlock.innerHTML =
      '<div class="field"><label for="msgInput">留言 <span id="msgCount">0/40</span></label>' +
      '<textarea id="msgInput" maxlength="40" placeholder="写一句想留在这间房里的话"></textarea></div>' +
      '<div class="field"><label for="signInput">署名 <span id="signCount">0/10</span></label>' +
      '<input id="signInput" maxlength="10" placeholder="你的名字（可不填）"></div>';
    side.appendChild(txtBlock);

    /* 画笔 */
    var brushBlock = el('div', 'side-block');
    brushBlock.innerHTML =
      '<div class="side-label"><span>画笔 BRUSH</span><span id="brushState">关</span></div>' +
      '<div class="tool-row"><button type="button" class="tool" id="btnBrush">开启画笔</button></div>' +
      '<div class="brush-colors" id="brushColors">' +
      '<button type="button" data-c="#241a3d" class="brush-color on" style="background:#241a3d" aria-label="墨紫"></button>' +
      '<button type="button" data-c="#ff5fa6" class="brush-color" style="background:#ff5fa6" aria-label="粉"></button>' +
      '<button type="button" data-c="#8fe9cb" class="brush-color" style="background:#8fe9cb" aria-label="薄荷"></button>' +
      '<button type="button" data-c="#6fd9f5" class="brush-color" style="background:#6fd9f5" aria-label="蓝"></button>' +
      '<button type="button" data-c="#ffd27a" class="brush-color" style="background:#ffd27a" aria-label="黄"></button>' +
      '<button type="button" data-c="#ff4f6d" class="brush-color" style="background:#ff4f6d" aria-label="红"></button>' +
      '</div>';
    side.appendChild(brushBlock);

    /* 贴图：不限原尺寸，自动降到画布像素精度 */
    var imgBlock = el('div', 'side-block');
    imgBlock.innerHTML =
      '<div class="side-label"><span>贴图 IMG</span><span>自动适配像素</span></div>' +
      '<div class="tool-row"><button type="button" class="tool" id="btnUploadImg">上传图片贴图</button></div>' +
      '<input type="file" id="imgFile" accept="image/*" hidden>';
    side.appendChild(imgBlock);

    /* 选中操作（编辑键：浅底幽灵按钮） */
    var selBlock = el('div', 'side-block');
    selBlock.appendChild(el('div', 'side-label', '<span>选中 SEL</span><span id="selInfo">未选中</span>'));
    var selTools = el('div', 'tool-row');
    selTools.innerHTML =
      '<button type="button" class="tool" id="btnScaleDown">缩小</button>' +
      '<button type="button" class="tool" id="btnScaleUp">放大</button>' +
      '<button type="button" class="tool" id="btnRotL">左转</button>' +
      '<button type="button" class="tool" id="btnRotR">右转</button>' +
      '<button type="button" class="tool" id="btnFront">置顶</button>' +
      '<button type="button" class="tool" id="btnDel">删除</button>';
    selBlock.appendChild(selTools);
    side.appendChild(selBlock);

    /* 输出（保存 / 导出：实心强调按钮，与编辑键区分） */
    var outBlock = el('div', 'side-block');
    outBlock.innerHTML =
      '<div class="tool-row export-row">' +
      '<button type="button" class="tool action" id="btnSave">保存本机</button>' +
      '<button type="button" class="tool action" id="btnPng">导出 PNG</button></div>';
    side.appendChild(outBlock);

    var bar = el('footer', 'studio-bar');
    bar.innerHTML =
      '<span class="stat">贴纸 <b id="statStickers">0</b>/' + MAX_STICKERS + '</span>' +
      '<span class="stat">底版 <b id="statTpl">01</b></span>' +
      '<span class="sep"></span>' +
      (readonly
        ? '<button type="button" class="mini-btn" id="btnAgain">再写一张</button><button type="button" class="mini-btn" id="btnPngV">下载 PNG</button>'
        : '<span>ESC 关闭 · 拖标题栏移动窗口</span>');

    root.appendChild(panelStickers);
    root.appendChild(panelCanvas);
    root.appendChild(side);
    root.appendChild(bar);
    host.appendChild(root);

    var $ = function (sel) { return root.querySelector(sel); };
    var gridEl = $('#stickerGrid');
    var stampRowEl = $('#stampRow');
    var msgEl = $('#msgInput');
    var signEl = $('#signInput');
    var countEl = $('#stickerCount');
    var msgCountEl = $('#msgCount');
    var signCountEl = $('#signCount');
    var selInfoEl = $('#selInfo');
    var statStickersEl = $('#statStickers');
    var statTplEl = $('#statTpl');
    var tplNameEl = $('#tplName');
    var frameNameEl = $('#frameName');

    msgEl.value = state.msg;
    signEl.value = state.sign;

    /* --------- 渲染 --------- */
    function drawItem(g, it) {
      var size = 24 * it.s;
      var dw = size, dh = it.iw ? size * (it.ih / it.iw) : size;
      g.save();
      g.translate(it.x, it.y);
      g.rotate(it.r * Math.PI / 180);
      if (it.kind === 'image' && it.imgEl) {
        g.drawImage(it.imgEl, -dw / 2, -dh / 2, dw, dh);
      } else {
        var img = S.sticker(it.id);
        if (!img) return;
        g.drawImage(img, -size / 2, -size / 2, size, size);
      }
      g.restore();
    }

    function drawStrokes(g) {
      for (var i = 0; i < state.strokes.length; i++) {
        var st = state.strokes[i];
        if (!st.pts.length) continue;
        g.strokeStyle = st.color;
        g.lineWidth = st.size;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(st.pts[0].x, st.pts[0].y);
        for (var k = 1; k < st.pts.length; k++) g.lineTo(st.pts[k].x, st.pts[k].y);
        if (st.pts.length === 1) g.lineTo(st.pts[0].x + 0.1, st.pts[0].y + 0.1);
        g.stroke();
      }
    }

    function drawFrame(g) {
      var f = state.frame, m = 10;
      if (f === 0) {
        g.strokeStyle = 'rgba(255,246,233,.92)';
        g.lineWidth = 3;
        g.strokeRect(m, m, CW - m * 2, CH - m * 2);
      } else if (f === 1) {
        g.strokeStyle = '#241a3d'; g.lineWidth = 3;
        g.strokeRect(m, m, CW - m * 2, CH - m * 2);
        g.strokeStyle = '#ff8fca'; g.lineWidth = 2;
        g.strokeRect(m + 6, m + 6, CW - (m + 6) * 2, CH - (m + 6) * 2);
      } else if (f === 2) {
        g.strokeStyle = 'rgba(255,246,233,.6)'; g.lineWidth = 2;
        g.strokeRect(m, m, CW - m * 2, CH - m * 2);
        for (var x = m + 10; x <= CW - m - 10; x += 20) {
          P.circle(g, x, m + 2, 3, '#fffdf6');
          P.circle(g, x, CH - m - 2, 3, '#ffd0e6');
        }
        for (var y = m + 12; y <= CH - m - 12; y += 20) {
          P.circle(g, m + 2, y, 3, '#ffd0e6');
          P.circle(g, CW - m - 2, y, 3, '#fffdf6');
        }
      } else if (f === 3) {
        g.strokeStyle = 'rgba(255,246,233,.8)'; g.lineWidth = 2;
        g.strokeRect(m, m, CW - m * 2, CH - m * 2);
        var cs = [[m + 8, m + 8], [CW - m - 8, m + 8], [m + 8, CH - m - 8], [CW - m - 8, CH - m - 8]];
        for (var c = 0; c < cs.length; c++) P.sparkle(g, cs[c][0], cs[c][1], 5, '#ffd27a', '#fff');
      } else if (f === 4) {
        g.strokeStyle = '#241a3d'; g.lineWidth = 2;
        g.setLineDash([10, 8]);
        g.strokeRect(m, m, CW - m * 2, CH - m * 2);
        g.setLineDash([]);
      }
    }

    function drawStamp(g) {
      var sx = CW - 96, sy = 24, sw = 66, sh = 78;
      g.fillStyle = 'rgba(36,26,61,.32)';
      g.fillRect(sx + 4, sy + 4, sw, sh);
      g.fillStyle = '#fffdf6';
      g.fillRect(sx, sy, sw, sh);
      g.strokeStyle = '#241a3d';
      g.lineWidth = 2;
      g.strokeRect(sx + 1, sy + 1, sw - 2, sh - 2);

      var av = null;
      if (state.stamp === CUSTOM_STAMP) {
        if (state.stampImg && state.stampImg.imgEl) av = state.stampImg.imgEl;
      } else if (state.stamp > 0) {
        av = S.stampAvatar(state.stamp - 1);
      }
      if (av) {
        g.drawImage(av, sx + 10, sy + 10, sw - 20, 34);
      } else {
        g.fillStyle = '#6fd9f5';
        g.fillRect(sx + 8, sy + 10, sw - 16, 30);
        g.fillStyle = '#ffd27a';
        g.fillRect(sx + 14, sy + 16, 16, 16);
        g.fillStyle = '#ff8fca';
        g.fillRect(sx + 8, sy + 36, sw - 16, 8);
        g.fillStyle = '#241a3d';
        g.fillRect(sx + 10, sy + 52, 30, 2);
        g.fillRect(sx + 10, sy + 58, 20, 2);
        g.fillStyle = '#ff5fa6';
        g.fillRect(sx + 10, sy + 64, 10, 10);
      }
      /* 齿孔 */
      g.fillStyle = '#fff6e9';
      for (var i = 0; i < 6; i++) {
        g.fillRect(sx + 4 + i * 11, sy - 2, 5, 4);
        g.fillRect(sx + 4 + i * 11, sy + sh - 2, 5, 4);
      }
      for (var j = 0; j < 7; j++) {
        g.fillRect(sx - 2, sy + 6 + j * 11, 4, 5);
        g.fillRect(sx + sw - 2, sy + 6 + j * 11, 4, 5);
      }
    }

    function wrapText(g, text, maxW) {
      var lines = [], line = '';
      for (var i = 0; i < text.length; i++) {
        var ch = text[i];
        if (ch === '\n') { lines.push(line); line = ''; continue; }
        var test = line + ch;
        if (g.measureText(test).width > maxW && line) {
          lines.push(line);
          line = ch;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      return lines.slice(0, 3);
    }

    function drawText(g) {
      var msg = (state.msg || '').trim();
      var sign = (state.sign || '').trim();
      if (!msg && !sign) return;
      var inkColor = (INK[state.ink] || INK[0]).color;
      g.font = '600 18px "Noto Sans SC","PingFang SC",sans-serif';
      var lines = msg ? wrapText(g, msg, 300) : [];
      var boxW = 356;
      var boxH = 22 + lines.length * 24 + (sign ? 26 : 4);
      var bx = 24, by = CH - 22 - boxH;

      g.fillStyle = 'rgba(255,95,166,.55)';
      g.fillRect(bx + 5, by + 5, boxW, boxH);
      g.fillStyle = '#fffdf6';
      g.fillRect(bx, by, boxW, boxH);
      g.strokeStyle = '#241a3d';
      g.lineWidth = 3;
      g.strokeRect(bx + 1.5, by + 1.5, boxW - 3, boxH - 3);

      g.fillStyle = inkColor;
      g.font = '600 18px "Noto Sans SC","PingFang SC",sans-serif';
      g.textBaseline = 'top';
      for (var i = 0; i < lines.length; i++) {
        g.fillText(lines[i], bx + 14, by + 12 + i * 24);
      }
      if (sign) {
        g.fillStyle = inkColor;
        g.font = '600 15px "Noto Sans SC","PingFang SC",sans-serif';
        var w = g.measureText('—— ' + sign).width;
        g.fillText('—— ' + sign, bx + boxW - 14 - w, by + boxH - 26);
      }
    }

    function sizeOf(it) { return 24 * it.s; }

    function drawSelection(g) {
      var it = state.items[state.selected];
      if (!it) return;
      var s = sizeOf(it);
      g.save();
      g.translate(it.x, it.y);
      g.rotate(it.r * Math.PI / 180);
      g.lineWidth = 1;
      g.strokeStyle = 'rgba(255,253,246,.95)';
      g.strokeRect(-s / 2 - 3, -s / 2 - 3, s + 6, s + 6);
      g.strokeStyle = 'rgba(36,26,61,.9)';
      g.strokeRect(-s / 2 - 2, -s / 2 - 2, s + 4, s + 4);
      var corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (var i = 0; i < corners.length; i++) {
        var hx = corners[i][0] * (s / 2 + 2), hy = corners[i][1] * (s / 2 + 2);
        g.fillStyle = '#fffdf6';
        g.fillRect(hx - 4, hy - 4, 8, 8);
        g.strokeStyle = '#241a3d';
        g.strokeRect(hx - 4.5, hy - 4.5, 9, 9);
        g.fillStyle = '#ff8fca';
        g.fillRect(hx - 2, hy - 2, 4, 4);
      }
      g.strokeStyle = '#ff8fca';
      g.beginPath();
      g.moveTo(0, -s / 2 - 3);
      g.lineTo(0, -s / 2 - 14);
      g.stroke();
      g.beginPath();
      g.arc(0, -s / 2 - 18, 5, 0, Math.PI * 2);
      g.fillStyle = '#ff8fca';
      g.fill();
      g.strokeStyle = '#241a3d';
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }

    function paint(g, sc) {
      g.save();
      g.setTransform(sc, 0, 0, sc, 0, 0);
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, CW, CH);
      if (state.bgImg && state.bgImg.imgEl) {
        g.drawImage(state.bgImg.imgEl, 0, 0, CW, CH);
      } else {
        var tpl = templates()[state.tpl] || templates()[0];
        g.drawImage(tpl, 0, 0, CW, CH);
      }

      drawFrame(g);
      drawStamp(g);

      for (var i = 0; i < state.items.length; i++) drawItem(g, state.items[i]);
      drawStrokes(g);
      drawText(g);
      if (!readonly && state.selected >= 0) drawSelection(g);
      g.restore();
    }

    function syncFrame() {
      frameNameEl.textContent = FRAMES[state.frame];
      Array.prototype.forEach.call(frameRow.children, function (b) {
        b.setAttribute('aria-pressed', Number(b.dataset.frame) === state.frame ? 'true' : 'false');
      });
    }

    function syncInk() {
      Array.prototype.forEach.call(inkRow.children, function (b) {
        b.classList.toggle('on', Number(b.dataset.ink) === state.ink);
      });
    }

    function render() {
      paint(ctx, 1);
      var stickers = state.items.filter(function (it) { return it.kind !== 'image'; }).length;
      countEl.textContent = stickers + '/' + MAX_STICKERS;
      statStickersEl.textContent = stickers;
      statTplEl.textContent = '0' + (state.tpl + 1);
      tplNameEl.textContent = state.bgImg ? '自定义底图' : TPL[state.tpl].name;
      msgCountEl.textContent = state.msg.length + '/40';
      signCountEl.textContent = state.sign.length + '/10';
      if (state.selected >= 0 && state.items[state.selected]) {
        var it = state.items[state.selected];
        selInfoEl.textContent = (it.id || '') + ' · ' + Math.round(it.s * 100) + '% · ' + Math.round(it.r) + '°';
      } else {
        selInfoEl.textContent = '未选中';
      }
      Array.prototype.forEach.call(gridEl.children, function (b) {
        var n = state.items.filter(function (x) { return x.kind !== 'image'; }).length;
        b.disabled = n >= MAX_STICKERS;
      });
      Array.prototype.forEach.call(stampRowEl.children, function (b) {
        if (b.dataset.stamp !== undefined) {
          b.setAttribute('aria-pressed', Number(b.dataset.stamp) === state.stamp ? 'true' : 'false');
        }
      });
      syncFrame();
      syncInk();
    }

    /* --------- 贴纸面板 --------- */
    function buildStickers(cat) {
      gridEl.innerHTML = '';
      S.STICKER_DEFS.forEach(function (def) {
        if (cat !== 'all' && def.cat !== cat) return;
        var b = el('button', 'sticker-btn');
        b.type = 'button';
        b.title = def.name;
        b.setAttribute('aria-label', '添加贴纸：' + def.name);
        b.dataset.id = def.id;
        b.appendChild(S.sticker(def.id));
        b.addEventListener('click', function () { addSticker(def.id); });
        gridEl.appendChild(b);
      });
      render();
    }

    /* --------- 邮票面板：人物 / 风景 / 可爱 + 上传 --------- */
    function defaultStampMini() {
      var mini = P.canvas(24, 24), mg = P.ctx(mini);
      P.r(mg, 4, 4, 16, 16, '#fffdf6');
      P.r(mg, 7, 7, 10, 7, '#6fd9f5');
      P.r(mg, 9, 9, 6, 4, '#ffd27a');
      P.r(mg, 7, 16, 10, 3, '#ff8fca');
      return mini;
    }

    function buildStamps() {
      stampRowEl.innerHTML = '';

      var b0 = el('button', 'sticker-btn stamp-btn');
      b0.type = 'button';
      b0.title = '默认邮票';
      b0.dataset.stamp = 0;
      b0.appendChild(defaultStampMini());
      b0.addEventListener('click', function () {
        state.stamp = 0;
        state.stampImg = null;
        state.dirty = true;
        render();
      });
      stampRowEl.appendChild(b0);

      var groups = [['person', '人物'], ['scenery', '风景'], ['cute', '可爱']];
      groups.forEach(function (gr) {
        var lab = el('div', 'stamp-group', gr[1]);
        stampRowEl.appendChild(lab);
        S.STAMP_AVATARS.forEach(function (d, i) {
          if (d.group !== gr[0]) return;
          var b = el('button', 'sticker-btn stamp-btn');
          b.type = 'button';
          b.title = d.name;
          b.dataset.stamp = i + 1;
          b.appendChild(P.fitInto(d.draw(), 24, 24));
          b.addEventListener('click', function () {
            state.stamp = i + 1;
            state.stampImg = null;
            state.dirty = true;
            render();
          });
          stampRowEl.appendChild(b);
        });
      });

      var up = el('button', 'sticker-btn stamp-btn stamp-upload');
      up.type = 'button';
      up.title = '上传自己的邮票图案';
      up.dataset.stamp = CUSTOM_STAMP;
      up.innerHTML = '<span class="stamp-plus">+</span>';
      up.addEventListener('click', function () { stampFile.click(); });
      stampRowEl.appendChild(up);
    }

    var SLOTS = [
      [300, 150], [212, 128], [390, 132], [250, 226], [352, 220],
      [168, 186], [430, 186], [300, 96], [150, 96], [452, 96],
      [230, 268], [372, 268], [120, 120], [470, 140], [300, 260]
    ];

    function addSticker(id) {
      var stickers = state.items.filter(function (it) { return it.kind !== 'image'; }).length;
      if (stickers >= MAX_STICKERS) {
        if (opts.onToast) opts.onToast('贴纸最多 ' + MAX_STICKERS + ' 个，先删掉一个再贴');
        return;
      }
      var slot = SLOTS[state.items.length] || [CW / 2, CH / 2];
      state.items.push({ id: id, x: slot[0], y: slot[1], s: 3, r: 0 });
      state.selected = state.items.length - 1;
      state.dirty = true;
      render();
    }

    function clampItem(it) {
      it.s = clamp(it.s, 1.5, 5.2);
      var half = sizeOf(it) / 2;
      it.x = clamp(it.x, half, CW - half);
      it.y = clamp(it.y, half, CH - half);
    }

    /* --------- 指针交互 --------- */
    function pointerPos(e) {
      var r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (CW / r.width),
        y: (e.clientY - r.top) * (CH / r.height)
      };
    }

    function toLocal(it, p) {
      var dx = p.x - it.x, dy = p.y - it.y;
      var a = -it.r * Math.PI / 180;
      return {
        x: dx * Math.cos(a) - dy * Math.sin(a),
        y: dx * Math.sin(a) + dy * Math.cos(a)
      };
    }

    function hit(p) {
      for (var i = state.items.length - 1; i >= 0; i--) {
        var it = state.items[i];
        var l = toLocal(it, p);
        var half = sizeOf(it) / 2 + 4;
        if (Math.abs(l.x) <= half && Math.abs(l.y) <= half) return i;
      }
      return -1;
    }

    function onDown(e) {
      if (readonly) return;
      var p = pointerPos(e);
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
      if (state.brush.on) {
        strokeNow = { color: state.brush.color, size: state.brush.size, pts: [p] };
        state.dirty = true;
        render();
        return;
      }
      var sel = state.selected;
      if (sel >= 0 && state.items[sel]) {
        var it = state.items[sel];
        var l = toLocal(it, p);
        var half = sizeOf(it) / 2;
        var rotDist = Math.hypot(l.x, l.y + half + 18);
        if (rotDist <= 12) {
          drag = {
            mode: 'rot', idx: sel,
            a0: Math.atan2(p.y - it.y, p.x - it.x),
            r0: it.r
          };
          return;
        }
        var corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
        for (var c = 0; c < corners.length; c++) {
          var cx = corners[c][0] * half, cy = corners[c][1] * half;
          if (Math.hypot(l.x - cx, l.y - cy) <= 11) {
            drag = {
              mode: 'scale', idx: sel,
              d0: Math.max(8, Math.hypot(p.x - it.x, p.y - it.y)),
              s0: it.s
            };
            return;
          }
        }
      }
      var idx = hit(p);
      if (idx >= 0) {
        state.selected = idx;
        drag = { mode: 'move', idx: idx, ox: state.items[idx].x - p.x, oy: state.items[idx].y - p.y };
        render();
      } else {
        state.selected = -1;
        drag = null;
        render();
      }
    }

    function onMove(e) {
      var p = pointerPos(e);
      if (strokeNow) {
        var last = strokeNow.pts[strokeNow.pts.length - 1];
        if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 2) strokeNow.pts.push(p);
        state.dirty = true;
        render();
        return;
      }
      if (!drag || readonly) return;
      var it = state.items[drag.idx];
      if (!it) return;
      var p = pointerPos(e);
      if (drag.mode === 'move') {
        it.x = p.x + drag.ox;
        it.y = p.y + drag.oy;
        clampItem(it);
        state.dirty = true;
        render();
      } else if (drag.mode === 'scale') {
        var d = Math.max(8, Math.hypot(p.x - it.x, p.y - it.y));
        it.s = drag.s0 * (d / drag.d0);
        clampItem(it);
        state.dirty = true;
        render();
      } else if (drag.mode === 'rot') {
        var a = Math.atan2(p.y - it.y, p.x - it.x);
        var deg = drag.r0 + (a - drag.a0) * 180 / Math.PI;
        deg = ((deg % 360) + 360) % 360;
        var near = Math.round(deg / 45) * 45;
        if (Math.abs(deg - near) < 10) deg = near;
        it.r = deg;
        state.dirty = true;
        render();
      }
    }

    function onUp() {
      if (strokeNow) {
        if (strokeNow.pts.length) state.strokes.push(strokeNow);
        strokeNow = null;
        render();
        return;
      }
      if (drag && drag.mode === 'rot') {
        var it = state.items[drag.idx];
        if (it) {
          var near = Math.round(it.r / 45) * 45;
          if (Math.abs(it.r - near) < 10) it.r = near;
          it.r = ((it.r % 360) + 360) % 360;
        }
      }
      drag = null;
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    /* --------- 面板事件 --------- */
    Array.prototype.forEach.call(tabs.children, function (btn) {
      btn.addEventListener('click', function () {
        Array.prototype.forEach.call(tabs.children, function (b) {
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        buildStickers(btn.dataset.cat);
      });
    });

    msgEl.addEventListener('input', function () {
      state.msg = msgEl.value.slice(0, 40);
      state.dirty = true;
      render();
    });
    signEl.addEventListener('input', function () {
      state.sign = signEl.value.slice(0, 10);
      state.dirty = true;
      render();
    });

    /* 边框 / 文字色 */
    Array.prototype.forEach.call(frameRow.children, function (b) {
      b.addEventListener('click', function () {
        state.frame = Number(b.dataset.frame);
        state.dirty = true;
        render();
      });
    });
    Array.prototype.forEach.call(inkRow.children, function (b) {
      b.addEventListener('click', function () {
        state.ink = Number(b.dataset.ink);
        state.dirty = true;
        render();
      });
    });

    /* 画笔开关与颜色 */
    var btnBrush = $('#btnBrush');
    var brushStateEl = $('#brushState');
    function syncBrush() {
      btnBrush.textContent = state.brush.on ? '关闭画笔' : '开启画笔';
      brushStateEl.textContent = state.brush.on ? '开' : '关';
      btnBrush.classList.toggle('active', state.brush.on);
      btnBrush.setAttribute('aria-pressed', state.brush.on ? 'true' : 'false');
    }
    btnBrush.addEventListener('click', function () {
      state.brush.on = !state.brush.on;
      state.selected = -1;
      syncBrush();
      render();
    });
    Array.prototype.forEach.call($('#brushColors').children, function (c) {
      c.addEventListener('click', function () {
        state.brush.color = c.dataset.c;
        state.brush.on = true;
        Array.prototype.forEach.call($('#brushColors').children, function (o) { o.classList.remove('on'); });
        c.classList.add('on');
        syncBrush();
      });
    });

    /* 自定义底图：中心裁剪到 300×200 */
    var bgFile = $('#bgFile');
    $('#btnUploadBg').addEventListener('click', function () { bgFile.click(); });
    bgFile.addEventListener('change', function () {
      var f = bgFile.files && bgFile.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var im = new Image();
        im.onload = function () {
          var cw = 300, ch = 200;
          var c = P.canvas(cw, ch);
          var g = c.getContext('2d');
          g.imageSmoothingEnabled = false;
          var scale = Math.max(cw / im.width, ch / im.height);
          var dw = im.width * scale, dh = im.height * scale;
          g.drawImage(im, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
          var dataURL = c.toDataURL('image/jpeg', 0.72);
          var big = new Image();
          big.src = dataURL;
          state.bgImg = { img: dataURL, imgEl: big, iw: cw, ih: ch };
          state.dirty = true;
          render();
          if (opts.onToast) opts.onToast('底图已替换，可在右侧换底版或清除');
        };
        im.onerror = function () { if (opts.onToast) opts.onToast('底图读取失败，请换一张图片'); };
        im.src = reader.result;
      };
      reader.readAsDataURL(f);
      bgFile.value = '';
    });
    $('#btnClearBg').addEventListener('click', function () {
      state.bgImg = null;
      state.dirty = true;
      render();
      if (opts.onToast) opts.onToast('已清除自定义底图');
    });

    /* 自定义邮票：正方形中心裁剪 */
    var stampFile = el('input');
    stampFile.type = 'file';
    stampFile.accept = 'image/*';
    stampFile.hidden = true;
    root.appendChild(stampFile);
    stampFile.addEventListener('change', function () {
      var f = stampFile.files && stampFile.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var im = new Image();
        im.onload = function () {
          var s = 48;
          var c = P.canvas(s, s);
          var g = c.getContext('2d');
          g.imageSmoothingEnabled = false;
          var scale = Math.max(s / im.width, s / im.height);
          var dw = im.width * scale, dh = im.height * scale;
          g.drawImage(im, (s - dw) / 2, (s - dh) / 2, dw, dh);
          var dataURL = c.toDataURL('image/jpeg', 0.75);
          var big = new Image();
          big.src = dataURL;
          state.stampImg = { img: dataURL, imgEl: big };
          state.stamp = CUSTOM_STAMP;
          state.dirty = true;
          render();
          if (opts.onToast) opts.onToast('邮票已换成你的图片');
        };
        im.onerror = function () { if (opts.onToast) opts.onToast('邮票读取失败，请换一张图片'); };
        im.src = reader.result;
      };
      reader.readAsDataURL(f);
      stampFile.value = '';
    });

    /* 上传 PNG 贴图 */
    var imgFile = $('#imgFile');
    $('#btnUploadImg').addEventListener('click', function () { imgFile.click(); });
    imgFile.addEventListener('change', function () {
      var f = imgFile.files && imgFile.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var im = new Image();
        im.onload = function () {
          var maxW = 300, maxH = 200;
          var w = im.width, h = im.height;
          var k = Math.min(maxW / w, maxH / h, 1);
          var cw = Math.max(2, Math.round(w * k)), ch = Math.max(2, Math.round(h * k));
          var c = P.canvas(cw, ch);
          var g = c.getContext('2d');
          g.imageSmoothingEnabled = false;
          g.drawImage(im, 0, 0, cw, ch);
          var dataURL = c.toDataURL('image/png');
          var big = new Image();
          big.src = dataURL;
          state.items.push({ kind: 'image', img: dataURL, imgEl: big, iw: cw, ih: ch, x: CW / 2 + (Math.random() * 40 - 20), y: CH / 2 + (Math.random() * 30 - 15), s: 3, r: 0 });
          state.selected = state.items.length - 1;
          state.dirty = true;
          render();
          if (opts.onToast) opts.onToast('图片已贴到画布，可拖动缩放');
        };
        im.onerror = function () { if (opts.onToast) opts.onToast('图片读取失败，请换一张图片'); };
        im.src = reader.result;
      };
      reader.readAsDataURL(f);
      imgFile.value = '';
    });

    function withSelection(fn) {
      if (state.selected < 0 || !state.items[state.selected]) {
        if (opts.onToast) opts.onToast('先点一下画布里的贴纸');
        return;
      }
      fn(state.items[state.selected], state.selected);
      state.dirty = true;
      render();
    }

    $('#btnScaleUp').addEventListener('click', function () {
      withSelection(function (it) { it.s *= 1.1; clampItem(it); });
    });
    $('#btnScaleDown').addEventListener('click', function () {
      withSelection(function (it) { it.s *= 0.9; clampItem(it); });
    });
    $('#btnRotL').addEventListener('click', function () {
      withSelection(function (it) { it.r = ((it.r - 15) % 360 + 360) % 360; });
    });
    $('#btnRotR').addEventListener('click', function () {
      withSelection(function (it) { it.r = (it.r + 15) % 360; });
    });
    $('#btnFront').addEventListener('click', function () {
      withSelection(function (it, i) {
        state.items.splice(i, 1);
        state.items.push(it);
        state.selected = state.items.length - 1;
      });
    });
    $('#btnDel').addEventListener('click', function () {
      withSelection(function (it, i) {
        state.items.splice(i, 1);
        state.selected = -1;
      });
    });

    function currentData() {
      return {
        tpl: state.tpl,
        frame: state.frame,
        ink: state.ink,
        stamp: state.stamp,
        stampImg: state.stampImg ? { img: state.stampImg.img } : null,
        bgImg: state.bgImg ? { img: state.bgImg.img, iw: state.bgImg.iw, ih: state.bgImg.ih } : null,
        msg: state.msg,
        sign: state.sign,
        strokes: state.strokes.map(function (st) {
          var flat = [];
          st.pts.forEach(function (p) { flat.push(Math.round(p.x), Math.round(p.y)); });
          return [st.color, st.size, flat];
        }),
        items: state.items.map(function (it) {
          var o = { id: it.id, x: Math.round(it.x), y: Math.round(it.y), s: it.s, r: Math.round(it.r) };
          if (it.kind === 'image') { o.kind = 'image'; o.img = it.img; o.iw = it.iw; o.ih = it.ih; }
          return o;
        })
      };
    }

    $('#btnSave').addEventListener('click', function () {
      Share.store(Share.LS.draft, currentData());
      state.dirty = false;
      if (opts.onToast) opts.onToast('已保存在这台设备上');
    });

    function downloadPNG() {
      paintToBlob(function (blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'pixel-postcard-' + (Share.code ? Share.code() : '01') + '.png';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          URL.revokeObjectURL(a.href);
          a.remove();
        }, 4000);
        state.dirty = false;
        if (opts.onToast) opts.onToast('明信片已导出为 PNG');
      });
    }

    function paintToBlob(cb) {
      var out = P.canvas(CW * 2, CH * 2);
      var g = out.getContext('2d');
      var done = function () {
        paint(g, 2);
        if (out.toBlob) out.toBlob(cb, 'image/png');
        else cb(null);
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(done);
      else done();
    }

    $('#btnPng').addEventListener('click', downloadPNG);
    var pngV = $('#btnPngV');
    if (pngV) pngV.addEventListener('click', downloadPNG);

    var again = $('#btnAgain');
    if (again && opts.onAgain) again.addEventListener('click', opts.onAgain);

    /* 键盘 */
    function onKey(e) {
      if (readonly) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (state.selected >= 0) {
          state.items.splice(state.selected, 1);
          state.selected = -1;
          state.dirty = true;
          render();
          e.preventDefault();
        }
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        if (state.selected >= 0) {
          var it = state.items[state.selected];
          var step = e.shiftKey ? 10 : 2;
          if (e.key === 'ArrowLeft') it.x -= step;
          if (e.key === 'ArrowRight') it.x += step;
          if (e.key === 'ArrowUp') it.y -= step;
          if (e.key === 'ArrowDown') it.y += step;
          clampItem(it);
          state.dirty = true;
          render();
          e.preventDefault();
        }
      }
    }
    document.addEventListener('keydown', onKey);

    /* 初始化 */
    TPL.forEach(function (t, i) {
      var b = el('button', 'tpl');
      b.type = 'button';
      b.dataset.tpl = i;
      b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      b.setAttribute('aria-label', '底版：' + t.name);
      var thumb = P.fitInto(templates()[i], 72, 48);
      b.appendChild(thumb);
      var nm = el('span', 'tpl-name', t.name);
      b.appendChild(nm);
      b.addEventListener('click', function () {
        state.tpl = i;
        state.bgImg = null;
        state.dirty = true;
        Array.prototype.forEach.call(tplGrid.children, function (o, k) {
          o.setAttribute('aria-pressed', k === i ? 'true' : 'false');
        });
        render();
      });
      tplGrid.appendChild(b);
    });

    buildStickers('all');
    buildStamps();
    render();

    var api = {
      el: root,
      canvas: canvas,
      getData: currentData,
      isDirty: function () { return state.dirty; },
      markClean: function () { state.dirty = false; },
      setData: function (data) {
        if (!data) return;
        state.tpl = clamp(Number(data.tpl) || 0, 0, TPL.length - 1);
        state.frame = clamp(Number(data.frame) || 0, 0, FRAMES.length - 1);
        state.ink = clamp(Number(data.ink) || 0, 0, INK.length - 1);
        state.stamp = clamp(Number(data.stamp) || 0, 0, CUSTOM_STAMP);
        state.msg = String(data.msg || '').slice(0, 40);
        state.sign = String(data.sign || '').slice(0, 10);
        if (data.stampImg && data.stampImg.img) {
          var sim = new Image();
          sim.onload = function () { render(); };
          sim.src = data.stampImg.img;
          state.stampImg = { img: data.stampImg.img, imgEl: sim };
        } else {
          state.stampImg = null;
        }
        if (data.bgImg && data.bgImg.img) {
          var bg = new Image();
          bg.onload = function () { render(); };
          bg.src = data.bgImg.img;
          state.bgImg = { img: data.bgImg.img, iw: data.bgImg.iw || 300, ih: data.bgImg.ih || 200 };
        } else {
          state.bgImg = null;
        }
        state.items = (data.items || []).slice(0, MAX_STICKERS + 3).map(function (it) {
          var o = { id: it.id, x: Number(it.x) || CW / 2, y: Number(it.y) || CH / 2, s: clamp(Number(it.s) || 3, 1.5, 5.2), r: Number(it.r) || 0 };
          if (it.kind === 'image') {
            o.kind = 'image'; o.img = it.img; o.iw = it.iw; o.ih = it.ih;
            if (it.img) {
              var im = new Image();
              im.onload = function () { render(); };
              im.src = it.img;
              o.imgEl = im;
            }
          }
          return o;
        });
        state.strokes = (data.strokes || []).map(function (st) {
          var pts = [];
          var flat = st[2] || [];
          for (var q = 0; q + 1 < flat.length; q += 2) pts.push({ x: flat[q], y: flat[q + 1] });
          return { color: st[0] || '#241a3d', size: Number(st[1]) || 3, pts: pts };
        });
        state.selected = -1;
        state.dirty = false;
        msgEl.value = state.msg;
        signEl.value = state.sign;
        Array.prototype.forEach.call(tplGrid.children, function (o, i) {
          o.setAttribute('aria-pressed', i === state.tpl ? 'true' : 'false');
        });
        render();
      },
      snapshot: function () { return canvas.toDataURL('image/png'); },
      focus: function () { canvas.focus && canvas.focus(); },
      destroy: function () {
        document.removeEventListener('keydown', onKey);
        root.remove();
      }
    };

    return api;
  }

  return { create: create, CW: CW, CH: CH, TPL: TPL, INK: INK, FRAMES: FRAMES, MAX_STICKERS: MAX_STICKERS };
})();

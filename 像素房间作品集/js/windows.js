/* =========================================================
   windows.js — 从物件里长出来的像素窗口
   FLIP 展开 / 拖拽 / 作品切换 / 编辑器
   ========================================================= */
window.Win = (function () {
  'use strict';
  var SITE = window.SITE;
  var WORKS = window.WORKS;
  var S = window.SPR;

  var layer = document.getElementById('winLayer');
  var current = null;
  var lastFocus = null;

  var CFG = {
    album: { w: 920, h: 580, en: 'ARTBOOK', cn: '绘画册', sub: 'DRAWING WORKS', foot: '← → 翻页 · 四个系列' },
    folder: { w: 826, h: 700, en: 'FOLDER', cn: '文件夹', sub: 'DESIGN PROJECTS', foot: '先选作品类型，再看项目图片与设计说明' },
    card: { w: 780, h: 600, en: 'PROFILE', cn: '个人简介', sub: 'ABOUT ME', foot: 'PROFILE · 邮箱与社交账号真实有效' },
    desktop: { w: 720, h: 520, en: 'DESKTOP', cn: '我的电脑', sub: 'WINDOWS DESKTOP', foot: '点击图标打开内容 · ESC 返回' },
    mailbox: { w: 980, h: 648, en: 'MAILBOX', cn: '信箱', sub: 'POSTCARD STUDIO', foot: '制作 · 保存 · 导出 PNG' },
    photo: { w: 860, h: 600, en: 'PHOTO', cn: '相片', sub: 'WALL FRAME', foot: '墙上拍下的生活瞬间 · ESC 关闭' },
  };

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }

  function reduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---------------- 作品弹框 ---------------- */

  function buildGallery(list, mode, footText, leadText) {
    var wrap = el('div', 'gal');
    if (mode === 'album') wrap.dataset.mode = 'album';
    wrap.innerHTML =
      '<aside class="gal-text">' +
        '<div class="gal-text-tag">' + (mode === 'album' ? '关于画画' : '关于记录') + '</div>' +
        (leadText ? '<p class="gal-lead">' + leadText + '</p>' : '') +
      '</aside>' +
      '<div class="gal-main">' +
        '<div class="gal-stage">' +
          '<canvas class="gal-canvas" width="200" height="133"></canvas>' +
          '<div class="gal-wipe" aria-hidden="true"></div>' +
          '<div class="gal-burst" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
        '</div>' +
        '<div class="gal-side">' +
          '<div class="gal-kicker"></div>' +
          '<h2 class="gal-title"><span class="gal-cn"></span><em class="gal-en"></em></h2>' +
          '<p class="gal-desc"></p>' +
          '<dl class="gal-meta"></dl>' +
          '<div class="gal-nav">' +
            '<button type="button" class="gal-prev" aria-label="上一张">← PREV</button>' +
            '<button type="button" class="gal-next" aria-label="下一张">NEXT →</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="gal-thumbs" role="tablist" aria-label="作品缩略图"></div>';

    var canvas = wrap.querySelector('.gal-canvas');
    var wipe = wrap.querySelector('.gal-wipe');
    var burst = wrap.querySelector('.gal-burst');
    var kicker = wrap.querySelector('.gal-kicker');
    var cn = wrap.querySelector('.gal-cn');
    var en = wrap.querySelector('.gal-en');
    var desc = wrap.querySelector('.gal-desc');
    var meta = wrap.querySelector('.gal-meta');
    var thumbs = wrap.querySelector('.gal-thumbs');
    var side = wrap.querySelector('.gal-side');
    var idx = 0;

    list.forEach(function (item, i) {
      var b = el('button', 'thumb');
      b.type = 'button';
      b.dataset.i = i;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', item.title);
      b.setAttribute('aria-current', i === 0 ? 'true' : 'false');
      var c = document.createElement('canvas');
      c.width = 200;
      c.height = 133;
      WORKS.paintInto(item.id, c);
      b.appendChild(c);
      b.addEventListener('click', function () { go(i, true); });
      thumbs.appendChild(b);
    });

    function paint() {
      WORKS.paintInto(list[idx].id, canvas);
    }

    function sync() {
      var item = list[idx];
      kicker.textContent = (mode === 'album' ? 'SERIES ' : 'FRAME ') + ('0' + (idx + 1)).slice(-2) + ' / 0' + list.length;
      cn.textContent = item.title;
      en.textContent = item.en;
      desc.textContent = item.desc;
      meta.innerHTML =
        '<dt>年份</dt><dd>' + item.year + '</dd>' +
        '<dt>类型</dt><dd>' + item.role + '</dd>' +
        '<dt>工具</dt><dd>' + item.tools + '</dd>' +
        '<dt>画幅</dt><dd>' + item.size + '</dd>' +
        '<dt>标签</dt><dd>' + item.tags.join(' / ') + '</dd>';
      Array.prototype.forEach.call(thumbs.children, function (b, i) {
        b.setAttribute('aria-current', i === idx ? 'true' : 'false');
      });
    }

    function go(i, animate) {
      idx = (i + list.length) % list.length;
      if (!animate || reduced()) {
        paint();
        sync();
        return;
      }
      wipe.classList.remove('run');
      void wipe.offsetWidth;
      wipe.classList.add('run');
      burst.classList.remove('run');
      setTimeout(function () {
        paint();
        sync();
        side.animate(
          [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }],
          { duration: 220, easing: 'steps(3, end)' }
        );
        burst.classList.add('run');
      }, 95);
    }

    wrap.querySelector('.gal-prev').addEventListener('click', function () { go(idx - 1, true); });
    wrap.querySelector('.gal-next').addEventListener('click', function () { go(idx + 1, true); });

    paint();
    sync();

    return {
      el: wrap,
      prev: function () { go(idx - 1, true); },
      next: function () { go(idx + 1, true); },
      reveal: function () {
        /* 内容显影：scanline 一次 */
        if (reduced()) return;
        var stage = wrap.querySelector('.gal-stage');
        stage.animate(
          [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }],
          { duration: 360, easing: 'steps(5, end)' }
        );
        var b = wrap.querySelector('.gal-burst');
        setTimeout(function () { b.classList.add('run'); }, 320);
      }
    };
  }

  /* ---------------- 设计作品（文件夹） ---------------- */

  /* ---------------- 墙面相片 ---------------- */

  function buildDesktop() {
    var wrap = el('div', 'xp-desktop');
    wrap.innerHTML =
      '<div class="xd-wall" aria-hidden="true">' +
        '<span class="xd-cloud c1"></span>' +
        '<span class="xd-cloud c2"></span>' +
        '<span class="xd-cloud c3"></span>' +
        '<span class="xd-fence" aria-hidden="true"></span>' +
        '<span class="xd-sheep s1"><span class="xd-slot" data-sprite="sheep"></span></span>' +
        '<span class="xd-sheep s2"><span class="xd-slot" data-sprite="sheep"></span></span>' +
        '<span class="xd-sheep s3"><span class="xd-slot" data-sprite="sheep"></span></span>' +
        '<span class="xd-sheep s4"><span class="xd-slot" data-sprite="sheep"></span></span>' +
      '</div>' +
      '<div class="xd-icons">' +
        '<button type="button" class="xd-icon" data-open="card"><span class="xd-canvas" data-sprite="studentCard"></span><span class="xd-label">个人简介</span></button>' +
        '<button type="button" class="xd-icon" data-open="folder"><span class="xd-canvas" data-sprite="folder"></span><span class="xd-label">设计作品</span></button>' +
      '</div>';
    wrap.querySelectorAll('.xd-slot, .xd-canvas').forEach(function (slot) {
      var src = S[slot.dataset.sprite]();
      var c = document.createElement('canvas');
      c.width = src.width; c.height = src.height;
      var gg = c.getContext('2d');
      gg.imageSmoothingEnabled = false;
      gg.drawImage(src, 0, 0);
      slot.appendChild(c);
    });
    wrap.querySelectorAll('.xd-icon').forEach(function (b) {
      b.addEventListener('click', function () { open(b.dataset.open, b); });
    });
    return { el: wrap };
  }

  function buildPhoto(item) {
    var wrap = el('div', 'pv');
    var tags = (item.tags || []).map(function (tg) { return '<span>' + tg + '</span>'; }).join('');
    wrap.innerHTML =
      '<div class="pv-stage"><img src="' + item.src + '" alt="' + item.title + '"></div>' +
      '<aside class="pv-side">' +
        '<div class="pv-kicker">WALL FRAME</div>' +
        '<h2 class="pv-title"><span class="pv-cn">' + item.title + '</span><em class="pv-en">' + item.en + '</em></h2>' +
        '<p class="pv-desc">' + item.desc + '</p>' +
        '<div class="pv-tags">' + tags + '</div>' +
      '</aside>';
    return { el: wrap };
  }

  function buildProjects() {
    var PJ = SITE.projects;
    var wrap = el('div', 'pj');
    wrap.innerHTML =
      '<div class="pj-head">' +
        '<h2>设计作品</h2>' +
        '<p class="pj-lead">' + PJ.lead + '</p>' +
      '</div>' +
      '<div class="pj-filters" role="tablist" aria-label="作品类型"></div>' +
      '<div class="pj-keywords"></div>' +
      '<div class="pj-main">' +
        '<div class="pj-stage">' +
          '<canvas class="pj-canvas" width="400" height="267"></canvas>' +
          '<div class="pj-empty"><span>作品图片<br>待补充</span></div>' +
        '</div>' +
        '<div class="pj-side">' +
          '<div class="pj-kicker"></div>' +
          '<h3 class="pj-title"></h3>' +
          '<dl class="pj-meta"></dl>' +
          '<p class="pj-desc"></p>' +
        '</div>' +
      '</div>' +
      '<div class="pj-thumbs" role="tablist" aria-label="项目列表"></div>';

    var filters = wrap.querySelector('.pj-filters');
    var keywords = wrap.querySelector('.pj-keywords');
    var canvas = wrap.querySelector('.pj-canvas');
    var empty = wrap.querySelector('.pj-empty');
    var kicker = wrap.querySelector('.pj-kicker');
    var title = wrap.querySelector('.pj-title');
    var meta = wrap.querySelector('.pj-meta');
    var desc = wrap.querySelector('.pj-desc');
    var thumbs = wrap.querySelector('.pj-thumbs');

    var gi = 0, ii = 0;
    var imgCache = {};
    function current() { return PJ.groups[gi].items[ii]; }

    function getImg(src) {
      if (!src) return Promise.resolve(null);
      if (imgCache[src]) return Promise.resolve(imgCache[src]);
      return new Promise(function (res) {
        var im = new Image();
        im.onload = function () { imgCache[src] = im; res(im); };
        im.onerror = function () { res(null); };
        im.src = src;
      });
    }

    function cover(ctx, w, h, img) {
      ctx.fillStyle = '#f6f0e6';
      ctx.fillRect(0, 0, w, h);
      if (!img) return;
      var ir = img.width / img.height, tr = w / h;
      var sw, sh, sx, sy;
      if (ir > tr) { sh = img.height; sw = sh * tr; sx = (img.width - sw) / 2; sy = 0; }
      else { sw = img.width; sh = sw / tr; sx = 0; sy = (img.height - sh) / 2; }
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    }

    function renderStage(item) {
      var ctx = canvas.getContext('2d');
      if (!item.src) {
        cover(ctx, canvas.width, canvas.height, null);
        ctx.fillStyle = 'rgba(36,26,61,.55)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '16px "ZCOOL QingKe HuangYou", "Noto Sans SC", sans-serif';
        ctx.fillText('作品图片 待补充', canvas.width / 2, canvas.height / 2);
        canvas.style.display = '';
        empty.style.display = 'none';
        return;
      }
      getImg(item.src).then(function (im) {
        cover(ctx, canvas.width, canvas.height, im);
        if (im) { canvas.style.display = ''; empty.style.display = 'none'; }
        else { canvas.style.display = 'none'; empty.style.display = ''; }
      });
    }

    function sync() {
      var g = PJ.groups[gi];
      var item = current();
      kicker.textContent = g.name + ' · ' + ('0' + (ii + 1)).slice(-2) + ' / 0' + g.items.length;
      title.textContent = item.title;
      desc.textContent = g.desc || '';
      meta.innerHTML =
        '<dt>年份</dt><dd>' + (g.year || '—') + '</dd>' +
        '<dt>角色</dt><dd>' + (g.role || '—') + '</dd>' +
        '<dt>工具</dt><dd>' + (g.tools || '—') + '</dd>' +
        (g.award ? '<dt>奖项</dt><dd class="pj-award">' + g.award + '</dd>' : '');
      keywords.innerHTML = g.keywords.map(function (k) { return '<span>' + k + '</span>'; }).join('');
      renderStage(item);
      Array.prototype.forEach.call(filters.children, function (b, i) {
        b.setAttribute('aria-current', i === gi ? 'true' : 'false');
      });
      Array.prototype.forEach.call(thumbs.children, function (b, i) {
        b.setAttribute('aria-current', i === ii ? 'true' : 'false');
      });
    }

    PJ.groups.forEach(function (g, i) {
      var b = el('button', 'pj-chip');
      b.type = 'button';
      b.textContent = g.name;
      b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { gi = i; ii = 0; buildThumbs(); sync(); });
      filters.appendChild(b);
    });

    function buildThumbs() {
      thumbs.innerHTML = '';
      PJ.groups[gi].items.forEach(function (item, i) {
        var b = el('button', 'thumb');
        b.type = 'button';
        b.dataset.i = i;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', item.title);
        var c = document.createElement('canvas');
        c.width = 200; c.height = 133;
        var ctx = c.getContext('2d');
        cover(ctx, 200, 133, null);
        getImg(item.src).then(function (im) { cover(ctx, 200, 133, im); });
        b.appendChild(c);
        b.addEventListener('click', function () { ii = i; sync(); });
        thumbs.appendChild(b);
      });
    }

    buildThumbs();
    sync();
    return { el: wrap };
  }

  /* ---------------- 学生卡 ---------------- */

  function buildCard() {
    var card = SITE.card;
    var wrap = el('div', 'xp-card');

    var langRows = card.languages.map(function (l) {
      var cells = '';
      for (var k = 1; k <= 5; k++) cells += '<i class="' + (k <= l.level ? 'on' : '') + '"></i>';
      return '<div class="lang-row"><em>' + l.name + '</em><span class="lang-bar">' + cells + '</span></div>';
    }).join('');
    var skillTags = card.skills.map(function (s) { return '<span>' + s + '</span>'; }).join('');
    var links = SITE.links.map(function (l) { return '<div><em>' + l[0] + '</em><span>' + l[1] + '</span></div>'; }).join('');

    var awardRows = card.awards.map(function (a) {
      return '<div class="award-row">' +
        '<span class="award-year">' + a.year + '</span>' +
        '<div class="award-main"><b>' + a.title + '</b><span>' + a.meta + '</span></div>' +
      '</div>';
    }).join('');

    var campusBlocks = card.campus.map(function (g) {
      var items = g.items.map(function (it) { return '<p>' + it + '</p>'; }).join('');
      return '<div class="campus-group"><em>' + g.group + '</em><div class="campus-items">' + items + '</div></div>';
    }).join('');

    wrap.innerHTML =
      '<div class="xp-idbar">' +
        '<img class="xp-avatar" src="' + card.photo + '" alt="' + card.name + ' 的照片" draggable="false" onerror="this.style.opacity=0">' +
        '<div class="xp-who">' +
          '<div class="xp-name">' + card.name + '<span>' + card.en + '</span></div>' +
          '<div class="xp-status">' + card.status + '</div>' +
          '<div class="xp-edu">' + card.education + '<small>' + card.eduYear + '</small></div>' +
        '</div>' +
      '</div>' +
      '<fieldset class="xp-group"><legend>获奖经历</legend><div class="award-list">' + awardRows + '</div></fieldset>' +
      '<fieldset class="xp-group"><legend>在校经历</legend><div class="campus-list">' + campusBlocks + '</div></fieldset>' +
      '<div class="xp-row">' +
        '<fieldset class="xp-group xp-half"><legend>技能标签</legend><div class="idv-tags">' + skillTags + '</div></fieldset>' +
        '<fieldset class="xp-group xp-half"><legend>语言能力</legend><div class="lang-list">' + langRows + '</div></fieldset>' +
      '</div>' +
      '<fieldset class="xp-group"><legend>自我评价</legend><p class="xp-intro">' + card.selfIntro + '</p></fieldset>' +
      '<div class="idv-lines">' + links + '</div>' +
      '<div class="cv-foot"><button type="button" data-act="copy">复制邮箱</button>' +
      '<button type="button" data-act="mail">写邮件</button>' +
      '<button type="button" data-act="cv">打开设计作品</button></div>';

    wrap.querySelector('[data-act="copy"]').addEventListener('click', function () {
      UI.copy(SITE.email);
      UI.toast('邮箱已复制 · ' + SITE.email);
    });
    wrap.querySelector('[data-act="mail"]').addEventListener('click', function () {
      location.href = 'mailto:' + SITE.email;
    });
    wrap.querySelector('[data-act="cv"]').addEventListener('click', function () {
      open('folder', null);
    });
    return { el: wrap };
  }

  /* ---------------- 打开 / 关闭 ---------------- */

  function build(type, main, options) {
    if (type === 'album') return buildGallery(SITE.series, 'album', CFG.album.foot, SITE.seriesLead);
    if (type === 'folder') return buildProjects();
    if (type === 'desktop') return buildDesktop();
    if (type === 'card') return buildCard();
    if (type === 'photo') return buildPhoto(options && options.photo);
    return null;
  }

  function open(type, origin, options) {
    options = options || {};
    if (current) close(true);
    var cfg = CFG[type];
    if (!cfg) return;

    lastFocus = document.activeElement;
    var win = el('div', 'win');
    win.style.setProperty('--w', cfg.w + 'px');
    win.style.setProperty('--h', cfg.h + 'px');
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'false');
    win.setAttribute('aria-label', cfg.cn + '窗口');

    var bar = el('div', 'win-bar');
    var isXp = type === 'card' || type === 'folder' || type === 'desktop';
    if (isXp) win.classList.add('win-xp');
    bar.innerHTML = isXp
      ? '<span class="xp-ico" aria-hidden="true"></span>' +
        '<span class="win-title">' + cfg.en + '<span>' + cfg.cn + '</span></span>' +
        '<span class="win-sub">' + cfg.sub + '</span>' +
        '<span class="win-xp-btns">' +
          '<button type="button" class="xp-btn" aria-label="最小化">_</button>' +
          '<button type="button" class="xp-btn" aria-label="最大化">□</button>' +
          '<button type="button" class="xp-btn close" aria-label="关闭">×</button>' +
        '</span>'
      : '<span class="dots"><i></i><i></i><i></i></span>' +
        '<span class="win-title">' + cfg.en + '<span>' + cfg.cn + '</span></span>' +
        '<span class="win-sub">' + cfg.sub + '</span>' +
        '<button type="button" class="win-x" aria-label="关闭">×</button>';
    var sheen = el('span', 'win-sheen');
    bar.appendChild(sheen);

    var main = el('div', 'win-main');
    var foot = el('div', 'win-foot');
    foot.innerHTML = '<span>' + cfg.foot + '</span><span class="foot-hint">ESC CLOSE</span>';

    win.appendChild(bar);
    win.appendChild(main);
    if (type !== 'mailbox' || options.readonly) win.appendChild(foot);
    layer.appendChild(win);

    /* 居中 */
    var w = win.offsetWidth, h = win.offsetHeight;
    win.style.left = Math.max(8, (window.innerWidth - w) / 2) + 'px';
    win.style.top = Math.max(8, (window.innerHeight - h) / 2) + 'px';

    var api = { el: win, main: main, foot: foot };

    if (type === 'mailbox') {
      var studio = Studio.create(main, {
        readonly: !!options.readonly,
        onToast: function (msg) { UI.toast(msg); },
        onAgain: function () {
          studio.destroy();
          studio = Studio.create(main, { onToast: function (msg) { UI.toast(msg); } });
          api.studio = studio;
          win.querySelector('.win-sub').textContent = 'POSTCARD STUDIO';
        }
      });
      api.studio = studio;
      if (options.data) studio.setData(options.data);
      if (options.readonly) {
        win.querySelector('.win-title').innerHTML = 'MAILBOX<span>信箱 · 收到一张明信片</span>';
        foot.innerHTML = '<span>这是一张还原好的明信片</span><span class="foot-hint">ESC CLOSE</span>';
      }
    } else {
      var view = build(type, main, options);
      if (view) {
        main.appendChild(view.el);
        api.prev = view.prev;
        api.next = view.next;
        api.reveal = view.reveal;
      }
    }

    /* FLIP 展开 */
    var r = win.getBoundingClientRect();
    var o = origin ? origin.getBoundingClientRect() : r;
    var dx = (o.left + o.width / 2) - (r.left + r.width / 2);
    var dy = (o.top + o.height / 2) - (r.top + r.height / 2);
    var sc = Math.max(0.08, Math.min(o.width / r.width, o.height / r.height));

    if (!reduced()) {
      win.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')', opacity: 0.55 },
        { transform: 'translate(0,0) scale(1)', opacity: 1 }
      ], { duration: 400, easing: 'steps(4, end)' });
      win.animate([
        { clipPath: 'inset(100% 0 0 0)' },
        { clipPath: 'inset(0 0 0 0)' }
      ], { duration: 380, easing: 'steps(4, end)' });
      sheen.animate([
        { transform: 'translateX(-100%)' },
        { transform: 'translateX(100%)' }
      ], { duration: 520, easing: 'linear' });
      if (api.reveal) setTimeout(api.reveal, 300);
      if (api.studio) main.classList.add('reveal');
    }

    var closeBtn = win.querySelector('.win-x') || win.querySelector('.xp-btn.close');
    closeBtn.addEventListener('click', function () { requestClose(); });
    bar.addEventListener('pointerdown', startDrag(win, bar));

    current = { el: win, type: type, api: api, origin: origin };
    document.addEventListener('keydown', onKey);

    setTimeout(function () { var xb = win.querySelector('.win-x'); if (xb) xb.focus({ preventScroll: true }); }, 40);
  }

  function startDrag(win, bar) {
    return function (e) {
      if (e.target.closest('.win-x') || e.target.closest('.xp-btn')) return;
      var ox = e.clientX - win.offsetLeft;
      var oy = e.clientY - win.offsetTop;
      bar.setPointerCapture && bar.setPointerCapture(e.pointerId);
      function move(ev) {
        var x = ev.clientX - ox;
        var y = ev.clientY - oy;
        var maxX = window.innerWidth - 80;
        var maxY = window.innerHeight - 40;
        win.style.left = Math.min(maxX, Math.max(12 - win.offsetWidth + 80, x)) + 'px';
        win.style.top = Math.min(maxY, Math.max(0, y)) + 'px';
      }
      function up() {
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
      }
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
    };
  }

  function close(immediate, targetRect) {
    if (!current) return;
    var win = current.el;
    var origin = current.origin;
    var api = current.api;
    document.removeEventListener('keydown', onKey);
    current = null;

    if (api.studio) {
      var st = api.studio;
      if (immediate || reduced()) st.destroy();
      else setTimeout(function () { st.destroy(); }, 260);
    }

    var finished = false;
    var done = function () {
      if (finished) return;
      finished = true;
      win.remove();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };

    if (immediate || reduced()) { done(); return; }

    var r = win.getBoundingClientRect();
    var o = targetRect || (origin ? origin.getBoundingClientRect() : r);
    var dx = (o.left + o.width / 2) - (r.left + r.width / 2);
    var dy = (o.top + o.height / 2) - (r.top + r.height / 2);
    var sc = Math.max(0.08, Math.min(o.width / r.width, o.height / r.height));

    var main = win.querySelector('.win-main');
    if (main) main.style.transition = 'opacity 60ms steps(1,end)';
    setTimeout(function () { if (main) main.style.opacity = '0'; }, 60);

    var anim = win.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')', opacity: 0.4 }
    ], { duration: 240, easing: 'steps(3, end)', fill: 'forwards' });
    anim.onfinish = done;
    setTimeout(done, 320);
  }

  function requestClose() {
    if (!current) return;
    var studio = current.api.studio;
    if (studio && studio.isDirty()) {
      UI.confirm({
        title: '还没保存',
        text: '画布上有还没导出或投放的内容。关掉窗口，它会消失。',
        ok: '丢弃',
        cancel: '继续编辑',
        onOk: function () { close(); }
      });
      return;
    }
    close();
  }

  function onKey(e) {
    if (!current) return;
    if (e.key === 'Escape') { requestClose(); }
    if (e.key === 'ArrowLeft' && current.api.prev) current.api.prev();
    if (e.key === 'ArrowRight' && current.api.next) current.api.next();
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === current.el) {
      e.preventDefault();
    }
  }

  return {
    open: open,
    close: function () { close(); },
    requestClose: requestClose,
    isOpen: function () { return !!current; },
    currentType: function () { return current ? current.type : null; }
  };
})();

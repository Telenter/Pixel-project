/* =========================================================
   main.js — 场景装配、物件热点、弹框入口、像素 UI
   ========================================================= */
(function () {
  'use strict';
  var P = window.PX;
  var S = window.SPR;
  var SITE = window.SITE;
  var Share = window.Share;

  var SCALE = 3;              /* 美术像素 → 舞台像素 */
  var stage = document.getElementById('stage');
  var hotspots = document.getElementById('hotspots');
  var dock = document.getElementById('dock');
  var sparkles = document.getElementById('sceneSparkles');
  var toastEl = document.getElementById('toast');

  /* ---------------- 像素 UI ---------------- */
  var toastTimer = null;
  window.UI = {
    toast: function (msg, ms) {
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2600);
    },
    _legacyCopy: function (text) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e) { /* 忽略：复制失败时用户仍能手动选中 */ }
    },
    copy: function (text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function () { window.UI._legacyCopy(text); });
      } else {
        window.UI._legacyCopy(text);
      }
    },
    confirm: function (opts) {
      var layerEl = document.getElementById('confirmLayer');
      layerEl.innerHTML = '';
      var backdrop = document.createElement('div');
      backdrop.style.cssText = 'position:fixed;inset:0;background:rgba(18,9,36,.55);pointer-events:auto;';
      var box = document.createElement('div');
      box.className = 'miniwin';
      box.setAttribute('role', 'alertdialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', opts.title || '确认');
      box.innerHTML =
        '<div class="win-bar"><span class="dots"><i></i><i></i><i></i></span>' +
        '<span class="win-title">NOTICE<span>' + (opts.title || '确认') + '</span></span></div>' +
        '<div class="mini-body"><p>' + (opts.text || '') + '</p></div>' +
        '<div class="mini-actions"><button type="button" class="danger" data-a="ok">' + (opts.ok || '确定') + '</button>' +
        '<button type="button" data-a="cancel">' + (opts.cancel || '取消') + '</button></div>';
      layerEl.appendChild(backdrop);
      layerEl.appendChild(box);

      function clean() {
        layerEl.innerHTML = '';
        document.removeEventListener('keydown', onKey);
      }
      function onKey(e) {
        if (e.key === 'Escape') { clean(); }
      }
      box.querySelector('[data-a="ok"]').addEventListener('click', function () {
        clean();
        if (opts.onOk) opts.onOk();
      });
      box.querySelector('[data-a="cancel"]').addEventListener('click', function () {
        clean();
        if (opts.onCancel) opts.onCancel();
      });
      backdrop.addEventListener('click', function () { clean(); });
      document.addEventListener('keydown', onKey);
      box.querySelector('[data-a="cancel"]').focus();
    }
  };

  /* ---------------- 场景 ---------------- */
  SCENE.paintScene(document.getElementById('scene'));
  SCENE.attachFx(document.getElementById('sceneFx'));

  /* 星屑 */
  (function makeSparkles() {
    var rand = P.rng(1234);
    for (var i = 0; i < 20; i++) {
      var sp = document.createElement('div');
      sp.className = 'sp';
      var x = 24 + Math.floor(rand() * 420);
      var y = 16 + Math.floor(rand() * 190);
      sp.style.left = (x * SCALE) + 'px';
      sp.style.top = (y * SCALE) + 'px';
      sp.style.animationDelay = (rand() * 4).toFixed(2) + 's';
      sp.style.opacity = 0;
      var size = rand() > 0.65 ? 5 : 3;
      sp.style.width = size + 'px';
      sp.style.height = size + 'px';
      sparkles.appendChild(sp);
    }
  })();

  /* ---------------- 物件热点 ---------------- */
  var hotMap = {};

  function buildHotspots() {
    S.OBJECTS.forEach(function (o, i) {
      var sprite = o.build();
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hot hot-' + o.id;
      btn.dataset.id = o.id;
      btn.style.left = (o.x * SCALE) + 'px';
      btn.style.top = (o.y * SCALE - 18) + 'px';
      btn.style.width = (sprite.width * SCALE) + 'px';
      btn.style.animationDelay = (0.12 + i * 0.07) + 's';
      btn.setAttribute('aria-label', o.cn + '：' + o.hint);
      sprite.setAttribute('aria-hidden', 'true');
      btn.appendChild(sprite);

      var label = document.createElement('span');
      label.className = 'hot-label';
      label.innerHTML = o.cn + '<small>' + o.en + '</small>';
      btn.appendChild(label);

      var bubble = document.createElement('span');
      bubble.className = 'hot-bubble';
      bubble.textContent = o.note || o.hint;
      btn.appendChild(bubble);

      if (o.id === 'mailbox') {
        var door = P.canvas(20, 16);
        var dg = door.getContext('2d');
        dg.imageSmoothingEnabled = false;
        dg.drawImage(S.mailboxDoor(), 0, 0);
        door.className = 'door';
        door.style.left = (12 / 44 * 100) + '%';
        door.style.top = (20 / 44 * 100) + '%';
        door.style.width = (20 / 44 * 100) + '%';
        door.style.height = (16 / 44 * 100) + '%';
        btn.appendChild(door);

        var card = P.outline(S.postcardSmall(), 2, '#fffdf6');
        card.className = 'postcard';
        card.style.width = (card.width * 1.8) + 'px';
        card.style.right = '-18px';
        card.style.bottom = '26px';
        btn.appendChild(card);

        /* 信箱专属的常驻小星星：和其余四件拉开层次 */
        var gl1 = document.createElement('i');
        gl1.className = 'mx-sp a';
        var gl2 = document.createElement('i');
        gl2.className = 'mx-sp b';
        btn.appendChild(gl1);
        btn.appendChild(gl2);
      }

      btn.addEventListener('click', function () {
        window.Win.open(o.id, btn);
      });

      hotspots.appendChild(btn);
      hotMap[o.id] = btn;
    });
  }

  /* ---------------- 场景内可玩的小物件：收音机 / 闹钟 / 窗帘 / 海面 ---------------- */
  function buildAmbientHotspots() {
    function makeAmbient(cfg) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hot ambient hot-' + cfg.id;
      btn.style.left = (cfg.x * SCALE) + 'px';
      btn.style.top = (cfg.y * SCALE - 18) + 'px';
      btn.style.width = (cfg.w * SCALE) + 'px';
      btn.style.height = (cfg.h * SCALE) + 'px';
      btn.setAttribute('aria-label', cfg.label);
      btn.setAttribute('aria-pressed', 'false');
      var label = document.createElement('span');
      label.className = 'hot-label';
      label.innerHTML = cfg.cn + '<small>' + cfg.en + '</small>';
      var bubble = document.createElement('span');
      bubble.className = 'hot-bubble';
      bubble.textContent = cfg.note;
      btn.appendChild(label);
      btn.appendChild(bubble);
      btn.addEventListener('click', function () {
        if (cfg.onClick) { cfg.onClick(btn); return; }
        var on = cfg.onToggle(btn);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      hotspots.appendChild(btn);
    }
    var rp = SCENE.radioPos();
    makeAmbient({
      id: 'radio', cn: '收音机', en: 'RADIO', label: '收音机：播放或停止海浪海鸥声',
      x: rp.x, y: rp.y, w: rp.w, h: rp.h,
      note: '海浪、海鸥和轻柔的千禧年风铃，再点一下关掉。',
      onToggle: function () { return SCENE.toggleRadio(); }
    });

    /* 右侧大头电脑：打开 Windows 桌面，里面有简介与设计作品图标 */
    makeAmbient({
      id: 'computer', cn: '我的电脑', en: 'DESKTOP', label: '电脑：点击打开桌面',
      x: 338, y: 142, w: 92, h: 72,
      note: '▶ 点击打开我的电脑',
      onClick: function (btn) { window.Win.open('desktop', btn); }
    });


    /* 窗帘边缘把手：拖拽调整帘宽 */
    function makeCurtainHandle(side) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hot ambient curtain-handle';
      btn.setAttribute('aria-label', side === 'L' ? '左窗帘：拖动调整宽度' : '右窗帘：拖动调整宽度');
      function layout() {
        var w = SCENE.curtainSize(side);
        var edge = side === 'L' ? 6 + w : 306 - w;
        btn.style.left = ((edge - 3) * SCALE) + 'px';
        btn.style.top = (9 * SCALE) + 'px';
        btn.style.width = (6 * SCALE) + 'px';
        btn.style.height = (184 * SCALE) + 'px';
      }
      layout();
      var dragging = false;
      function onDrag(e) {
        var r = hotspots.getBoundingClientRect();
        var artX = (e.clientX - r.left) / SCALE;
        if (side === 'L') SCENE.setCurtain('L', artX - 6);
        else SCENE.setCurtain('R', 306 - artX);
        layout();
      }
      btn.addEventListener('pointerdown', function (e) {
        dragging = true;
        btn.setPointerCapture && btn.setPointerCapture(e.pointerId);
        onDrag(e);
      });
      btn.addEventListener('pointermove', function (e) { if (dragging) onDrag(e); });
      btn.addEventListener('pointerup', function () { dragging = false; });
      btn.addEventListener('pointercancel', function () { dragging = false; });
      hotspots.appendChild(btn);
    }
    makeCurtainHandle('L');
    makeCurtainHandle('R');

    /* 时钟：拖拽指针调整时段 */
    var cp = SCENE.clockPos();
    var clockBtn = document.createElement('button');
    clockBtn.type = 'button';
    clockBtn.className = 'hot ambient hot-clock';
    clockBtn.style.left = ((cp.x - cp.r) * SCALE) + 'px';
    clockBtn.style.top = ((cp.y - cp.r) * SCALE - 18) + 'px';
    clockBtn.style.width = (cp.r * 2 * SCALE) + 'px';
    clockBtn.style.height = (cp.r * 2 * SCALE) + 'px';
    clockBtn.setAttribute('aria-label', '时钟：拖动指针调整白天或夜晚');
    var clockLabel = document.createElement('span');
    clockLabel.className = 'hot-label';
    clockLabel.innerHTML = '闹钟<small>CLOCK</small>';
    var clockBubble = document.createElement('span');
    clockBubble.className = 'hot-bubble';
    clockBubble.textContent = '拖动指针，把窗外调成白天、黄昏或夜晚。';
    clockBtn.appendChild(clockLabel);
    clockBtn.appendChild(clockBubble);

    var clockDrag = false;
    function hourFromEvent(e) {
      var r = clockBtn.getBoundingClientRect();
      var px = (e.clientX - r.left) / SCALE;
      var py = (e.clientY - r.top) / SCALE;
      var ang = Math.atan2(py - cp.r, px - cp.r);
      var h = ((ang + Math.PI / 2) / (Math.PI * 2) * 24 + 24) % 24;
      SCENE.setHour(h);
    }
    clockBtn.addEventListener('pointerdown', function (e) {
      clockDrag = true;
      clockBtn.setPointerCapture && clockBtn.setPointerCapture(e.pointerId);
      hourFromEvent(e);
    });
    clockBtn.addEventListener('pointermove', function (e) { if (clockDrag) hourFromEvent(e); });
    clockBtn.addEventListener('pointerup', function () { clockDrag = false; });
    clockBtn.addEventListener('pointercancel', function () { clockDrag = false; });
    hotspots.appendChild(clockBtn);

    /* 海面：点击跳出小鱼 */
    var sea = SCENE.seaArea();
    var seaBtn = document.createElement('button');
    seaBtn.type = 'button';
    seaBtn.className = 'hot ambient hot-sea';
    seaBtn.style.left = (sea.x * SCALE) + 'px';
    seaBtn.style.top = ((sea.y - 18) * SCALE) + 'px';
    seaBtn.style.width = (sea.w * SCALE) + 'px';
    seaBtn.style.height = (sea.h * SCALE) + 'px';
    seaBtn.setAttribute('aria-label', '海面：点一下会有小鱼跳出来');
    seaBtn.addEventListener('click', function (e) {
      var r = seaBtn.getBoundingClientRect();
      var artX = sea.x + (e.clientX - r.left) / SCALE;
      SCENE.spawnFish(artX);
    });
    hotspots.appendChild(seaBtn);

    /* 墙面相片：点击打开原图窗口 */
    (SCENE.PHOTO_FRAMES || []).forEach(function (fr) {
      var item = null;
      SITE.photos.forEach(function (ph) { if (ph.id === fr.id) item = ph; });
      if (!item) return;
      var pbtn = document.createElement('button');
      pbtn.type = 'button';
      pbtn.className = 'hot ambient hot-photo';
      pbtn.dataset.id = 'photo-' + fr.id;
      var ix = fr.x + 4, iy = fr.y + 4, iw = fr.w - 8, ih = fr.h - 8;
      pbtn.style.left = (ix * SCALE) + 'px';
      pbtn.style.top = (iy * SCALE) + 'px';
      pbtn.style.width = (iw * SCALE) + 'px';
      pbtn.style.height = (ih * SCALE) + 'px';
      pbtn.setAttribute('aria-label', '相片：' + item.title);
      var pimg = document.createElement('img');
      pimg.src = item.src;
      pimg.alt = item.title;
      pimg.draggable = false;
      pbtn.appendChild(pimg);
      pbtn.addEventListener('click', function () {
        window.Win.open('photo', pbtn, { photo: item });
      });
      hotspots.appendChild(pbtn);
    });

    /* 小猫：左侧空位，点击跳跃并喵叫 */
    var catBig = P.fitInto(S.cat(), 30, 18);
    var catSprite = P.outline(catBig, 2, '#fffdf6');
    var catBtn = document.createElement('button');
    catBtn.type = 'button';
    catBtn.className = 'hot ambient hot-cat';
    catBtn.style.left = (388 * SCALE) + 'px';
    catBtn.style.top = (273 * SCALE) + 'px';
    catBtn.style.width = (catSprite.width * SCALE) + 'px';
    catBtn.style.height = (catSprite.height * SCALE) + 'px';
    catBtn.setAttribute('aria-label', '小猫：点一下会喵一声');
    catSprite.setAttribute('aria-hidden', 'true');
    catBtn.appendChild(catSprite);

    var catLabel = document.createElement('span');
    catLabel.className = 'hot-label';
    catLabel.innerHTML = '小猫<small>KITTY</small>';
    catBtn.appendChild(catLabel);

    var catSay = document.createElement('span');
    catSay.className = 'cat-say';
    catSay.textContent = '喵～';
    catBtn.appendChild(catSay);

    var catSayTimer = null;
    catBtn.addEventListener('click', function () {
      if (window.CatAudio) window.CatAudio.meow();
      catBtn.classList.remove('jump');
      void catBtn.offsetWidth;
      catBtn.classList.add('jump');
      catSay.classList.add('show');
      clearTimeout(catSayTimer);
      catSayTimer = setTimeout(function () { catSay.classList.remove('show'); }, 1200);
    });
    hotspots.appendChild(catBtn);
  }

  /* ---------------- 底部物件索引 ---------------- */
  function buildDock() {
    S.OBJECTS.forEach(function (o) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.dataset.id = o.id;
      chip.setAttribute('role', 'listitem');
      chip.setAttribute('aria-label', '打开' + o.cn);
      var sprite = o.build();
      sprite.style.width = '30px';
      sprite.setAttribute('aria-hidden', 'true');
      chip.appendChild(sprite);
      var txt = document.createElement('span');
      txt.textContent = o.cn;
      chip.appendChild(txt);
      chip.addEventListener('click', function () {
        var origin = hotMap[o.id];
        var rect = origin ? origin.getBoundingClientRect() : null;
        window.Win.open(o.id, rect && rect.width ? origin : null);
      });
      dock.appendChild(chip);
    });
  }

  /* ---------------- 时钟 ---------------- */
  function tick() {
    var d = new Date();
    var hh = ('0' + d.getHours()).slice(-2);
    var mm = ('0' + d.getMinutes()).slice(-2);
    document.getElementById('clock').innerHTML = hh + '<span class="np-colon">:</span>' + mm;
  }
  tick();
  setInterval(tick, 30000);

  /* ---------------- 舞台缩放 ---------------- */
  function fit() {
    if (window.innerWidth <= 820) {
      stage.style.transform = '';
      /* 热点层按舞台宽度等比缩小，物件就能落回桌面上 */
      var k = stage.clientWidth / 1440;
      hotspots.style.transformOrigin = '0 0';
      hotspots.style.transform = 'scale(' + (k || 1).toFixed(4) + ')';
      return;
    }
    hotspots.style.transform = '';
    var s = Math.min(window.innerWidth / 1440, window.innerHeight / 900);
    stage.style.transform = 'translate(-50%,-50%) scale(' + s.toFixed(3) + ')';
  }
  fit();
  window.addEventListener('resize', fit);
  requestAnimationFrame(fit);
  window.addEventListener('load', fit);

  /* ---------------- 启动 ---------------- */
  buildHotspots();
  buildAmbientHotspots();
  buildDock();

  /* 进入时尝试开启环境音；浏览器自动播放限制下，保留手势监听直到上下文真正 running */
  if (window.Radio) window.Radio.start();
  function unlockAudio() {
    if (!window.Radio) return;
    window.Radio.resume().then(function () {
      var r = window.Radio;
      if (r.ctx && r.ctx.state === 'running') {
        document.removeEventListener('pointerdown', unlockAudio);
        document.removeEventListener('keydown', unlockAudio);
        document.removeEventListener('touchstart', unlockAudio);
      }
    });
  }
  document.addEventListener('pointerdown', unlockAudio);
  document.addEventListener('keydown', unlockAudio);
  document.addEventListener('touchstart', unlockAudio);

  /* 分享链接打开：直接还原一张收到的明信片 */
  var enc = Share.readHash();
  if (enc) {
    var data = Share.decode(enc);
    if (data) {
      setTimeout(function () {
        window.Win.open('mailbox', hotMap.mailbox, { readonly: true, data: data });
      }, 260);
    } else {
      setTimeout(function () { UI.toast('这张明信片的链接好像被截断了'); }, 400);
    }
  }

  /* 深链接：#open=mailbox 直接打开某个物件 */
  var deep = /#open=(desktop|folder|card|mailbox)/.exec(location.hash || '');
  if (deep && !enc) {
    setTimeout(function () {
      window.Win.open(deep[1], hotMap[deep[1]] || null);
    }, 320);
  }


  /* 首次到访的小提示 */
  try {
    if (!localStorage.getItem('pixelroom:v1:visited')) {
      localStorage.setItem('pixelroom:v1:visited', '1');
      setTimeout(function () { UI.toast('桌上的物件都可以点开，闹钟和收音机也能玩'); }, 1400);
    }
  } catch (e) { /* 隐私模式下忽略 */ }

  /* 更新 hash 时不重复开窗 */
  window.addEventListener('hashchange', function () {
    var h = Share.readHash();
    if (!h) return;
    var d = Share.decode(h);
    if (d && window.Win.currentType() !== 'mailbox') {
      window.Win.open('mailbox', hotMap.mailbox, { readonly: true, data: d });
    }
  });
})();

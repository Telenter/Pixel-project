/* =========================================================
   audio.js — WebAudio 合成：海浪 / 海鸥 / 千禧年风铃 BGM / 猫叫
   全部振荡器 + 噪声合成，无外部音频文件
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- 环境音：收音机（海浪 + 海鸥 + 风铃 BGM） ---------------- */
  var Radio = {
    ctx: null,
    master: null,
    noiseGain: null,
    bgmGain: null,
    aeroGain: null,
    drumGain: null,
    bgmTimer: null,
    aeroTimer: null,
    drumTimer: null,
    dropTimeout: null,
    birdTimeout: null,
    chimeTimeout: null,
    noiseSrc: null,
    playing: false,
    _gullTimer: null,
    _pad: [],
    _aeroDelay: null,
    _booted: false,

    ensure: function () {
      if (this.ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    },

    /* 首次手势里调用：把被浏览器挂起的上下文恢复 */
    resume: function () {
      if (!this.ctx) return Promise.resolve();
      if (this.ctx.state === 'suspended') return this.ctx.resume();
      return Promise.resolve();
    },

    startOcean: function () {
      var ctx = this.ctx;
      if (this.noiseSrc) return;
      /* 3 秒棕色噪声，循环 */
      var len = ctx.sampleRate * 3;
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var ch = buf.getChannelData(0);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        ch[i] = last * 3.5;
      }
      this.noiseSrc = ctx.createBufferSource();
      this.noiseSrc.buffer = buf;
      this.noiseSrc.loop = true;

      var low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 620;
      low.Q.value = 0.6;

      this.noiseGain = ctx.createGain();
      this.noiseGain.gain.value = 0.0;

      this.noiseSrc.connect(low);
      low.connect(this.noiseGain);
      this.noiseGain.connect(this.master);
      this.noiseSrc.start();

      /* 缓慢的浪涌起伏，让海浪听起来一推一收 */
      var lfo = ctx.createOscillator();
      lfo.frequency.value = 0.1;
      var lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.28;
      lfo.connect(lfoGain);
      lfoGain.connect(this.noiseGain.gain);
      lfo.start();
      this._lfo = lfo;

      /* 一层柔和的“泡沫”高频，轻轻铺在浪上 */
      var foamLen = ctx.sampleRate * 2;
      var fbuf = ctx.createBuffer(1, foamLen, ctx.sampleRate);
      var fch = fbuf.getChannelData(0);
      for (var f = 0; f < foamLen; f++) fch[f] = Math.random() * 2 - 1;
      var foam = ctx.createBufferSource();
      foam.buffer = fbuf;
      foam.loop = true;
      var fhigh = ctx.createBiquadFilter();
      fhigh.type = 'bandpass';
      fhigh.frequency.value = 1600;
      fhigh.Q.value = 0.8;
      var foamGain = ctx.createGain();
      foamGain.gain.value = 0.06;
      foam.connect(fhigh);
      fhigh.connect(foamGain);
      foamGain.connect(this.master);
      foam.start();
      this._foam = foam;
    },

    /* 千禧年甜系风铃：五声音阶上行琶音 + 高八度泛音点缀 */
    startBGM: function () {
      var ctx = this.ctx;
      if (this.bgmTimer) return;
      this.bgmGain = ctx.createGain();
      this.bgmGain.gain.value = 0.0;
      this.bgmGain.connect(this.master);

      var notes = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
      var idx = 0;
      var self = this;
      function chime(freq, when, vol, dur) {
        var o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = freq;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(vol, when + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        o.connect(g);
        g.connect(self.bgmGain);
        o.start(when);
        o.stop(when + dur + 0.05);
      }
      this.bgmTimer = setInterval(function () {
        if (!self.playing || self.ctx.state !== 'running') return;
        var t = ctx.currentTime;
        var n = notes[idx % notes.length];
        chime(n, t, 0.34, 0.55);
        chime(n * 2, t + 0.09, 0.12, 0.4);
        if (idx % 4 === 2) chime(n / 2, t, 0.16, 0.7);
        idx++;
      }, 460);
    },


    /* Frutiger Aero 水感旋律层：明亮大调长垫 + 水光琶音 + 回声延迟 */
    startAero: function () {
      var ctx = this.ctx;
      if (this.aeroTimer) return;
      this.aeroGain = ctx.createGain();
      this.aeroGain.gain.value = 0.0;
      this.aeroGain.connect(this.bgmGain);

      /* 长垫：C 大调三和弦，柔和双振荡器微微失谐 */
      var padNotes = [261.63, 329.63, 392.00];
      var self = this;
      padNotes.forEach(function (f) {
        [0, 4].forEach(function (detune) {
          var o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.value = f;
          o.detune.value = detune;
          var g = ctx.createGain();
          g.gain.value = 0.045;
          o.connect(g);
          g.connect(self.aeroGain);
          o.start();
          self._pad.push(o);
        });
      });

      /* 水光回声：简易反馈延迟 */
      var delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.28;
      var fb = ctx.createGain();
      fb.gain.value = 0.25;
      var wet = ctx.createGain();
      wet.gain.value = 0.35;
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(self.aeroGain);
      this._aeroDelay = delay;

      var seq = [261.63, 329.63, 392.00, 493.88, 587.33, 523.25, 392.00, 329.63, 440.00, 392.00];
      var i = 0;
      function ping(freq, when, vol, dur) {
        var o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = freq;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(vol, when + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
        o.connect(g);
        g.connect(self.aeroGain);
        g.connect(delay);
        o.start(when);
        o.stop(when + dur + 0.05);
      }
      this.aeroTimer = setInterval(function () {
        if (!self.playing || self.ctx.state !== 'running') return;
        var t = ctx.currentTime;
        var n = seq[i % seq.length];
        ping(n, t, 0.2, 0.9);
        if (i % 3 === 0) ping(n * 2, t + 0.12, 0.07, 0.7);
        i++;
      }, 620);
    },

    /* 风铃声：高音五声音阶 + 非谐波泛音，稀疏随机响起，像风铃被吹动 */
    startWindChime: function () {
      var ctx = this.ctx;
      if (this.chimeTimeout) return;
      var self = this;
      var scale = [1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0];
      function ring() {
        if (!self.playing) return;
        var t = ctx.currentTime;
        var f = scale[Math.floor(Math.random() * scale.length)];
        var parts = [[1, 0.14, 1.8], [2.76, 0.06, 1.1], [4.07, 0.025, 0.7]];
        parts.forEach(function (pt) {
          var o = ctx.createOscillator();
          o.type = 'sine';
          o.frequency.value = f * pt[0];
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(pt[1], t + 0.05);
          g.gain.exponentialRampToValueAtTime(0.0001, t + pt[2]);
          o.connect(g);
          g.connect(self.bgmGain);
          o.start(t);
          o.stop(t + pt[2] + 0.05);
        });
      }
      function tick() {
        if (!self.playing || self.ctx.state !== 'running') return;
        ring();
        if (Math.random() > 0.55) {
          setTimeout(ring, 320 + Math.random() * 280);
        }
        self.chimeTimeout = setTimeout(tick, 1800 + Math.random() * 1700);
      }
      this.chimeTimeout = setTimeout(tick, 700);
    },

    /* 复古 Lo-Fi 鼓组：低沉底鼓 + 短促踩镲，84 BPM 四四拍 */
    startDrum: function () {
      var ctx = this.ctx;
      if (this.drumTimer) return;
      var self = this;
      this.drumGain = ctx.createGain();
      this.drumGain.gain.value = 0.0;
      this.drumGain.connect(this.bgmGain);

      var step = 0;
      var beatMs = Math.round(60000 / 84 / 2); /* 八分音符 */

      function kick(when) {
        var o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(120, when);
        o.frequency.exponentialRampToValueAtTime(46, when + 0.12);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, when);
        g.gain.exponentialRampToValueAtTime(0.5, when + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
        o.connect(g); g.connect(self.drumGain);
        o.start(when); o.stop(when + 0.26);
      }
      function hat(when, open) {
        var len = Math.floor(ctx.sampleRate * (open ? 0.09 : 0.035));
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var ch = buf.getChannelData(0);
        for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
        var s = ctx.createBufferSource(); s.buffer = buf;
        var f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
        var g = ctx.createGain();
        g.gain.setValueAtTime(open ? 0.14 : 0.1, when);
        g.gain.exponentialRampToValueAtTime(0.0001, when + (open ? 0.09 : 0.035));
        s.connect(f); f.connect(g); g.connect(self.drumGain);
        s.start(when);
      }

      this.drumTimer = setInterval(function () {
        if (!self.playing || self.ctx.state !== 'running') return;
        var when = ctx.currentTime;
        var s = step % 8;
        if (s === 0 || s === 4) kick(when);
        if (s === 2 || s === 6) kick(when + beatMs / 1000 * 0.5);
        hat(when, s === 6);
        if (s % 2 === 1) hat(when, false);
        step++;
      }, beatMs);
    },

    /* 水滴：音高快速下滑的清亮短滴，稀疏随机 */
    startDrops: function () {
      var ctx = this.ctx;
      if (this.dropTimeout) return;
      var self = this;
      function drop() {
        if (!self.playing || self.ctx.state !== 'running') return;
        var t = ctx.currentTime;
        var base = 900 + Math.random() * 700;
        var o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(base, t);
        o.frequency.exponentialRampToValueAtTime(base * 0.35, t + 0.14);
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        o.connect(g); g.connect(self.bgmGain);
        o.start(t); o.stop(t + 0.24);
        self.dropTimeout = setTimeout(drop, 1800 + Math.random() * 3200);
      }
      this.dropTimeout = setTimeout(drop, 1200);
    },

    /* 林间小鸟：两声短促明快的啾鸣 */
    startBirds: function () {
      var ctx = this.ctx;
      if (this.birdTimeout) return;
      var self = this;
      function chirp() {
        if (!self.playing || self.ctx.state !== 'running') return;
        var t = ctx.currentTime;
        var f = 2200 + Math.random() * 900;
        [[0, f, f * 1.25], [0.16, f * 1.15, f * 0.95]].forEach(function (pt) {
          var o = ctx.createOscillator();
          o.type = 'triangle';
          o.frequency.setValueAtTime(pt[1], t + pt[0]);
          o.frequency.exponentialRampToValueAtTime(pt[2], t + pt[0] + 0.08);
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t + pt[0]);
          g.gain.exponentialRampToValueAtTime(0.08, t + pt[0] + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + pt[0] + 0.12);
          o.connect(g); g.connect(self.bgmGain);
          o.start(t + pt[0]); o.stop(t + pt[0] + 0.16);
        });
        self.birdTimeout = setTimeout(chirp, 6000 + Math.random() * 7000);
      }
      this.birdTimeout = setTimeout(chirp, 3500);
    },

    /* 开机声：上扬扫频 + 两声柔和提示音，只播一次 */
    bootUp: function () {
      if (this._booted || !this.ctx) return;
      this._booted = true;
      var ctx = this.ctx;
      var t = ctx.currentTime;
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(220, t);
      o.frequency.exponentialRampToValueAtTime(880, t + 0.32);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + 0.45);
      [523.25, 783.99].forEach(function (f, i) {
        var b = ctx.createOscillator();
        b.type = 'sine';
        b.frequency.value = f;
        var bg = ctx.createGain();
        var bt = t + 0.34 + i * 0.12;
        bg.gain.setValueAtTime(0.0001, bt);
        bg.gain.exponentialRampToValueAtTime(0.14, bt + 0.03);
        bg.gain.exponentialRampToValueAtTime(0.0001, bt + 0.3);
        b.connect(bg); bg.connect(this.master);
        b.start(bt); b.stop(bt + 0.34);
      }, this);
    },

    scheduleGulls: function () {
      var ctx = this.ctx;
      var self = this;
      this._gullTimer = setInterval(function () {
        if (!self.playing || Math.random() > 0.55) return;
        var base = 1700 + Math.random() * 600;
        self.gullChirp(ctx.currentTime + Math.random() * 0.2, base);
        if (Math.random() > 0.5) self.gullChirp(ctx.currentTime + 0.32, base * 1.12);
      }, 6500);
    },

    gullChirp: function (when, base) {
      var ctx = this.ctx;
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(base, when);
      o.frequency.exponentialRampToValueAtTime(base * 1.35, when + 0.12);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, when + 0.3);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.12, when + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 0.34);
      o.connect(g);
      g.connect(this.master);
      o.start(when);
      o.stop(when + 0.4);
    },

    start: function () {
      this.ensure();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.startOcean();
      this.startBGM();
      this.startAero();
      this.startDrum();
      this.startDrops();
      this.startBirds();
      this.startWindChime();
      this.scheduleGulls();
      this.bootUp();
      var now = this.ctx.currentTime;
      this.noiseGain.gain.cancelScheduledValues(now);
      this.noiseGain.gain.setTargetAtTime(0.62, now, 0.4);
      this.bgmGain.gain.setTargetAtTime(0.1, now, 0.6);
      this.master.gain.setTargetAtTime(0.22, now, 0.3);
      this.playing = true;
    },

    stop: function () {
      if (!this.ctx) { this.playing = false; return; }
      var now = this.ctx.currentTime;
      if (this.noiseGain) this.noiseGain.gain.setTargetAtTime(0, now, 0.25);
      if (this.bgmGain) this.bgmGain.gain.setTargetAtTime(0, now, 0.25);
      if (this.chimeTimeout) { clearTimeout(this.chimeTimeout); this.chimeTimeout = null; }
      if (this.dropTimeout) { clearTimeout(this.dropTimeout); this.dropTimeout = null; }
      if (this.birdTimeout) { clearTimeout(this.birdTimeout); this.birdTimeout = null; }
      if (this.drumTimer) { clearInterval(this.drumTimer); this.drumTimer = null; }
      if (this.aeroTimer) { clearInterval(this.aeroTimer); this.aeroTimer = null; }
      if (this._pad) { this._pad.forEach(function (o) { try { o.stop(); } catch (e) {} }); this._pad = []; }
      this.master.gain.setTargetAtTime(0.0001, now, 0.2);
      this.playing = false;
      var self = this;
      setTimeout(function () { if (!self.playing && self.ctx) self.ctx.suspend(); }, 700);
    },

    toggle: function () {
      if (this.playing) this.stop(); else this.start();
      return this.playing;
    },

    isPlaying: function () { return this.playing; }
  };

  /* ---------------- 小猫叫声：软萌高音 + 短颤音 ---------------- */
  var CatAudio = {
    ctx: null,
    master: null,
    ensure: function () {
      if (this.ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.ctx.destination);
    },
    meow: function () {
      this.ensure();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      var ctx = this.ctx;
      var t = ctx.currentTime;
      var dur = 0.34;

      /* 主音：620 → 1080 → 780，软萌上扬后回落 */
      var o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(620, t);
      o.frequency.exponentialRampToValueAtTime(1080, t + 0.12);
      o.frequency.exponentialRampToValueAtTime(760, t + dur);

      /* 轻柔颤音 */
      var vib = ctx.createOscillator();
      vib.frequency.value = 11;
      var vibGain = ctx.createGain();
      vibGain.gain.value = 28;
      vib.connect(vibGain);
      vibGain.connect(o.frequency);

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.55, t + 0.06);
      g.gain.setTargetAtTime(0.0001, t + dur, 0.08);

      o.connect(g);
      g.connect(this.master);
      o.start(t);
      vib.start(t);
      o.stop(t + dur + 0.1);
      vib.stop(t + dur + 0.1);

      /* 高八度小泛音，让叫声更“奶” */
      var o2 = ctx.createOscillator();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(1240, t + 0.03);
      o2.frequency.exponentialRampToValueAtTime(1560, t + 0.14);
      var g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(0.16, t + 0.07);
      g2.gain.setTargetAtTime(0.0001, t + dur, 0.06);
      o2.connect(g2);
      g2.connect(this.master);
      o2.start(t);
      o2.stop(t + dur + 0.08);

      /* 结尾一声短短的“咪”尾巴 */
      var t2 = t + dur + 0.05;
      var o3 = ctx.createOscillator();
      o3.type = 'sine';
      o3.frequency.setValueAtTime(900, t2);
      o3.frequency.exponentialRampToValueAtTime(1180, t2 + 0.1);
      var g3 = ctx.createGain();
      g3.gain.setValueAtTime(0.0001, t2);
      g3.gain.exponentialRampToValueAtTime(0.22, t2 + 0.04);
      g3.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.18);
      o3.connect(g3);
      g3.connect(this.master);
      o3.start(t2);
      o3.stop(t2 + 0.22);
    }
  };

  window.Radio = Radio;
  window.CatAudio = CatAudio;
})();

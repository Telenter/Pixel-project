/* =========================================================
   share.js — 零后端的明信片分享：元数据塞进 URL hash
   链接里只有可还原的布局数据，图片永远在对方浏览器里重新画出来
   ========================================================= */
window.Share = (function () {
  'use strict';

  function toB64Url(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromB64Url(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function encode(state) {
    var items = state.items.filter(function (it) { return it.kind !== 'image'; }).map(function (it) {
      return [it.id, Math.round(it.x), Math.round(it.y), Number(it.s.toFixed(2)), Math.round(it.r)];
    });
    var strokes = (state.strokes || []).map(function (st) {
      var flat = [];
      st.pts.forEach(function (p) { flat.push(Math.round(p.x), Math.round(p.y)); });
      return [st.color, st.size, flat];
    });
    var ex = {
      frame: state.frame, ink: state.ink, stamp: state.stamp,
      stampImg: state.stampImg ? { img: state.stampImg.img } : null,
      bgImg: state.bgImg ? { img: state.bgImg.img, iw: state.bgImg.iw, ih: state.bgImg.ih } : null
    };
    return toB64Url(JSON.stringify([1, state.tpl, state.msg, state.sign, items, strokes, ex]));
  }

  function decode(str) {
    try {
      var arr = JSON.parse(fromB64Url(str));
      if (!Array.isArray(arr) || arr[0] !== 1) return null;
      var items = (arr[4] || []).filter(function (it) {
        return Array.isArray(it) && typeof it[0] === 'string';
      }).slice(0, 15).map(function (it) {
        return {
          id: it[0],
          x: Number(it[1]) || 0,
          y: Number(it[2]) || 0,
          s: Math.min(6, Math.max(1, Number(it[3]) || 2.6)),
          r: Number(it[4]) || 0
        };
      });
      var strokes = (arr[5] || []).map(function (st) {
        var pts = [], flat = st[2] || [];
        for (var q = 0; q + 1 < flat.length; q += 2) pts.push({ x: flat[q], y: flat[q + 1] });
        return { color: st[0] || '#241a3d', size: Number(st[1]) || 3, pts: pts };
      });
      var ex = arr[6] || {};
      return {
        tpl: Math.min(14, Math.max(0, Number(arr[1]) || 0)),
        frame: Math.min(4, Math.max(0, Number(ex.frame) || 0)),
        ink: Math.min(5, Math.max(0, Number(ex.ink) || 0)),
        stamp: Math.min(25, Math.max(0, Number(ex.stamp) || 0)),
        stampImg: ex.stampImg || null,
        bgImg: ex.bgImg || null,
        msg: String(arr[2] || '').slice(0, 40),
        sign: String(arr[3] || '').slice(0, 10),
        items: items,
        strokes: strokes
      };
    } catch (e) {
      return null;
    }
  }

  function url(encoded) {
    var base = location.href.split('#')[0];
    return base + '#card=' + encoded;
  }

  function readHash() {
    var m = /#card=([^&]+)/.exec(location.hash || '');
    return m ? m[1] : null;
  }

  function code() {
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    for (var i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
    return out;
  }

  function store(key, value) {
    try {
      if (value === undefined) {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      }
      localStorage.setItem(key, JSON.stringify(value));
      return value;
    } catch (e) {
      return null;
    }
  }

  return {
    encode: encode,
    decode: decode,
    url: url,
    readHash: readHash,
    code: code,
    store: store,
    LS: {
      draft: 'pixelroom:v1:draft',
      pickups: 'pixelroom:v1:pickups',
      sent: 'pixelroom:v1:sent'
    }
  };
})();

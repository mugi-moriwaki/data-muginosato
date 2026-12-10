// data.muginosato.com の入口
// 受付のページ（Google Apps Script）を中に出すだけ。
// - お送りしたリンク（https://data.muginosato.com/?t=…）→ その t を渡す
// - パスワード設定のご案内（?p=…）→ その p を渡す
// - パスワードを設定した専用ページのご案内（?u=…＝ページの印・16けた）→ その u を渡す（2026-12-10）
//   ＝受付は入る画面を出し、この端末が覚えている番号が別の専用ページの物なら、そのページを出さない
// - 何も付いていない data.muginosato.com → 🔑 お客様専用ページの「メールアドレスとパスワードで開く」画面（2026-12-04）
// ⚠ 秘密の物（合言葉・鍵）はここに書かない。出してよいのは下の APP のページだけ（ほかのアドレスは中に出さない）。
// 🔑 中のページで入った端末の番号は、このページ（data.muginosato.com）の保存場所に覚える（中のページから頼まれた時だけ・中のページにだけ返す）。
(function () {
  'use strict';

  // 受付のページ（Apps Script のウェブアプリ・…/exec）＝本番（mugi-files の gas/uketori・data@ の「data 受付」）。空にすると「準備中」。
  var APP = 'https://script.google.com/macros/s/AKfycbz3-o8XatPuxlNMNe8cCypG9ebezarYY-DE5JF8tdmpVdvFyn7erAltWgHB8bVyWqkXkQ/exec';
  var OK_APP = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
  // 受付のページの中身が出ている所（Google が別のアドレスで出す）＝ここからの頼みだけ聞く
  var OK_FROM = /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/;
  var KEY = 'mugi_sid';

  var main = document.getElementById('main');
  var msg = document.getElementById('msg');
  var foot = document.getElementById('foot');
  var direct = document.getElementById('direct');

  function say(text) {
    msg.textContent = text;
  }

  // ほかのページの中に入れられた時は出さない（覚えた番号をほかのページへ渡さないため）
  var framed = true;
  try { framed = window.top !== window.self; } catch (e) { framed = true; }
  if (framed) {
    say('このページは https://data.muginosato.com/ を直接開いて利用してください。');
    return;
  }

  var q;
  try {
    q = new URLSearchParams(location.search);
  } catch (e) {
    q = { get: function () { return ''; } };
  }
  var t = q.get('t') || '';
  var p = q.get('p') || '';
  var u = q.get('u') || '';
  if (!/^[0-9a-f]{16}$/.test(u)) u = '';   // 形の違う印は使わない（ふつうの入る画面）
  if (t && !/^d[0-9a-f]{40}$/.test(t)) {
    say('このリンクは現在利用できません。メールに記載のリンクを、そのまま開いてください。');
    return;
  }
  if (!t && p && !/^p[0-9a-f]{40}$/.test(p)) {
    say('このリンクは現在利用できません。メールに記載のリンクを、そのまま開いてください。');
    return;
  }
  if (!OK_APP.test(APP)) {
    say('ただいま準備中です。しばらく経ってから、もう一度開いてください。');
    return;
  }
  var src = APP + (t ? '?t=' + encodeURIComponent(t) : p ? '?p=' + encodeURIComponent(p) : u ? '?u=' + u : '');

  var f = document.createElement('iframe');
  f.src = src;
  f.title = 'データの受け渡し';

  /* ───── 🔑 入った端末の番号を覚える（中のページからの頼み） ───── */
  function store(rem) {
    try { return rem ? window.localStorage : window.sessionStorage; } catch (e) { return null; }
  }
  function read() {
    var list = [true, false];
    for (var i = 0; i < list.length; i++) {
      var st = store(list[i]);
      var o = null;
      try { o = st ? JSON.parse(st.getItem(KEY) || 'null') : null; } catch (e) { o = null; }
      if (o && typeof o.sid === 'string' && (!o.exp || o.exp > Date.now())) return { sid: o.sid, rem: list[i], exp: Number(o.exp) || 0 };
    }
    return null;
  }
  function clear() {
    [true, false].forEach(function (rem) {
      var st = store(rem);
      try { if (st) st.removeItem(KEY); } catch (e) {}
    });
  }
  function write(sid, rem, exp) {
    clear();
    var st = store(rem);
    try {
      if (!st) return false;
      st.setItem(KEY, JSON.stringify({ sid: sid, exp: exp }));
      return true;
    } catch (e) {
      return false;
    }
  }
  // 頼みが自分の中のページ（iframe の中）から来たか
  function fromFrame(w) {
    for (var i = 0; i < 6 && w; i++) {
      if (w === f.contentWindow) return true;
      if (w === window || w === w.parent) return false;
      w = w.parent;
    }
    return false;
  }
  window.addEventListener('message', function (e) {
    if (!OK_FROM.test(e.origin) || !fromFrame(e.source)) return;
    var d = e.data;
    if (!d || d.mugi !== 'keep' || typeof d.id !== 'string' || d.id.length > 40) return;
    var r = { mugi: 'keep', id: d.id };
    if (d.type === 'get') {
      var o = read();
      if (o) { r.sid = o.sid; r.rem = o.rem; r.exp = o.exp; }
    } else if (d.type === 'set') {
      if (typeof d.sid !== 'string' || !/^s[0-9a-f]{48}$/.test(d.sid)) return;
      r.ok = write(d.sid, !!d.rem, Number(d.exp) || 0);
    } else if (d.type === 'clear') {
      clear();
      r.ok = true;
    } else if (d.type === 'clean') {
      // 使い終わったご案内（?p=…・?u=…）・前のリンク（?t=…）をアドレスから外す（読み直しで同じ物を開かないように）
      try { history.replaceState(null, '', location.pathname); } catch (err) {}
      direct.href = APP;
      r.ok = true;
    } else {
      return;
    }
    e.source.postMessage(r, e.origin);
  });

  main.replaceChild(f, msg);

  direct.href = src;
  foot.hidden = false;
})();

/* ليلى — auth.js : قفل اللوحة بكلمة سر (SHA-256 + salt، مفيش كلمة سر مكتوبة في الملفات) */
(function (global) {
  'use strict';

  var SESSION_KEY = 'leila.unlocked';
  var AUTH = { salt: 'eb8c774ba0da40af', hash: '8ebe8a1de537e075d5f9be1b25818ce168f4bdd0ec1a840c0a39bb414accb736' };

  /* SHA-256 خفيف، بيشتغل في أي متصفح من غير مكتبات خارجية */
  function sha256(ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var mp = Math.pow, maxWord = mp(2, 32), result = '';
    var words = [], asciiBitLength = ascii.length * 8;
    var hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [], primeCounter = k.length;
    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (var i = 0; i < 313; i += candidate) { isComposite[i] = candidate; }
        hash[primeCounter] = (mp(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mp(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += String.fromCharCode(128);
    while (ascii.length % 64 - 56) { ascii += String.fromCharCode(0); }
    for (i = 0; i < ascii.length; i++) {
      var j = ascii.charCodeAt(i);
      if (j >> 8) { return ''; }
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = (asciiBitLength);
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), oldHash = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
        var temp1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
          (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var temp2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) { hash[i] = (hash[i] + oldHash[i]) | 0; }
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  function utf8(str) { try { return unescape(encodeURIComponent(str)); } catch (e) { return str; } }
  function digest(pw) { return sha256(utf8(AUTH.salt + ':' + pw)); }

  function isUnlocked() {
    try { return sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) { return false; }
  }
  function markUnlocked() { try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {} }
  function clearMark() { try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {} }

  var overlay = null, input = null, errBox = null, form = null, onUnlockCb = null, getIdle = null, idleTimer = null;

  function startIdle() {
    stopIdle();
    var m = getIdle ? Number(getIdle()) : 0;
    if (!m || m <= 0) return;
    idleTimer = setTimeout(function () { lock(); }, m * 60000);
  }
  function stopIdle() { if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; } }

  function show() {
    document.body.classList.add('is-locked');
    if (overlay) overlay.removeAttribute('hidden');
    ['app', 'sidebar', 'tabbar'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) { n.innerHTML = ''; }
    });
    setTimeout(function () { if (input) { input.value = ''; try { input.focus(); } catch (e) {} } }, 80);
  }
  function hide() {
    document.body.classList.remove('is-locked');
    if (overlay) overlay.setAttribute('hidden', 'hidden');
  }

  function lock() { clearMark(); stopIdle(); show(); }
  function unlock() {
    markUnlocked(); hide(); startIdle();
    if (onUnlockCb) { onUnlockCb(); }
  }
  function attempt() {
    if (!input) { return false; }
    var v = input.value || '';
    if (!v) { return false; }
    if (digest(v) === AUTH.hash) { unlock(); return true; }
    if (errBox) { errBox.hidden = false; }
    var card = overlay ? overlay.querySelector('.lock__card') : null;
    if (card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
    input.value = '';
    try { input.focus(); } catch (e) {}
    return false;
  }

  function init(opts) {
    opts = opts || {};
    onUnlockCb = opts.onUnlock || null;
    getIdle = opts.idleMinutes || null;
    overlay = document.getElementById('lock-screen');
    input = document.getElementById('lock-pass');
    errBox = document.getElementById('lock-err');
    form = document.getElementById('lock-form');
    if (form) { form.addEventListener('submit', function (e) { e.preventDefault(); attempt(); }); }
    if (input) { input.addEventListener('input', function () { if (errBox) { errBox.hidden = true; } }); }
    ['pointerdown', 'keydown'].forEach(function (ev) {
      document.addEventListener(ev, function () { if (isUnlocked()) { startIdle(); } }, true);
    });
    if (isUnlocked()) { hide(); startIdle(); } else { show(); }
  }

  global.AUTH = { init: init, lock: lock, unlock: unlock, isUnlocked: isUnlocked, digest: digest };
})(window);

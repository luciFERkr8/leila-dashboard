/* ليلى — store.js : البيانات، التخزين المحلي، والأدوات المشتركة */
(function (global) {
  'use strict';

  var KEY = 'leila.state.v5';
  var SEED_FLAG = 'leila.seeded';

  var CHANNELS = [
    { id: 'hkawy', name: 'حكاوي بالمقلوب', short: 'حكاوي', color: '#8B5CF6', color2: '#5B3FD1' },
    { id: 'mostakawy', name: 'مستكاوي', short: 'مستكاوي', color: '#F0B429', color2: '#C68A12' }
  ];

  var STAGES = [
    { id: 'idea', name: 'فكرة', color: '#F0B429', icon: 'bulb' },
    { id: 'research', name: 'بحث', color: '#3B82F6', icon: 'search' },
    { id: 'script', name: 'سكريبت', color: '#14B8A6', icon: 'pen' },
    { id: 'voice', name: 'تسجيل صوت', color: '#8B5CF6', icon: 'mic' },
    { id: 'images', name: 'توليد صور', color: '#A855F7', icon: 'image' },
    { id: 'animate', name: 'تحريك', color: '#6366F1', icon: 'film' },
    { id: 'edit', name: 'مونتاج', color: '#F97316', icon: 'scissors' },
    { id: 'review', name: 'مراجعة', color: '#EF4444', icon: 'eye' },
    { id: 'published', name: 'منشور', color: '#22C55E', icon: 'check' }
  ];

  var LIB_CATS = [
    { id: 'ideas', name: 'أفكار', color: '#F0B429' },
    { id: 'scripts', name: 'سكريبتات', color: '#14B8A6' },
    { id: 'research', name: 'مصادر بحث', color: '#3B82F6' },
    { id: 'imgprompts', name: 'برومبتات صور', color: '#A855F7' },
    { id: 'instinctprompts', name: 'برومبتات Instinct', color: '#8B5CF6' },
    { id: 'museprompts', name: 'برومبتات Muse', color: '#F97316' },
    { id: 'prodnotes', name: 'ملاحظات إنتاج', color: '#22C55E' },
    { id: 'archive', name: 'أرشيف', color: '#8F959D' }
  ];

  var PRIORITIES = [
    { id: 'high', name: 'عالية', color: '#EF4444' },
    { id: 'mid', name: 'متوسطة', color: '#F0B429' },
    { id: 'low', name: 'منخفضة', color: '#64748B' }
  ];

  /* ---------- أدوات ---------- */
  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function isoDate(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function parseISO(s) {
    if (!s) return null;
    var p = String(s).split('-');
    if (p.length !== 3) return null;
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function addDays(iso, n) {
    var d = parseISO(iso) || new Date();
    d.setDate(d.getDate() + n);
    return isoDate(d);
  }
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var AR_DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  function fmtDate(iso) {
    var d = typeof iso === 'string' ? parseISO(iso) : iso;
    if (!d || isNaN(d)) return '';
    return AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function fmtShort(iso) {
    var d = typeof iso === 'string' ? parseISO(iso) : iso;
    if (!d || isNaN(d)) return '';
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function fmtDayMonth(iso) {
    var d = typeof iso === 'string' ? parseISO(iso) : iso;
    if (!d || isNaN(d)) return '';
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()];
  }
  function fmtNumeric(iso) {
    var d = typeof iso === 'string' ? parseISO(iso) : iso;
    if (!d || isNaN(d)) return '';
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function relDay(iso) {
    var t = isoDate();
    if (iso === t) return 'اليوم';
    if (iso === addDays(t, 1)) return 'غدًا';
    if (iso === addDays(t, -1)) return 'أمس';
    var diff = Math.round((parseISO(iso) - parseISO(t)) / 86400000);
    if (diff > 1) return 'بعد ' + diff + ' يوم';
    return 'من ' + Math.abs(diff) + ' يوم';
  }
  function fmtTime(t) {
    if (!t) return '';
    var p = String(t).split(':');
    var h = Number(p[0]), m = Number(p[1] || 0);
    var suffix = h < 12 ? 'ص' : 'م';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + pad(m) + ' ' + suffix;
  }
  function numOrDash(v) {
    if (v === null || v === undefined || v === '' || isNaN(Number(v))) return '—';
    return Number(v).toLocaleString('en-US');
  }
  function compactNum(n) {
    n = Number(n) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.0', '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace('.0', '') + 'K';
    return String(n);
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* ---------- أغلفة الفيديوهات: الصورة، والبديل النضيف لو مش موجودة ---------- */
  function hexA(hex, a) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return 'rgba(143,149,157,' + a + ')';
    return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')';
  }
  /* مسار الغلاف: رابط ثمبنيل لو موجود، وإلا مسار الغلاف المحفوظ */
  function coverSrc(v) {
    if (!v) return '';
    var raw = v.thumbnail || v.thumbUrl || v.cover;
    return typeof raw === 'string' ? raw.trim() : '';
  }
  function phStyle(chId) {
    var c = chId ? channel(chId) : null;
    if (!c) return '--ph-a:rgba(143,149,157,.20);--ph-b:rgba(143,149,157,.05);--ph-ink:rgba(236,237,239,.55)';
    return '--ph-a:' + hexA(c.color, .34) + ';--ph-b:' + hexA(c.color, .18) + ';--ph-ink:' + hexA(c.color, .95);
  }
  function phMark(chId) {
    var c = chId ? channel(chId) : null;
    return c ? String(c.short || c.name || '•').trim().charAt(0) : '•';
  }
  /* بلوك البديل: نفس مقاس الصورة بالظبط، بلون القناة، وفيه حرف صغير */
  function phHTML(chId, cls) {
    return '<span class="img-ph' + (cls ? ' ' + cls : '') + '"' + (chId ? ' data-ch="' + esc(chId) + '"' : '') +
      ' style="' + phStyle(chId) + '" role="img" aria-label="' + esc(phMark(chId)) + '">' +
      '<span class="img-ph__mark">' + esc(phMark(chId)) + '</span></span>';
  }
  /* <img> الغلاف، أو البديل على طول لو مفيش مسار خالص */
  function thumb(v, cls, opts) {
    opts = opts || {};
    var ch = v && v.channel;
    var src = coverSrc(v);
    if (!src) return phHTML(ch, cls);
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + esc(src) + '"' +
      (ch ? ' data-ch="' + esc(ch) + '"' : '') + ' alt="' + esc(opts.alt || '') + '"' +
      (opts.eager ? '' : ' loading="lazy"') + ' />';
  }
  /* لو صورة فشلت تحميلها: نشيلها من الـDOM ونحط البديل في نفس مكانها */
  function imgFallback(img) {
    if (!img || img.tagName !== 'IMG' || img.getAttribute('data-ph') === '1') return null;
    var ch = img.getAttribute('data-ch');
    if (!ch && img.parentNode && img.parentNode.closest) {
      var wrap = img.parentNode.closest('[data-ch]');
      if (wrap) ch = wrap.getAttribute('data-ch');
    }
    var span = document.createElement('span');
    span.className = (img.className ? img.className + ' ' : '') + 'img-ph';
    span.setAttribute('style', phStyle(ch));
    span.setAttribute('role', 'img');
    span.setAttribute('aria-label', phMark(ch));
    span.setAttribute('data-ph', '1');
    if (ch) span.setAttribute('data-ch', ch);
    var mark = document.createElement('span');
    mark.className = 'img-ph__mark';
    mark.textContent = phMark(ch);
    span.appendChild(mark);
    if (img.parentNode) img.parentNode.replaceChild(span, img);
    return span;
  }

  /* ---------- البيانات الأولية ---------- */
  function seed() {
    var today = isoDate();
    return {
      version: 1,
      seeded: true,
      settings: { appName: 'ليلى', owner: 'مودي', tagline: 'قصص.. أفكار.. واقع مختلف', lockAfter: 0 },
      channels: CHANNELS.map(function (c) {
        return { id: c.id, name: c.name, subs: null, views: null, updatedAt: null };
      }),
      videos: [],
      tasks: [],
      goals: [],
      library: [],
      notes: []
    };
  }

  /* ---------- سلسلة خطوات النشر ---------- */
  var PUB_STEPS = [
    { key: 'thumb', label: 'ثمبنيل', icon: 'image' },
    { key: 'ai', label: 'لابل AI', icon: 'sparkles' },
    { key: 'uploaded', label: 'رفع', icon: 'upload' },
    { key: 'scheduled', label: 'جدولة', icon: 'calendar' },
    { key: 'published', label: 'منشور', icon: 'checkCircle' }
  ];
  var PUB_KEYS = PUB_STEPS.map(function (s) { return s.key; });

  function pubDatePassed(v) {
    if (!v || !v.publishDate) return false;
    var t = new Date(v.publishDate + 'T' + (v.publishTime || '23:59') + ':00').getTime();
    return !isNaN(t) && t <= Date.now();
  }
  /* ليه الشيب مقفول؟ (null = مفتوح) */
  function pubLock(v, key) {
    var pub = (v && v.pub) || {};
    if (key === 'scheduled' && !pub.uploaded) return 'لازم «رفع» يتعلّم الأول';
    if (key === 'published' && !pubDatePassed(v)) {
      return 'لسه ميعاد النشر مجاش' + (v && v.publishDate ? ' (' + fmtShort(v.publishDate) + (v.publishTime ? ' — ' + fmtTime(v.publishTime) : '') + ')' : '');
    }
    return null;
  }
  /* تعلّم/شيل خطوة مع احترام الترتيب */
  function pubSet(v, key, on) {
    if (!v) return { ok: false };
    v.pub = v.pub || {};
    var i = PUB_KEYS.indexOf(key);
    if (i < 0) return { ok: false };
    if (on) {
      var why = pubLock(v, key);
      if (why) return { ok: false, locked: why };
      var filled = 0;
      PUB_KEYS.slice(0, i + 1).forEach(function (k) { if (!v.pub[k]) { v.pub[k] = true; filled++; } });
      return { ok: true, auto: filled };
    }
    PUB_KEYS.slice(i).forEach(function (k) { v.pub[k] = false; });
    return { ok: true, cleared: PUB_KEYS.length - i - 1 };
  }
  function pubFill(v) {
    if (!v) return;
    v.pub = v.pub || {};
    PUB_KEYS.forEach(function (k) { v.pub[k] = !!v.pub[k]; });
    var last = -1;
    PUB_KEYS.forEach(function (k, i) { if (v.pub[k]) last = i; });
    PUB_KEYS.slice(0, last + 1).forEach(function (k) { v.pub[k] = true; });
  }

  /* ---------- التخزين ---------- */
  var state = null;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        state = JSON.parse(raw);
        state = migrate(state);
        return state;
      }
    } catch (e) { console.warn('load failed', e); }
    state = seed();
    save();
    return state;
  }
  function migrate(s) {
    var base = seed();
    s.version = s.version || 1;
    s.channels = s.channels && s.channels.length ? s.channels : base.channels;
    s.channels.forEach(function (c) {
      if (c.subs === undefined) c.subs = null;
      if (c.views === undefined) c.views = null;
      if (!c.updatedAt) c.updatedAt = null;
    });
    s.videos = s.videos || [];
    s.tasks = s.tasks || [];
    s.goals = s.goals || [];
    s.library = s.library || [];
    s.notes = s.notes || [];
    s.settings = s.settings || base.settings;
    if (s.settings.lockAfter === undefined) s.settings.lockAfter = 0;
    s.videos.forEach(function (v) {
      v.pub = v.pub || {};
      pubFill(v);
      v.stage = clamp(Number(v.stage) || 0, 0, 8);
      v.cover = v.cover || (v.channel === 'mostakawy' ? 'assets/img/ph-mostakawy.jpg' : 'assets/img/ph-hkawy.jpg');
    });
    return s;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { console.warn('save failed', e); }
  }
  function get() { return state || load(); }
  function replace(next) { state = migrate(next || seed()); save(); }
  function resetSeed() { state = seed(); save(); return state; }
  function clearAll() {
    state = { version: 1, seeded: false, settings: seed().settings, channels: seed().channels,
      videos: [], tasks: [], goals: [], library: [], notes: [] };
    save(); return state;
  }
  function exportData() {
    return JSON.stringify({ app: 'leila', exportedAt: new Date().toISOString(), state: get() }, null, 2);
  }
  function importData(text) {
    var parsed = JSON.parse(text);
    var next = parsed && parsed.state ? parsed.state : parsed;
    if (!next || typeof next !== 'object') throw new Error('صيغة الملف غير مفهومة');
    if (!Array.isArray(next.videos)) throw new Error('الملف مش فيه قايمة فيديوهات');
    replace(next);
    return next;
  }

  /* ---------- استعلامات ---------- */
  function channel(id) {
    for (var i = 0; i < CHANNELS.length; i++) if (CHANNELS[i].id === id) return CHANNELS[i];
    return CHANNELS[0];
  }
  function stage(i) { return STAGES[clamp(Number(i) || 0, 0, 8)]; }
  function priority(id) {
    for (var i = 0; i < PRIORITIES.length; i++) if (PRIORITIES[i].id === id) return PRIORITIES[i];
    return PRIORITIES[1];
  }
  function libCat(id) {
    for (var i = 0; i < LIB_CATS.length; i++) if (LIB_CATS[i].id === id) return LIB_CATS[i];
    return LIB_CATS[0];
  }
  function video(id) {
    var vs = get().videos;
    for (var i = 0; i < vs.length; i++) if (vs[i].id === id) return vs[i];
    return null;
  }
  function stageProgress(v) { return Math.round(((Number(v.stage) + 1) / STAGES.length) * 100); }
  function counts() {
    var vs = get().videos, out = { total: vs.length, byChannel: {}, published: 0, inWork: 0, ideas: 0 };
    CHANNELS.forEach(function (c) { out.byChannel[c.id] = vs.filter(function (v) { return v.channel === c.id; }).length; });
    vs.forEach(function (v) {
      if (v.stage >= 8) out.published++;
      else if (v.stage <= 0) out.ideas++;
      else out.inWork++;
    });
    return out;
  }
  function tasksFor(date) {
    return get().tasks.filter(function (t) { return t.date === date; })
      .sort(function (a, b) { return String(a.time).localeCompare(String(b.time)); });
  }
  function upcoming(limit) {
    var today = isoDate();
    return get().videos.filter(function (v) { return v.publishDate && v.publishDate >= today && v.stage < 8; })
      .sort(function (a, b) { return String(a.publishDate + (a.publishTime || '')).localeCompare(String(b.publishDate + (b.publishTime || ''))); })
      .slice(0, limit || 3);
  }

  /* ---------- قاعدة عرض اللوحة ---------- */
  var BOARD_PUBLISHED_PER_CHANNEL = 10;
  function board() {
    var vs = get().videos;
    var published = vs.filter(function (v) { return v.stage >= 8; })
      .sort(function (a, b) { return String(b.publishDate || '').localeCompare(String(a.publishDate || '')); });
    var keep = {};
    CHANNELS.forEach(function (c) {
      published.filter(function (v) { return v.channel === c.id; })
        .slice(0, BOARD_PUBLISHED_PER_CHANNEL)
        .forEach(function (v) { keep[v.id] = true; });
    });
    return {
      current: vs.filter(function (v) { return v.stage < 8 || keep[v.id]; }),
      archive: published.filter(function (v) { return !keep[v.id]; })
    };
  }
  /* المجدول بيتعرض باسم «جدولة» (٨/٩) بدل اسم المرحلة */
  function stageLabel(v) {
    if (v && v.pub && v.pub.published) return 'منشور';
    if (v && v.pub && v.pub.scheduled && Number(v.stage) === 7) return 'جدولة';
    return stage(v ? v.stage : 0).name;
  }

  global.L = {
    KEY: KEY, CHANNELS: CHANNELS, STAGES: STAGES, LIB_CATS: LIB_CATS, PRIORITIES: PRIORITIES,
    PUB_STEPS: PUB_STEPS, pubLock: pubLock, pubSet: pubSet, pubFill: pubFill, pubDatePassed: pubDatePassed,
    board: board, stageLabel: stageLabel, uid: uid, isoDate: isoDate, parseISO: parseISO, addDays: addDays,
    fmtDate: fmtDate, fmtShort: fmtShort, fmtDayMonth: fmtDayMonth, fmtNumeric: fmtNumeric, relDay: relDay, fmtTime: fmtTime,
    compactNum: compactNum, numOrDash: numOrDash, esc: esc, clamp: clamp, pad: pad,
    coverSrc: coverSrc, thumb: thumb, phHTML: phHTML, imgFallback: imgFallback,
    load: load, save: save, get: get, replace: replace, resetSeed: resetSeed, clearAll: clearAll,
    exportData: exportData, importData: importData, seed: seed,
    channel: channel, stage: stage, priority: priority, libCat: libCat, video: video,
    stageProgress: stageProgress, counts: counts, tasksFor: tasksFor, upcoming: upcoming
  };
})(window);

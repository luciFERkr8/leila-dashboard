/* ليلى — sync.js : مزامنة بيانات الإنتاج من data/production.json */
(function (global) {
  'use strict';

  var PROD_URL = 'data/production.json';
  var PUB_DEFAULT = { thumb: false, ai: false, uploaded: false, scheduled: false, published: false };

  function norm(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[«»"'’‘.,،؛:!?؟…\-–—()\[\]]/g, ' ')
      .replace(/\s+/g, '')
      .trim();
  }
  function sameTitle(a, b) {
    a = norm(a); b = norm(b);
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.length >= 8 && b.length >= 8 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return true;
    return false;
  }
  function isPhantom(v) {
    var src = String((v && (v.thumbnail || v.thumbUrl || v.cover)) || '');
    return src.indexOf('assets/img/thumb-v-') !== -1;
  }

  function apply(data) {
    if (!data || !Array.isArray(data.videos) || !data.videos.length) return false;
    var L = global.L;
    if (!L) return false;

    var s = L.get();
    if (!s || !Array.isArray(s.videos)) return false;

    var touched = 0;

    data.videos.forEach(function (p) {
      if (!p || !p.title) return;
      var id = 'prod-' + (p.id || p.ytId || norm(p.title));
      var stage = Math.max(0, Math.min(8, Number(p.stage) || 0));
      var pub = Object.assign({}, PUB_DEFAULT, p.pub || {});

      var v = null, i;
      for (i = 0; i < s.videos.length; i++) {
        if (s.videos[i] && s.videos[i].id === id) { v = s.videos[i]; break; }
      }
      if (!v) {
        for (i = 0; i < s.videos.length; i++) {
          var cand = s.videos[i];
          if (cand && cand.source === 'production' && cand.id !== id && sameTitle(cand.title, p.title)) { v = cand; break; }
        }
        if (v) v.id = id;
      }
      if (!v) {
        v = { id: id, createdAt: L.isoDate() };
        s.videos.push(v);
      }

      v.title = p.title;
      v.channel = p.channel || 'hkawy';
      v.type = p.type || 'short';
      v.priority = p.priority || 'mid';
      v.publishDate = p.publishDate || null;
      v.publishTime = p.publishTime || null;
      v.desc = p.desc || '';
      v.notes = p.notes || '';
      v.links = Array.isArray(p.links) ? p.links.filter(Boolean) : [];
      v.thumbnail = p.thumbnail || '';
      if (!v.cover && !p.thumbnail) {
        v.cover = v.channel === 'mostakawy' ? 'assets/img/ph-mostakawy.jpg' : 'assets/img/ph-hkawy.jpg';
      }
      v.source = 'production';
      v.pub = pub;

      if (v.pub.scheduled && !v.pub.published && v.publishDate) {
        var t = new Date(v.publishDate + 'T' + (v.publishTime || '23:59') + ':00').getTime();
        if (!isNaN(t) && t <= Date.now()) v.pub.published = true;
      }
      v.stage = v.pub.published ? 8 : stage;

      touched++;
    });

    var before = s.videos.length;
    s.videos = s.videos.filter(function (v) {
      if (!v) return false;
      if (v.source === 'production') return true;
      if (isPhantom(v)) return false;
      return true;
    });
    var removed = before - s.videos.length;

    if (data.updatedAt) s.prodUpdatedAt = data.updatedAt;
    L.save();
    return touched > 0 || removed > 0;
  }

  function sync() {
    if (typeof global.fetch !== 'function') return;
    try {
      global.fetch(PROD_URL + '?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r && r.ok ? r.json() : null; })
        .then(function (d) {
          if (apply(d)) {
            try { global.dispatchEvent(new Event('hashchange')); } catch (e) {}
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sync);
  } else {
    sync();
  }
})(window);

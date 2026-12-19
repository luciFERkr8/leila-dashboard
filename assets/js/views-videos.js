/* ليلى — views-videos.js : قايمة الفيديوهات + التفاصيل + الفورم */
(function (global) {
  'use strict';
  var V = global.V;
  var P = V.parts;

  function filterState() {
    global.UI = global.UI || {};
    UI.vf = UI.vf || { ch: 'all', status: 'all', q: '' };
    return UI.vf;
  }

  function statusOf(v) {
    if (v.stage >= 8) return 'published';
    if (v.stage === 7) return 'review';
    return 'work';
  }

  V.videos = function () {
    var f = filterState(), all = L.board().current;
    var list = all.filter(function (v) {
      if (f.ch !== 'all' && v.channel !== f.ch) return false;
      if (f.status !== 'all' && statusOf(v) !== f.status) return false;
      if (f.q && (v.title + ' ' + (v.desc || '')).toLowerCase().indexOf(f.q.toLowerCase()) === -1) return false;
      return true;
    });

    var chChips = [{ id: 'all', name: 'الكل' }].concat(L.CHANNELS.map(function (c) { return { id: c.id, name: c.short }; })).map(function (c) {
      return '<button class="chip' + (f.ch === c.id ? ' is-active' : '') + '" data-fch="' + c.id + '">' + c.name + '</button>';
    }).join('');
    var stChips = [
      { id: 'all', name: 'كل الحالات' }, { id: 'work', name: 'قيد التنفيذ' },
      { id: 'review', name: 'قيد المراجعة' }, { id: 'published', name: 'منشور' }
    ].map(function (c) {
      return '<button class="chip' + (f.status === c.id ? ' is-active' : '') + '" data-fst="' + c.id + '">' + c.name + '</button>';
    }).join('');

    var cards = list.length ? list.map(P.videoCard).join('') :
      '<div class="empty">' + I('film') + '<div class="empty__t">مفيش فيديوهات بالفلتر ده</div><div class="empty__s">غيّر الفلتر أو أضف فيديو جديد</div></div>';

    return '' +
    '<div class="screen">' +
      '<div class="topbar">' +
        '<button class="btn btn--icon btn--gold" data-nav="#/videos/new" aria-label="إضافة فيديو جديد">' + I('plus') + '</button>' +
        '<h1 class="topbar__title">الفيديوهات' + I('film') + '</h1>' +
      '</div>' +

      '<div class="page-head">' +
        '<div><h1 style="font-size:24px;display:flex;align-items:center;gap:9px">' + I('film') + 'الفيديوهات</h1>' +
        '<p class="tiny muted" style="margin-top:4px">' + all.length + ' فيديو في القناتين · ' + L.board().archive.length + ' قديم في أرشيف المكتبة</p></div>' +
        '<button class="btn btn--gold" data-nav="#/videos/new">' + I('plus') + 'إضافة فيديو جديد</button>' +
      '</div>' +

      '<div class="stack" style="margin-top:12px">' +
        '<div class="chip-row">' + chChips + '</div>' +
        '<div class="chip-row">' + stChips + '</div>' +
        '<div class="row" style="background:var(--input-bg);border:1px solid var(--line);border-radius:12px;padding:0 12px;height:44px">' +
          '<span style="color:var(--muted-2);display:flex">' + I('search') + '</span>' +
          '<input class="grow" id="video-search" placeholder="ابحث باسم الفيديو..." value="' + L.esc(f.q) + '" ' +
            'style="background:none;border:0;outline:none;font-size:13.5px;height:100%" />' +
        '</div>' +
        '<div class="videos-grid">' + cards + '</div>' +
      '</div>' +
    '</div>';
  };

  /* ---------- تفاصيل ---------- */
  V.videoDetail = function (id) {
    var v = L.video(id);
    if (!v) return '<div class="screen"><div class="empty">' + I('alert') + '<div class="empty__t">الفيديو مش موجود</div></div></div>';
    var st = L.stage(v.stage), ch = L.channel(v.channel), p = L.stageProgress(v);
    var pub = v.pub || {};
    var canSchedule = !!pub.uploaded;
    var pubDone = L.PUB_STEPS.filter(function (st) { return !!pub[st.key]; }).length;

    var steps = L.STAGES.map(function (s, i) {
      var done = i <= v.stage;
      return '<button class="check-item' + (done ? ' is-done' : '') + '" data-set-stage="' + v.id + ':' + i + '" style="width:100%;text-align:start">' +
        '<span class="check-item__lbl">' + s.name + '</span>' +
        '<span class="check-box' + (done ? ' is-done' : '') + '">' + I('check') + '</span>' +
      '</button>';
    }).join('');

    function pubItem(step, done) {
      var lock = done ? null : L.pubLock(v, step.key);
      return '<div class="publish-item' + (done ? ' is-done' : '') + (lock ? ' is-locked' : '') + '">' +
        '<span class="row" style="gap:9px"><span class="publish-item__ico">' + I(step.icon) + '</span>' +
        '<span style="font-weight:600;color:' + (done ? '#F4E6C4' : '#C3CFE2') + '">' + step.label + '</span>' +
        (lock ? '<span class="tiny" style="color:var(--muted-2);font-weight:500">مقفول</span>' : '') + '</span>' +
        '<button class="check-box' + (done ? ' is-done' : '') + (lock ? ' is-locked' : '') + '" data-pub="' + v.id + ':' + step.key + '" aria-label="' + step.label + '" ' +
          (lock ? 'disabled aria-disabled="true"' : '') +
          'style="' + (done ? 'background:var(--gold);border-color:var(--gold)' : '') + '">' + I('check') + '</button>' +
      '</div>';
    }
    var lockNote = (function () {
      var first = null;
      L.PUB_STEPS.forEach(function (st) { if (!first && !pub[st.key]) { var w = L.pubLock(v, st.key); if (w) first = '«' + st.label + '» مقفولة: ' + w; } });
      return first ? '<div class="lock-note">' + I('alert') + '<span>' + first + '<br />الترتيب: ثمبنيل → لابل <bdi>AI</bdi> → رفع → جدولة → منشور، وأي خطوة بتتعلّم بتعلّم اللي قبلها.</span></div>' : '';
    })();

    var links = (v.links || []).filter(Boolean).map(function (u) {
      return '<a class="link-pill" href="' + L.esc(u) + '" target="_blank" rel="noopener">' + I('link') + '<span class="truncate">' + L.esc(u) + '</span></a>';
    }).join(' ');

    return '' +
    '<div class="screen narrow">' +
      '<div class="topbar">' +
        '<button class="btn btn--icon btn--ghost" data-back="1" aria-label="رجوع">' + I('chevronRight') + '</button>' +
        '<h1 class="topbar__title">تفاصيل الفيديو</h1>' +
        '<button class="btn btn--icon btn--ghost" data-menu="' + v.id + '" aria-label="خيارات">' + I('more') + '</button>' +
      '</div>' +

      '<div class="detail-cover" style="margin-top:6px">' +
        '<img src="' + L.esc(v.cover) + '" alt="غلاف الفيديو" />' +
        '<div class="detail-cover__play"><span>' + I('play') + '</span></div>' +
      '</div>' +

      '<h1 class="detail-title">' + L.esc(v.title) + '</h1>' +
      '<div class="detail-meta">' +
        '<span>' + P.typeLabel(v.type) + '</span><span style="color:var(--ink-5)">•</span>' +
        '<span>' + L.esc(v.duration || '—') + '</span><span style="color:var(--ink-5)">•</span>' +
        P.chanPill(v.channel) +
        '<span class="badge" style="background:' + st.color + '22;color:' + st.color + '"><span class="dot" style="background:' + st.color + '"></span>' + L.stageLabel(v) + '</span>' +
      '</div>' +
      (v.desc ? '<p class="detail-desc">' + L.esc(v.desc) + '</p>' : '') +

      '<div class="stack" style="margin-top:14px">' +
        '<section class="card">' +
          '<div class="card__head" style="margin-bottom:9px"><span class="card__title">مرحلة الإنتاج</span><span class="tiny muted ltr">' + (v.stage + 1) + ' / ' + L.STAGES.length + '</span></div>' +
          '<div class="row row--between" style="margin-bottom:9px">' +
            '<span class="stage-badge" style="background:' + st.color + '22;color:' + st.color + '">' + L.stageLabel(v) + '</span>' +
            '<span class="dot" style="background:' + st.color + ';width:11px;height:11px"></span>' +
          '</div>' +
          '<div class="bar" style="height:7px"><i class="bar__fill" style="width:' + p + '%;background:var(--gold)"></i></div>' +
          '<div class="field" style="margin-top:12px">' +
            '<label class="field__label" for="stage-select">تغيير المرحلة</label>' +
            '<select class="select" id="stage-select" data-stage-select="' + v.id + '">' +
              L.STAGES.map(function (s, i) { return '<option value="' + i + '"' + (i === v.stage ? ' selected' : '') + '>' + s.name + '</option>'; }).join('') +
            '</select>' +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<div class="card__head" style="margin-bottom:4px"><span class="card__title">الخطوات</span><span class="tiny muted">' + (v.stage + 1) + ' مكتملة</span></div>' +
          '<div class="check-list">' + steps + '</div>' +
        '</section>' +

        '<section class="publish-block">' +
          '<div class="card__head" style="margin-bottom:4px"><span class="card__title" style="color:var(--gold)">' + I('upload') + 'النشر</span>' +
            '<span class="tiny ltr" style="color:var(--gold);font-weight:700">' + pubDone + ' / ' + L.PUB_STEPS.length + '</span></div>' +
          L.PUB_STEPS.map(function (step) { return pubItem(step, pub[step.key]); }).join('') +
          lockNote +
          '<button class="btn ' + (canSchedule ? 'btn--gold' : 'is-locked') + ' btn--block" style="margin-top:11px" ' +
            (canSchedule ? 'data-schedule="' + v.id + '"' : 'disabled aria-disabled="true"') + '>' +
            I('calendar') + (pub.scheduled ? 'متجدول — عدّل الموعد' : 'جدولة النشر') + '</button>' +
        '</section>' +

        (v.notes ? '<section class="card"><div class="card__head" style="margin-bottom:8px"><span class="card__title">' + I('pen') + 'ملاحظات</span></div><div class="notes-box">' + L.esc(v.notes) + '</div></section>' : '') +

        (links ? '<section class="card"><div class="card__head" style="margin-bottom:8px"><span class="card__title">' + I('link') + 'روابط</span></div><div class="row" style="flex-wrap:wrap;gap:7px">' + links + '</div></section>' : '') +

        '<div class="row" style="gap:10px">' +
          '<button class="btn btn--ghost grow" data-edit="' + v.id + '">' + I('edit') + 'تعديل الفيديو</button>' +
          '<button class="btn btn--danger btn--icon" data-delete="' + v.id + '" aria-label="حذف">' + I('trash') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  };

  /* ---------- إضافة / تعديل ---------- */
  V.videoForm = function (id) {
    var v = id ? L.video(id) : null;
    var isEdit = !!v;
    var d = v || { title: '', channel: 'hkawy', type: 'short', stage: 0, priority: 'mid', duration: '', notes: '', links: [], publishDate: L.addDays(L.isoDate(), 3), desc: '' };
    var chSeg = L.CHANNELS.map(function (c) {
      return '<button type="button" class="seg__opt' + (d.channel === c.id ? ' is-active' : '') + '" data-form-ch="' + c.id + '" style="' + (d.channel === c.id ? 'background:' + c.color + ';color:#0B1020' : '') + '">' + c.short + '</button>';
    }).join('');
    var typeSeg = ['short', 'long'].map(function (t) {
      return '<button type="button" class="seg__opt' + (d.type === t ? ' is-active' : '') + '" data-form-type="' + t + '">' + (t === 'short' ? 'Short' : 'Long') + '</button>';
    }).join('');
    var prSeg = L.PRIORITIES.map(function (p) {
      return '<button type="button" class="seg__opt seg__opt--' + (p.id === 'mid' ? 'mid' : p.id) + (d.priority === p.id ? ' is-active' : '') + '" data-form-priority="' + p.id + '">' + p.name + '</button>';
    }).join('');

    return '' +
    '<div class="screen">' +
      '<div class="topbar">' +
        '<button class="btn btn--icon btn--ghost" data-back="1" aria-label="رجوع">' + I('chevronRight') + '</button>' +
        '<h1 class="topbar__title">' + (isEdit ? 'تعديل الفيديو' : 'إضافة فيديو جديد') + '</h1>' +
        '<span style="width:42px"></span>' +
      '</div>' +
      '<form class="form-grid" id="video-form" data-id="' + (isEdit ? v.id : '') + '" style="margin-top:8px">' +
        '<div class="field"><label class="field__label" for="f-title">اسم الفيديو أو الفكرة</label>' +
          '<input class="input" id="f-title" name="title" placeholder="مثال: ما وراء فكرة فيلم ..." value="' + L.esc(d.title) + '" required maxlength="120" /></div>' +
        '<div class="field"><span class="field__label">القناة</span><div class="seg">' + chSeg + '</div>' +
          '<input type="hidden" name="channel" value="' + d.channel + '" /></div>' +
        '<div class="field"><span class="field__label">نوع الفيديو</span><div class="seg">' + typeSeg + '</div>' +
          '<input type="hidden" name="type" value="' + d.type + '" /></div>' +
        '<div class="field"><label class="field__label" for="f-stage">المرحلة الحالية</label>' +
          '<select class="select" id="f-stage" name="stage">' +
            L.STAGES.map(function (s, i) { return '<option value="' + i + '"' + (i === d.stage ? ' selected' : '') + '>' + s.name + '</option>'; }).join('') +
          '</select></div>' +
        '<div class="field"><span class="field__label">أولوية العمل</span><div class="seg">' + prSeg + '</div>' +
          '<input type="hidden" name="priority" value="' + d.priority + '" /></div>' +
        '<div class="row" style="gap:10px">' +
          '<div class="field grow"><label class="field__label" for="f-dur">المدة (اختياري)</label>' +
            '<input class="input" id="f-dur" name="duration" placeholder="0:45" value="' + L.esc(d.duration || '') + '" /></div>' +
          '<div class="field grow"><label class="field__label" for="f-date">تاريخ النشر</label>' +
            '<input class="input" id="f-date" name="publishDate" type="date" value="' + L.esc(d.publishDate || '') + '" /></div>' +
        '</div>' +
        '<div class="field"><label class="field__label" for="f-desc">وصف قصير</label>' +
          '<textarea class="textarea" id="f-desc" name="desc" style="min-height:70px" placeholder="سطرين عن فكرة الفيديو...">' + L.esc(d.desc || '') + '</textarea></div>' +
        '<div class="field"><label class="field__label" for="f-notes">ملاحظات إضافية</label>' +
          '<textarea class="textarea" id="f-notes" name="notes" placeholder="أي تفاصيل مهمة...">' + L.esc(d.notes || '') + '</textarea></div>' +
        '<div class="field"><label class="field__label" for="f-links">المصادر (اختياري)</label>' +
          '<input class="input" id="f-links" name="links" placeholder="https://..." value="' + L.esc((d.links || []).join(' ')) + '" /></div>' +
        '<button class="btn btn--gold btn--block" type="submit">' + I('save') + (isEdit ? 'حفظ التعديلات' : 'حفظ') + '</button>' +
        '<button class="btn btn--ghost btn--block" type="button" data-back="1">إلغاء</button>' +
      '</form>' +
    '</div>';
  };
})(window);

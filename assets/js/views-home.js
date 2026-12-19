/* ليلى — views-home.js : الرئيسية (موبايل + ديسكتوب) */
(function (global) {
  'use strict';
  var V = global.V = global.V || {};

  function stageBadge(v, size) {
    var st = L.stage(v.stage), label = L.stageLabel(v);
    return '<span class="badge" style="background:' + st.color + '22;color:' + st.color + ';border:1px solid ' + st.color + '44' + (size ? ';font-size:11px' : '') + '">' + label + '</span>';
  }
  function whenLine(v) {
    if (!v.publishDate) return '';
    var sched = !!(v.pub && v.pub.scheduled);
    var txt = sched
      ? 'مجدول · ' + L.relDay(v.publishDate) + (v.publishTime ? ' — ' + L.fmtTime(v.publishTime) : '')
      : 'نُشر · ' + L.fmtShort(v.publishDate);
    return '<div class="video-card__when' + (sched ? ' is-sched' : '') + '">' + txt + '</div>';
  }
  function chanPill(chId) {
    var c = L.channel(chId);
    return '<span class="chan-pill" data-ch="' + c.id + '" style="background:' + c.color + '1f;color:' + c.color + '"><span class="dot" style="background:' + c.color + '"></span>' + c.short + '</span>';
  }
  function typeLabel(t) { return t === 'long' ? 'Long' : 'Short'; }

  function videoCard(v) {
    var st = L.stage(v.stage), p = L.stageProgress(v), ch = L.channel(v.channel);
    return '' +
      '<article class="video-card" data-open="' + v.id + '" tabindex="0" role="button" aria-label="' + L.esc(v.title) + '">' +
        '<img class="video-card__thumb" src="' + L.esc(v.cover) + '" alt="" loading="lazy" />' +
        '<div class="video-card__body">' +
          '<div class="row row--between" style="gap:6px;align-items:flex-start">' +
            '<h3 class="video-card__title grow">' + L.esc(v.title) + '</h3>' +
            '<button class="kebab" data-menu="' + v.id + '" aria-label="خيارات">' + I('more') + '</button>' +
          '</div>' +
          '<div class="video-card__meta">' +
            '<span class="video-card__type">' + typeLabel(v.type) + '</span>' +
            chanPill(v.channel) +
            stageBadge(v) +
          '</div>' +
          whenLine(v) +
          '<div class="video-card__foot">' +
            '<span class="video-card__bar bar"><i class="bar__fill" style="width:' + p + '%;background:' + st.color + '"></i></span>' +
            '<span class="video-card__stage-num ltr">' + (v.stage + 1) + '/' + L.STAGES.length + '</span>' +
          '</div>' +
          '<div class="pub-mini">' +
            L.PUB_STEPS.map(function (st) {
              var on = !!(v.pub && v.pub[st.key]);
              var lock = on ? null : L.pubLock(v, st.key);
              var lbl = st.key === 'ai' ? 'AI' : st.label;
              return '<button class="pub-mini__item' + (on ? ' is-on' : '') + (lock ? ' is-locked' : '') + '" data-pub="' + v.id + ':' + st.key + '" title="' + (lock || st.label) + '"' +
                (lock ? ' disabled aria-disabled="true"' : '') + '>' + (on ? '✓ ' : '') + lbl + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function taskRow(t, opts) {
    opts = opts || {};
    return '' +
      '<div class="task-row' + (t.done ? ' is-done' : '') + '" data-task="' + t.id + '">' +
        '<span class="task-row__time">' + L.fmtTime(t.time) + '</span>' +
        '<span class="task-row__title">' + L.esc(t.title) + '</span>' +
        (opts.del ? '<button class="task-row__del" data-del-task="' + t.id + '" aria-label="حذف المهمة">' + I('trash') + '</button>' : '') +
        '<button class="check-box' + (t.done ? ' is-done' : '') + '" data-toggle-task="' + t.id + '" aria-label="تم" style="' + (t.done ? 'background:var(--gold);border-color:var(--gold)' : '') + '">' + I('check') + '</button>' +
      '</div>';
  }

  function tableRow(v) {
    var st = L.stage(v.stage), p = L.priority(v.priority), ch = L.channel(v.channel);
    return '' +
      '<tr data-open="' + v.id + '" style="cursor:pointer">' +
        '<td><div class="table__name">' +
          '<img class="table__thumb" src="' + L.esc(v.cover) + '" alt="" loading="lazy" />' +
          '<div><div class="table__title">' + L.esc(v.title) + '</div>' +
          '<div class="table__sub">' + ch.name + '</div></div>' +
        '</div></td>' +
        '<td>' + typeLabel(v.type) + '</td>' +
        '<td><span class="badge" style="background:' + st.color + '26;color:' + st.color + '">' + L.stageLabel(v) + '</span></td>' +
        '<td><span class="badge" style="background:' + p.color + '26;color:' + p.color + '">' + p.name + '</span></td>' +
        '<td class="table__date">' + (v.publishDate ? L.fmtNumeric(v.publishDate) : '—') + '</td>' +
        '<td><span class="check-box' + (v.stage >= 8 ? ' is-done' : '') + '" style="' + (v.stage >= 8 ? 'background:var(--gold);border-color:var(--gold)' : '') + '">' + I('check') + '</span></td>' +
      '</tr>';
  }

  V.home = function () {
    var s = L.get(), c = L.counts(), today = L.isoDate();
    function sumKnown(key) {
      var known = s.channels.filter(function (x) { return x[key] !== null && x[key] !== undefined && x[key] !== '' && !isNaN(Number(x[key])); });
      if (!known.length) return null;
      return known.reduce(function (a, x) { return a + Number(x[key]); }, 0);
    }
    var subs = sumKnown('subs');
    var views = sumKnown('views');
    var updatedAt = s.channels.map(function (x) { return x.updatedAt; }).filter(Boolean).sort().pop() || null;
    var weekAgo = L.addDays(today, -6);
    var newThisWeek = s.videos.filter(function (v) { return (v.createdAt || '') >= weekAgo; }).length;
    var publishedThisWeek = s.videos.filter(function (v) { return v.stage >= 8 && (v.publishDate || '') >= weekAgo; }).length;
    var ideasThisWeek = s.videos.filter(function (v) { return v.stage === 0 && (v.createdAt || '') >= weekAgo; }).length;
    var todayTasks = L.tasksFor(today);
    var doneToday = todayTasks.filter(function (t) { return t.done; }).length;
    var up = L.upcoming(3);
    var inReview = s.videos.filter(function (v) { return v.stage === 7; }).length;
    var inWork = s.videos.filter(function (v) { return v.stage < 7; }).length;
    var inRoad = inReview + inWork;
    var weekGoal = s.goals.filter(function (g) { return g.period === 'week' && g.scope === 'all'; })[0];
    var weekPct = weekGoal ? Math.round((weekGoal.current / weekGoal.target) * 100) : 0;

    var chanCards = L.CHANNELS.map(function (ch) {
      var n = c.byChannel[ch.id] || 0;
      var chRow = s.channels.filter(function (x) { return x.id === ch.id; })[0] || {};
      return '' +
        '<div class="chan-card">' +
          '<span class="chan-card__glow" style="background:' + ch.color + '"></span>' +
          '<div class="chan-card__name"><span class="dot" style="background:' + ch.color + '"></span>' + ch.name + '</div>' +
          '<div class="chan-card__num">' + n + ' <span class="tiny muted" style="font-weight:600">فيديو</span></div>' +
          '<div class="chan-card__meta"><span class="ltr">' + L.numOrDash(chRow.subs) + '</span> مشترك · <span class="ltr">' + L.numOrDash(chRow.views) + '</span> مشاهدة</div>' +
        '</div>';
    }).join('');

    var appts = up.length ? up.map(function (v) {
      var ch = L.channel(v.channel);
      return '' +
        '<div class="appt" data-open="' + v.id + '">' +
          '<img class="appt__thumb" src="' + L.esc(v.cover) + '" alt="" loading="lazy" />' +
          '<div class="grow"><div class="appt__title">نشر «' + L.esc(v.title) + '»</div>' +
          '<div class="appt__meta">' + ch.short + ' · ' + typeLabel(v.type) + '</div></div>' +
          '<div class="appt__when">' + L.relDay(v.publishDate) + (v.publishTime ? ' - ' + L.fmtTime(v.publishTime) : '') + '</div>' +
        '</div>';
    }).join('') : '<div class="empty">' + I('calendar') + '<div class="empty__t">مفيش مواعيد قريبة</div></div>';

    var quickNotes = (s.notes || []).map(function (n) {
      return '<label class="check-item' + (n.done ? ' is-done' : '') + '" data-note="' + n.id + '">' +
        '<span class="check-item__lbl">' + L.esc(n.text) + '</span>' +
        '<span class="check-box' + (n.done ? ' is-done' : '') + '">' + I('check') + '</span></label>';
    }).join('');

    return '' +
    '<div class="screen">' +

      /* ---------- موبايل ---------- */
      '<div class="only-mobile">' +
        '<div class="topbar">' +
          '<div class="row" style="gap:8px">' +
            '<div class="avatar">' + L.esc((s.settings.owner || 'م').slice(0, 1)) + '</div>' +
            '<div><div style="font-weight:700;font-size:14px;line-height:1.3">' + L.esc(s.settings.owner || 'مودي') + '</div>' +
            '<div class="tiny muted" style="line-height:1.2">مدير القنوات</div></div>' +
          '</div>' +
          '<button class="btn btn--icon btn--ghost" data-nav="#/settings" aria-label="الإعدادات">' + I('settings') + '</button>' +
        '</div>' +
        '<section class="hero">' +
          '<img class="hero__img" src="assets/img/cover-hero.jpg" alt="" />' +
          '<div class="hero__badge"><span class="hero__date">' + L.fmtShort(today) + '</span></div>' +
          '<div class="hero__body">' +
            '<h1 class="hero__title"><span>' + L.esc(s.settings.appName || 'ليلى') + '</span></h1>' +
            '<div class="hero__line"></div>' +
            '<div class="hero__sub"><span class="yt">' + I('play') + '</span>' + L.esc(s.settings.tagline || 'قصص.. أفكار.. واقع مختلف') + '</div>' +
          '</div>' +
        '</section>' +

        '<div class="stack" style="margin-top:14px">' +
          '<section class="card stats-card">' +
            '<div class="row row--between"><span class="card__title">إحصائيات القنوات</span><span class="tiny muted">مدير القنوات</span></div>' +
            '<div class="stats-grid">' +
              '<div class="stat"><div class="stat__label">فيديوهات الأسبوع</div><div class="stat__value">' + publishedThisWeek + '</div>' +
                '<div class="stat__delta">من ' + c.published + ' منشور</div></div>' +
              '<div class="stat"><div class="stat__label">منشور</div><div class="stat__value">' + c.published + '</div>' +
                '<div class="stat__delta" style="color:var(--muted)">من ' + c.total + ' فيديو</div></div>' +
              '<div class="stat"><div class="stat__label">في الطريق</div><div class="stat__value">' + inRoad + '</div>' +
                '<div class="stat__delta" style="color:var(--muted)">' + inReview + ' مجدول · ' + inWork + ' قيد التنفيذ</div></div>' +
            '</div>' +
          '</section>' +

          '<div class="chan-row">' + chanCards + '</div>' +

          '<section class="card">' +
            '<div class="card__head"><span class="card__title">' + I('chart') + 'حالة الإنتاج</span><span class="tiny muted">' + c.total + ' فيديو</span></div>' +
            '<div class="prod-seg">' +
              '<div class="prod-seg__item"><div class="prod-seg__bar"><i style="width:' + (c.total ? (inWork / c.total * 100) : 0) + '%;background:var(--gold)"></i></div>' +
                '<div class="prod-seg__val">' + inWork + '</div><div class="prod-seg__lbl">فيد التنفيذ</div></div>' +
              '<span class="prod-seg__plus">+</span>' +
              '<div class="prod-seg__item"><div class="prod-seg__bar"><i style="width:' + (c.total ? (inReview / c.total * 100) : 0) + '%;background:#3B82F6"></i></div>' +
                '<div class="prod-seg__val">' + inReview + '</div><div class="prod-seg__lbl">فيد المراجعة</div></div>' +
              '<span class="prod-seg__plus">+</span>' +
              '<div class="prod-seg__item"><div class="prod-seg__bar"><i style="width:' + (c.total ? (c.published / c.total * 100) : 0) + '%;background:#22C55E"></i></div>' +
                '<div class="prod-seg__val">' + c.published + '</div><div class="prod-seg__lbl">منشور</div></div>' +
            '</div>' +
          '</section>' +

          '<section class="card">' +
            '<div class="card__head"><span class="card__title">' + I('clock') + 'أقرب المواعيد</span><button class="tiny" style="color:var(--gold);font-weight:700" data-nav="#/videos">الكل</button></div>' +
            '<div class="stack" style="gap:8px">' + appts + '</div>' +
          '</section>' +

          '<button class="btn btn--gold cta-add" data-nav="#/videos/new">' + I('plus') + 'إضافة فيديو جديد</button>' +
        '</div>' +
      '</div>' +

      /* ---------- ديسكتوب ---------- */
      '<div class="hide-mobile">' +
        '<section class="hero" style="border-radius:0 0 24px 24px;margin:0 -26px 18px;min-height:210px">' +
          '<img class="hero__img" src="assets/img/cover-hero.jpg" alt="" />' +
          '<div class="hero__badge"><span class="hero__date">' + L.fmtDate(today) + '</span></div>' +
          '<div class="hero__body" style="padding:22px 34px 22px">' +
            '<h1 class="hero__title" style="font-size:40px"><span>' + L.esc(s.settings.appName || 'ليلى') + '</span></h1>' +
            '<div class="hero__line"></div>' +
            '<div class="hero__sub"><span class="yt">' + I('play') + '</span>' + L.esc(s.settings.tagline || 'قصص.. أفكار.. واقع مختلف') + '</div>' +
          '</div>' +
        '</section>' +

        '<div class="kpi-grid">' +
          '<div class="kpi"><span class="kpi__ico" style="background:linear-gradient(150deg,#8B5CF6,#6D28D9)">' + I('film') + '</span>' +
            '<div><div class="kpi__val">' + publishedThisWeek + '</div><div class="kpi__lbl">فيديوهات الأسبوع</div><div class="kpi__delta" style="color:var(--muted)">من ' + c.total + ' فيديو</div></div></div>' +
          '<div class="kpi"><span class="kpi__ico" style="background:linear-gradient(150deg,#22C55E,#15803D)">' + I('check') + '</span>' +
            '<div><div class="kpi__val">' + c.published + '</div><div class="kpi__lbl">منشورة</div><div class="kpi__delta">' + publishedThisWeek + ' هذا الأسبوع</div></div></div>' +
          '<div class="kpi"><span class="kpi__ico" style="background:linear-gradient(150deg,#6366F1,#4338CA)">' + I('clock') + '</span>' +
            '<div><div class="kpi__val">' + inRoad + '</div><div class="kpi__lbl">في الطريق</div><div class="kpi__delta" style="color:var(--muted)">' + inReview + ' مجدول · ' + inWork + ' قيد التنفيذ</div></div></div>' +
          '<div class="kpi"><span class="kpi__ico" style="background:linear-gradient(150deg,#F0B429,#B45309)">' + I('bulb') + '</span>' +
            '<div><div class="kpi__val">' + c.ideas + '</div><div class="kpi__lbl">أفكار جديدة</div><div class="kpi__delta">' + (ideasThisWeek ? '↑ ' + ideasThisWeek + ' هذا الأسبوع' : 'مفيش جديدة') + '</div></div></div>' +
          '<div class="kpi"><span class="kpi__ico" style="background:linear-gradient(150deg,#EF4444,#B91C1C)">' + I('target') + '</span>' +
            '<div><div class="kpi__val">' + weekPct + '%</div><div class="kpi__lbl">تقدم الأسبوع</div>' +
            '<div class="bar" style="width:88px;margin-top:5px"><i class="bar__fill" style="width:' + Math.min(100, weekPct) + '%;background:var(--green)"></i></div></div></div>' +
        '</div>' +

        '<div class="grid-2" style="margin-top:14px">' +
          '<section class="card card--flush" style="padding:0">' +
            '<div class="card__head" style="padding:15px 15px 0"><span class="card__title">' + I('film') + 'الفيديوهات</span>' +
            '<button class="btn btn--sm btn--gold" data-nav="#/videos/new">' + I('plus') + 'فيديو جديد</button></div>' +
            '<div style="overflow-x:auto;padding:6px 8px 10px">' +
              '<table class="table"><thead><tr><th>الاسم</th><th>النوع</th><th>المرحلة الحالية</th><th>الأولوية</th><th>تاريخ النشر</th><th></th></tr></thead>' +
              '<tbody>' + L.board().current.slice(0, 6).map(tableRow).join('') + '</tbody></table>' +
            '</div>' +
          '</section>' +

          '<div class="stack">' +
            '<section class="card">' +
              '<div class="card__head"><span class="card__title">' + I('calendar') + 'جدول اليوم</span>' +
              '<span class="tiny muted">' + doneToday + '/' + todayTasks.length + '</span></div>' +
              '<div>' + (todayTasks.length ? todayTasks.map(function (t) { return taskRow(t); }).join('') : '<div class="empty">' + I('calendar') + '<div class="empty__t">مفيش مهام النهاردة</div></div>') + '</div>' +
              '<button class="btn btn--outline btn--sm btn--block" style="margin-top:12px" data-add-task="' + today + '">' + I('plus') + 'إضافة مهمة</button>' +
            '</section>' +

            '<section class="card">' +
              '<div class="card__head"><span class="card__title">' + I('target') + 'الأهداف</span><button class="tiny" style="color:var(--gold);font-weight:700" data-nav="#/goals">الكل</button></div>' +
              '<div class="stack" style="gap:11px">' +
                s.goals.filter(function (g) { return g.period === 'week'; }).slice(0, 3).map(function (g) {
                  var pct = Math.min(100, Math.round(g.current / g.target * 100));
                  return '<div><div class="row row--between tiny" style="margin-bottom:5px"><span style="font-weight:700;color:var(--ink-1)">' + L.esc(g.title) + '</span><span class="muted">' + g.current + ' / ' + g.target + '</span></div>' +
                    '<div class="bar"><i class="bar__fill" style="width:' + pct + '%;background:' + g.color + '"></i></div></div>';
                }).join('') +
              '</div>' +
            '</section>' +

            '<section class="card">' +
              '<div class="card__head"><span class="card__title">' + I('list') + 'ملاحظات سريعة</span></div>' +
              '<div class="check-list">' + (quickNotes || '<div class="tiny muted">مفيش ملاحظات</div>') + '</div>' +
            '</section>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  };

  V.parts = { videoCard: videoCard, stageBadge: stageBadge, chanPill: chanPill, taskRow: taskRow, tableRow: tableRow, typeLabel: typeLabel };
})(window);

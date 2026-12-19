/* ليلى — views-extra.js : الجدول + الأهداف + المكتبة + الإعدادات */
(function (global) {
  'use strict';
  var V = global.V;

  /* ---------- الجدول ---------- */
  V.schedule = function () {
    global.UI = global.UI || {};
    var date = UI.schedDate || L.isoDate();
    var tasks = L.tasksFor(date);
    var done = tasks.filter(function (t) { return t.done; }).length;
    var pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
    var isToday = date === L.isoDate();
    var pending = tasks.filter(function (t) { return !t.done; }).length;

    var rows = tasks.length ? tasks.map(function (t) {
      return '' +
        '<div class="task-row' + (t.done ? ' is-done' : '') + '">' +
          '<span class="task-row__time">' + L.fmtTime(t.time) + '</span>' +
          '<span class="task-row__title">' + L.esc(t.title) + '</span>' +
          '<button class="task-row__del" data-del-task="' + t.id + '" aria-label="حذف المهمة">' + I('trash') + '</button>' +
          '<button class="task-row__lock" data-edit-task="' + t.id + '" aria-label="تعديل المهمة">' + I('edit') + '</button>' +
          '<button class="check-box' + (t.done ? ' is-done' : '') + '" data-toggle-task="' + t.id + '" aria-label="تم" ' +
            'style="' + (t.done ? 'background:var(--gold);border-color:var(--gold)' : '') + '">' + I('check') + '</button>' +
        '</div>';
    }).join('') : '<div class="empty">' + I('calendar') + '<div class="empty__t">مفيش مهام في اليوم ده</div><div class="empty__s">أضف أول مهمة وابدأ يومك</div></div>';

    return '' +
    '<div class="screen">' +
      '<div class="topbar">' +
        '<span style="width:42px"></span>' +
        '<h1 class="topbar__title">الجدول اليومي' + I('calendar') + '</h1>' +
        '<button class="btn btn--icon btn--ghost" data-nav="#/schedule" aria-label="تحديث">' + I('clock') + '</button>' +
      '</div>' +

      '<div class="page-head" style="margin:0"><h1 style="font-size:24px;display:flex;align-items:center;gap:9px">' + I('calendar') + 'الجدول</h1>' +
        '<p class="tiny muted" style="margin-top:4px">خطط يومك ومتابعة اللي خلص واللي لسه</p></div>' +

      '<div class="stack narrow">' +
        '<div class="date-strip">' +
          '<button class="date-strip__nav" data-day="-1" aria-label="اليوم السابق">' + I('chevronLeft') + '</button>' +
          '<div class="grow row" style="gap:8px"><span class="date-strip__txt">' + L.fmtDate(date) + '</span>' +
            '<span class="today-pill' + (isToday ? ' today-pill--gold' : '') + '">' + L.relDay(date) + '</span></div>' +
          '<button class="date-strip__nav" data-day="1" aria-label="اليوم التالي">' + I('chevronRight') + '</button>' +
        '</div>' +

        '<section class="card">' +
          '<div class="donut-wrap">' +
            '<div class="donut" style="--pct:' + pct + '"><div class="donut__inner">' +
              '<div class="donut__val ltr">' + done + ' / ' + tasks.length + '</div>' +
              '<div class="donut__pct">' + pct + '%</div></div></div>' +
            '<div class="grow">' +
              '<div style="font-weight:700;font-size:15px">تقدم اليوم</div>' +
              '<div class="tiny muted" style="margin-top:2px">' + (tasks.length ? 'فاضل ' + (tasks.length - done) + ' مهام' : 'ابدأ بإضافة مهامك') + '</div>' +
              '<div style="font-size:12px;color:var(--gold);font-weight:700;margin-top:7px;line-height:1.7">خطوة صغيرة كل يوم..<br/>تصنع فرقًا كبيرًا</div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="card">' +
          '<div class="card__head"><span class="card__title">' + I('list') + 'مواعيد اليوم</span>' +
            '<span class="tiny muted">' + tasks.length + ' مهمة</span></div>' +
          '<div>' + rows + '</div>' +
          '<button class="btn btn--outline btn--block btn--sm" style="margin-top:12px" data-add-task="' + date + '">' + I('plus') + 'إضافة مهمة</button>' +
          (isToday && pending ? '<button class="btn btn--ghost btn--block btn--sm" style="margin-top:8px" data-move-pending="' + date + '">' + I('chevronLeft') + 'نقل ' + pending + ' مهمة لسه مخلصتش لبكرة</button>' : '') +
        '</section>' +
      '</div>' +
    '</div>';
  };

  /* ---------- الأهداف ---------- */
  function goalCard(g, editable) {
    var pct = Math.min(100, Math.round((g.current / g.target) * 100));
    var scopeName = g.scope === 'all' ? 'القناتين' : L.channel(g.scope).short;
    return '' +
      '<article class="goal-card">' +
        '<div class="goal-card__head">' +
          '<span class="goal-card__ico" style="background:' + g.color + '22;color:' + g.color + '">' + I(g.icon || 'target') + '</span>' +
          '<div class="grow"><div class="goal-card__title">' + L.esc(g.title) + '</div>' +
          '<div class="tiny muted">' + scopeName + ' · ' + (g.period === 'week' ? 'أسبوعي' : 'شهري') + '</div></div>' +
          (editable ? '<button class="kebab" data-edit-goal="' + g.id + '" aria-label="تعديل الهدف">' + I('edit') + '</button>' : '') +
        '</div>' +
        '<div class="goal-card__foot">' +
          '<span class="ltr">' + g.current + ' / ' + g.target + '</span>' +
          '<span class="bar"><i class="bar__fill" style="width:' + pct + '%;background:' + g.color + '"></i></span>' +
          '<span class="goal-card__pct ltr">' + pct + '%</span>' +
        '</div>' +
      '</article>';
  }

  V.goals = function () {
    var s = L.get();
    var week = s.goals.filter(function (g) { return g.period === 'week'; });
    var month = s.goals.filter(function (g) { return g.period === 'month'; });

    return '' +
    '<div class="screen">' +
      '<div class="topbar">' +
        '<span style="width:42px"></span>' +
        '<h1 class="topbar__title">الأهداف' + I('target') + '</h1>' +
        '<button class="btn btn--icon btn--ghost" data-edit-goal="new" aria-label="إضافة هدف">' + I('plus') + '</button>' +
      '</div>' +
      '<div class="page-head">' +
        '<div><h1 style="font-size:24px;display:flex;align-items:center;gap:9px">' + I('target') + 'الأهداف</h1>' +
        '<p class="tiny muted" style="margin-top:4px">تارجت أسبوعي وشهري لكل قناة</p></div>' +
        '<button class="btn btn--gold" data-edit-goal="new">' + I('plus') + 'إضافة هدف جديد</button>' +
      '</div>' +

      '<div class="stack">' +
        '<section class="quote-card">' +
          '<div class="quote-card__txt">الهدف مش بس إنك توصل..<br/>الهدف إنك تبقى أفضل من نفسك كل يوم..</div>' +
          '<div class="quote-card__by">' + I('crown') + L.esc(s.settings.owner || 'مودي') + '</div>' +
        '</section>' +

        '<div class="section-title" style="margin:6px 2px 0"><h2>الأهداف الأسبوعية</h2><span class="tiny muted">' + week.length + ' هدف</span></div>' +
        '<div class="goals-grid">' + (week.length ? week.map(function (g) { return goalCard(g, true); }).join('') : '<div class="empty">' + I('target') + '<div class="empty__t">مفيش أهداف أسبوعية</div></div>') + '</div>' +

        '<div class="section-title"><h2>الأهداف الشهرية</h2><span class="tiny muted">' + month.length + ' هدف</span></div>' +
        '<div class="goals-grid">' + (month.length ? month.map(function (g) { return goalCard(g, true); }).join('') : '<div class="empty">' + I('target') + '<div class="empty__t">مفيش أهداف شهرية</div></div>') + '</div>' +

        '<button class="btn btn--outline btn--block" data-edit-goal="new">' + I('plus') + 'إضافة هدف جديد</button>' +
      '</div>' +
    '</div>';
  };

  /* ---------- المكتبة ---------- */
  V.library = function () {
    global.UI = global.UI || {};
    var cat = UI.libCat || 'all', q = UI.libQ || '';
    /* أرشيف الفيديوهات القديمة: العنوان واللينك بس */
    var arch = L.board().archive.map(function (v) {
      return { id: 'arch-' + v.id, cat: 'archive', title: v.title, body: 'https://youtu.be/' + v.ytId, updatedAt: v.publishDate, yt: v.ytId };
    });
    var items = L.get().library.concat(arch).filter(function (it) {
      if (cat !== 'all' && it.cat !== cat) return false;
      if (q && (it.title + ' ' + it.body).toLowerCase().indexOf(q.toLowerCase()) === -1) return false;
      return true;
    }).sort(function (a, b) { return String(b.updatedAt).localeCompare(String(a.updatedAt)); });

    var chips = [{ id: 'all', name: 'الكل' }].concat(L.LIB_CATS).map(function (c) {
      return '<button class="chip' + (cat === c.id ? ' is-active' : '') + '" data-libcat="' + c.id + '">' + c.name + '</button>';
    }).join('');

    var cards = items.length ? items.map(function (it) {
      var c = L.libCat(it.cat);
      if (it.cat === 'archive') {
        return '' +
          '<article class="lib-card">' +
            '<div class="lib-card__head">' +
              '<span class="lib-card__cat" style="background:' + c.color + '22;color:' + c.color + '">' + c.name + '</span>' +
              '<h3 class="lib-card__title">' + L.esc(it.title) + '</h3>' +
            '</div>' +
            '<a class="link-pill" href="' + L.esc(it.body) + '" target="_blank" rel="noopener">' + I('link') + '<span class="truncate">' + L.esc(it.body) + '</span></a>' +
            '<div class="lib-card__foot"><span>' + L.fmtShort(it.updatedAt) + '</span><span></span></div>' +
          '</article>';
      }
      return '' +
        '<article class="lib-card">' +
          '<div class="lib-card__head">' +
            '<span class="lib-card__cat" style="background:' + c.color + '22;color:' + c.color + '">' + c.name + '</span>' +
            '<h3 class="lib-card__title">' + L.esc(it.title) + '</h3>' +
            '<button class="kebab" data-edit-lib="' + it.id + '" aria-label="تعديل">' + I('edit') + '</button>' +
          '</div>' +
          '<p class="lib-card__body">' + L.esc(it.body) + '</p>' +
          '<div class="lib-card__foot"><span>' + L.fmtShort(it.updatedAt) + '</span>' +
            '<button class="task-row__del" style="opacity:.8" data-del-lib="' + it.id + '" aria-label="حذف">' + I('trash') + '</button></div>' +
        '</article>';
    }).join('') : '<div class="empty">' + I('book') + '<div class="empty__t">مفيش عناصر هنا</div><div class="empty__s">أضف أول عنصر في التصنيف ده</div></div>';

    return '' +
    '<div class="screen">' +
      '<div class="topbar">' +
        '<button class="btn btn--icon btn--gold" data-edit-lib="new" aria-label="إضافة عنصر">' + I('plus') + '</button>' +
        '<h1 class="topbar__title">المكتبة' + I('book') + '</h1>' +
        '<span style="width:42px"></span>' +
      '</div>' +
      '<div class="page-head">' +
        '<div><h1 style="font-size:24px;display:flex;align-items:center;gap:9px">' + I('book') + 'المكتبة</h1>' +
        '<p class="tiny muted" style="margin-top:4px">' + L.get().library.length + ' عنصر · ' + arch.length + ' فيديو في الأرشيف</p></div>' +
        '<button class="btn btn--gold" data-edit-lib="new">' + I('plus') + 'إضافة عنصر</button>' +
      '</div>' +

      '<div class="stack" style="margin-top:10px">' +
        '<div class="chip-row">' + chips + '</div>' +
        '<div class="row" style="background:var(--input-bg);border:1px solid var(--line);border-radius:12px;padding:0 12px;height:44px">' +
          '<span style="color:var(--muted-2);display:flex">' + I('search') + '</span>' +
          '<input class="grow" id="lib-search" placeholder="ابحث في المكتبة..." value="' + L.esc(q) + '" style="background:none;border:0;outline:none;font-size:13.5px;height:100%" />' +
        '</div>' +
        '<div class="lib-grid">' + cards + '</div>' +
      '</div>' +
    '</div>';
  };

  /* ---------- الإعدادات ---------- */
  V.settings = function () {
    var s = L.get();
    return '' +
    '<div class="screen">' +
      '<div class="topbar">' +
        '<button class="btn btn--icon btn--ghost" data-back="1" aria-label="رجوع">' + I('chevronRight') + '</button>' +
        '<h1 class="topbar__title">الإعدادات</h1><span style="width:42px"></span>' +
      '</div>' +
      '<div class="stack" style="margin-top:8px">' +
        '<section class="card">' +
          '<div class="card__head"><span class="card__title">' + I('settings') + 'بيانات التطبيق</span></div>' +
          '<div class="form-grid">' +
            '<div class="field"><label class="field__label" for="s-app">اسم التطبيق</label>' +
              '<input class="input" id="s-app" data-setting="appName" value="' + L.esc(s.settings.appName || 'ليلى') + '" /></div>' +
            '<div class="field"><label class="field__label" for="s-owner">اسم صاحب القنوات</label>' +
              '<input class="input" id="s-owner" data-setting="owner" value="' + L.esc(s.settings.owner || 'مودي') + '" /></div>' +
            '<div class="field"><label class="field__label" for="s-tag">السطر تحت الاسم</label>' +
              '<input class="input" id="s-tag" data-setting="tagline" value="' + L.esc(s.settings.tagline || '') + '" /></div>' +
          '</div>' +
        '</section>' +
        '<section class="card">' +
          '<div class="card__head"><span class="card__title">' + I('chart') + 'أرقام القنوات</span>' +
            '<span class="tiny muted">' + (function () {
              var up = s.channels.map(function (x) { return x.updatedAt; }).filter(Boolean).sort().pop();
              return up ? 'آخر تحديث ' + L.fmtDayMonth(up) : 'مش متسجل';
            })() + '</span></div>' +
          '<p class="tiny muted" style="margin-bottom:10px;line-height:1.7">اكتب المشتركين والمشاهدات بإيدك من يوتيوب. سيب الخانة فاضية لو الرقم مش معروف وهيظهر «—» في التطبيق.</p>' +
          '<div class="stack" style="gap:12px">' +
            s.channels.map(function (c) {
              var ch = L.channel(c.id);
              return '<div style="border:1px solid var(--line-soft);border-radius:12px;padding:10px">' +
                '<div class="row" style="gap:7px;margin-bottom:8px"><span class="dot" style="background:' + ch.color + '"></span>' +
                  '<span style="font-size:12.5px;font-weight:700">' + ch.name + '</span></div>' +
                '<div class="row" style="gap:8px">' +
                  '<div class="field grow"><label class="field__label" style="font-size:11px">مشتركين</label>' +
                    '<input class="input" inputmode="numeric" style="padding:9px 11px;font-size:13px" data-chan="' + c.id + ':subs" value="' + (c.subs === null || c.subs === undefined ? '' : c.subs) + '" placeholder="—" /></div>' +
                  '<div class="field grow"><label class="field__label" style="font-size:11px">مشاهدات</label>' +
                    '<input class="input" inputmode="numeric" style="padding:9px 11px;font-size:13px" data-chan="' + c.id + ':views" value="' + (c.views === null || c.views === undefined ? '' : c.views) + '" placeholder="—" /></div>' +
                '</div></div>';
            }).join('') +
          '</div>' +
        '</section>' +
        '<section class="card">' +
          '<div class="card__head"><span class="card__title">' + I('lock') + 'قفل اللوحة</span></div>' +
          '<p class="tiny muted" style="margin-bottom:10px;line-height:1.7">اللوحة بتفضل مفتوحة لحد ما تقفل التاب. تقدر تقفلها بإيدك في أي وقت.</p>' +
          '<button class="btn btn--ghost btn--block" data-lock="1">' + I('lock') + 'اقفل اللوحة دلوقتي</button>' +
          '<div class="field" style="margin-top:12px"><label class="field__label" for="s-lockafter">القفل التلقائي بعد</label>' +
            '<select class="select" id="s-lockafter" data-setting="lockAfter">' +
              [['0', 'أبدًا (لحد ما تقفل التاب)'], ['30', '٣٠ دقيقة'], ['60', 'ساعة'], ['180', '٣ ساعات']].map(function (o) {
                return '<option value="' + o[0] + '"' + (String(s.settings.lockAfter || 0) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
              }).join('') +
            '</select></div>' +
        '</section>' +
        '<section class="card">' +
          '<div class="card__head"><span class="card__title">' + I('download') + 'النسخ الاحتياطي</span></div>' +
          '<div class="stack" style="gap:9px">' +
            '<button class="btn btn--ghost btn--block" data-export="1">' + I('download') + 'تصدير البيانات (JSON)</button>' +
            '<button class="btn btn--ghost btn--block" data-import="1">' + I('upload') + 'استيراد ملف JSON</button>' +
          '</div>' +
        '</section>' +
        '<section class="card">' +
          '<div class="card__head"><span class="card__title">' + I('layers') + 'البيانات</span></div>' +
          '<div class="stack" style="gap:9px">' +
            '<button class="btn btn--ghost btn--block" data-reset-seed="1">رجّع البيانات الأولية</button>' +
            '<button class="btn btn--danger btn--block" data-clear-all="1">' + I('trash') + 'امسح كل البيانات</button>' +
          '</div>' +
          '<p class="tiny muted" style="margin-top:10px;line-height:1.7">كل حاجة متخزنة على جهازك في المتصفح (localStorage). مفيش أي سيرفر ولا حساب.</p>' +
        '</section>' +
        '<section class="card">' +
          '<div class="card__head"><span class="card__title">' + I('bell') + 'عن التطبيق</span></div>' +
          '<p class="tiny" style="color:var(--ink-3);line-height:1.8">' + L.esc(s.settings.appName || 'ليلى') + ' — لوحة إدارة شغل القنوات. الإصدار 1.0.0 · يعمل أوفلاين بعد أول فتح.</p>' +
        '</section>' +
      '</div>' +
    '</div>';
  };
})(window);

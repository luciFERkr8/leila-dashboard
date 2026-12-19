/* ليلى — app.js : الراوتر، الشل، الأحداث، النوافذ */
(function (global) {
  'use strict';
  var V = global.V;
  global.UI = global.UI || {};

  var NAV = [
    { href: '#/', label: 'الرئيسية', icon: 'home', match: function (h) { return h === '#/' || h === '' || h === '#'; } },
    { href: '#/videos', label: 'الفيديوهات', icon: 'film', match: function (h) { return h.indexOf('#/video') === 0; } },
    { href: '#/schedule', label: 'الجدول', icon: 'calendar', match: function (h) { return h.indexOf('#/schedule') === 0; } },
    { href: '#/goals', label: 'الأهداف', icon: 'target', match: function (h) { return h.indexOf('#/goals') === 0; } },
    { href: '#/library', label: 'المكتبة', icon: 'book', match: function (h) { return h.indexOf('#/library') === 0; } }
  ];

  var el = {
    app: document.getElementById('app'),
    sidebar: document.getElementById('sidebar'),
    tabbar: document.getElementById('tabbar'),
    modal: document.getElementById('modal-root'),
    toast: document.getElementById('toast'),
    file: document.getElementById('import-file')
  };

  /* أي صورة في التطبيق تفشل تحميلها بتتحول لبديل نضيف بنفس المقاس بدل أيقونة مكسورة */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG') L.imgFallback(t);
  }, true);

  /* ---------- shell ---------- */
  function renderShell(hash) {
    el.tabbar.innerHTML = NAV.map(function (n) {
      var active = n.match(hash);
      return '<a class="tabbar__item' + (active ? ' is-active' : '') + '" href="' + n.href + '"' + (active ? ' aria-current="page"' : '') + '>' +
        I(n.icon) + '<span>' + n.label + '</span></a>';
    }).join('');

    var s = L.get();
    el.sidebar.innerHTML = '' +
      '<div class="side-brand"><div class="side-brand__logo">ليلى</div>' +
        '<div class="side-brand__txt"><span class="side-brand__name">ليلى</span><span class="side-brand__sub">لوحة إدارة الشغل</span></div></div>' +
      NAV.map(function (n) {
        var active = n.match(hash);
        return '<a class="side-link' + (active ? ' is-active' : '') + '" href="' + n.href + '">' + I(n.icon) + n.label + '</a>';
      }).join('') +
      '<div class="side-sep"></div>' +
      '<a class="side-link" href="#/library">' + I('search') + 'المصادر</a>' +
      '<a class="side-link" href="#/settings">' + I('settings') + 'الإعدادات</a>' +
      '<div class="side-foot"><b>' + L.esc(s.settings.owner || 'مودي') + '</b>مدير القنوات<br/>' + L.CHANNELS.map(function (c) { return c.short; }).join(' · ') + '</div>';
  }

  /* ---------- router ---------- */
  function route() {
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    var view = parts[0] || 'home';
    var html = '';

    if (view === 'videos' && parts[1] === 'new') html = V.videoForm(null);
    else if (view === 'videos') html = V.videos();
    else if (view === 'video' && parts[2] === 'edit') html = V.videoForm(parts[1]);
    else if (view === 'video') html = V.videoDetail(parts[1]);
    else if (view === 'schedule') html = V.schedule();
    else if (view === 'goals') html = V.goals();
    else if (view === 'library') html = V.library();
    else if (view === 'settings') html = V.settings();
    else html = V.home();

    el.app.innerHTML = html;
    renderShell(hash);
    window.scrollTo(0, 0);
    if (view === 'home' || !parts.length) renderShell('#/');
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.hidden = true; }, 2400);
  }

  /* ---------- modal ---------- */
  function closeModal() {
    el.modal.hidden = true;
    el.modal.innerHTML = '';
  }
  function openModal(opts) {
    var title = opts.title || '';
    el.modal.innerHTML = '' +
      '<div class="modal" role="dialog" aria-modal="true" aria-label="' + L.esc(title) + '">' +
        '<div class="modal__head"><h2 class="modal__title">' + L.esc(title) + '</h2>' +
          '<button class="modal__close" data-modal-close="1" aria-label="إغلاق">' + I('x') + '</button></div>' +
        '<form id="modal-form" class="modal__body" novalidate>' + (opts.body || '') + '</form>' +
        '<div class="modal__foot">' +
          '<button class="btn btn--gold" id="modal-ok" type="button">' + L.esc(opts.okLabel || 'حفظ') + '</button>' +
          '<button class="btn btn--ghost" data-modal-close="1" type="button">إلغاء</button>' +
        '</div>' +
      '</div>';
    el.modal.hidden = false;
    var first = el.modal.querySelector('input,select,textarea');
    if (first) setTimeout(function () { first.focus(); }, 30);
    document.getElementById('modal-ok').onclick = function () { if (opts.onOk) opts.onOk(); };
    el.modal.querySelectorAll('[data-modal-close]').forEach(function (b) { b.onclick = closeModal; });
    el.modal.onclick = function (e) { if (e.target === el.modal) closeModal(); };
  }
  function confirmDialog(text, onYes, yesLabel) {
    openModal({
      title: 'تأكيد', okLabel: yesLabel || 'احذف',
      body: '<p style="font-size:13.5px;color:var(--ink-1);line-height:1.8">' + L.esc(text) + '</p>',
      onOk: function () { closeModal(); onYes(); }
    });
  }

  /* ---------- actions ---------- */
  function saveVideo(form) {
    var fd = new FormData(form);
    var data = {
      title: (fd.get('title') || '').toString().trim(),
      channel: (fd.get('channel') || 'hkawy').toString(),
      type: (fd.get('type') || 'short').toString(),
      stage: L.clamp(Number(fd.get('stage')) || 0, 0, 8),
      priority: (fd.get('priority') || 'mid').toString(),
      duration: (fd.get('duration') || '').toString().trim(),
      publishDate: (fd.get('publishDate') || '').toString() || null,
      desc: (fd.get('desc') || '').toString().trim(),
      notes: (fd.get('notes') || '').toString().trim(),
      links: (fd.get('links') || '').toString().split(/\s+/).filter(Boolean)
    };
    if (!data.title) { toast('اكتب اسم الفيديو الأول'); return; }
    var s = L.get();
    var id = form.getAttribute('data-id');
    if (id) {
      var v = L.video(id);
      Object.keys(data).forEach(function (k) { v[k] = data[k]; });
      L.save();
      toast('تم حفظ التعديلات');
      location.hash = '#/video/' + id;
    } else {
      var nv = Object.assign({
        id: L.uid('v'), cover: data.channel === 'mostakawy' ? 'assets/img/ph-mostakawy.jpg' : 'assets/img/ph-hkawy.jpg',
        createdAt: L.isoDate(), pub: { thumb: false, ai: false, uploaded: false, scheduled: false }
      }, data);
      s.videos.unshift(nv);
      L.save();
      toast('اتضاف الفيديو');
      location.hash = '#/video/' + nv.id;
    }
    render();
  }

  function toggleTask(id) {
    var t = L.get().tasks.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    t.done = !t.done;
    L.save(); render();
    if (t.done) toast('تمام، مهمة خلصت ✓');
  }

  function taskModal(task, date) {
    var t = task || { title: '', time: '10:00', date: date || L.isoDate() };
    openModal({
      title: task ? 'تعديل المهمة' : 'إضافة مهمة',
      body: '' +
        '<div class="field"><label class="field__label" for="t-title">المهمة</label>' +
          '<input class="input" id="t-title" value="' + L.esc(t.title) + '" placeholder="مثال: كتابة السكريبت" /></div>' +
        '<div class="row" style="gap:10px">' +
          '<div class="field grow"><label class="field__label" for="t-time">الوقت</label>' +
            '<input class="input" id="t-time" type="time" value="' + L.esc(t.time) + '" /></div>' +
          '<div class="field grow"><label class="field__label" for="t-date">التاريخ</label>' +
            '<input class="input" id="t-date" type="date" value="' + L.esc(t.date) + '" /></div>' +
        '</div>',
      onOk: function () {
        var title = document.getElementById('t-title').value.trim();
        if (!title) { toast('اكتب المهمة'); return; }
        var payload = {
          title: title,
          time: document.getElementById('t-time').value || '10:00',
          date: document.getElementById('t-date').value || L.isoDate()
        };
        if (task) { Object.assign(task, payload); }
        else { L.get().tasks.push(Object.assign({ id: L.uid('t'), done: false }, payload)); }
        L.save(); closeModal(); render(); toast('اتحفظت المهمة');
      }
    });
  }

  function goalModal(goal) {
    var g = goal || { title: '', period: 'week', scope: 'all', target: 5, current: 0, color: '#F0B429', icon: 'target' };
    var scopeOpts = [{ id: 'all', name: 'القناتين' }].concat(L.CHANNELS.map(function (c) { return { id: c.id, name: c.name }; }));
    openModal({
      title: goal ? 'تعديل الهدف' : 'إضافة هدف جديد',
      body: '' +
        '<div class="field"><label class="field__label" for="g-title">اسم الهدف</label>' +
          '<input class="input" id="g-title" value="' + L.esc(g.title) + '" placeholder="مثال: إنتاج ٣ فيديوهات" /></div>' +
        '<div class="row" style="gap:10px">' +
          '<div class="field grow"><label class="field__label" for="g-target">التارجت</label>' +
            '<input class="input" id="g-target" type="number" min="1" value="' + g.target + '" /></div>' +
          '<div class="field grow"><label class="field__label" for="g-current">اللي اتعمل</label>' +
            '<input class="input" id="g-current" type="number" min="0" value="' + g.current + '" /></div>' +
        '</div>' +
        '<div class="row" style="gap:10px">' +
          '<div class="field grow"><label class="field__label" for="g-period">المدة</label>' +
            '<select class="select" id="g-period"><option value="week"' + (g.period === 'week' ? ' selected' : '') + '>أسبوعي</option>' +
            '<option value="month"' + (g.period === 'month' ? ' selected' : '') + '>شهري</option></select></div>' +
          '<div class="field grow"><label class="field__label" for="g-scope">النطاق</label>' +
            '<select class="select" id="g-scope">' + scopeOpts.map(function (o) {
              return '<option value="' + o.id + '"' + (g.scope === o.id ? ' selected' : '') + '>' + o.name + '</option>';
            }).join('') + '</select></div>' +
        '</div>' +
        (goal ? '<button class="btn btn--danger btn--block" type="button" id="g-del">' + I('trash') + 'حذف الهدف</button>' : ''),
      onOk: function () {
        var title = document.getElementById('g-title').value.trim();
        if (!title) { toast('اكتب اسم الهدف'); return; }
        var payload = {
          title: title,
          target: Math.max(1, Number(document.getElementById('g-target').value) || 1),
          current: Math.max(0, Number(document.getElementById('g-current').value) || 0),
          period: document.getElementById('g-period').value,
          scope: document.getElementById('g-scope').value
        };
        if (goal) Object.assign(goal, payload);
        else L.get().goals.push(Object.assign({ id: L.uid('g'), color: '#F0B429', icon: 'target' }, payload));
        L.save(); closeModal(); render(); toast('اتحفظ الهدف');
      }
    });
    var del = document.getElementById('g-del');
    if (del) del.onclick = function () {
      closeModal();
      confirmDialog('تحذف الهدف «' + g.title + '»؟ مفيش رجوع بعد الحذف.', function () {
        var s = L.get(); s.goals = s.goals.filter(function (x) { return x.id !== g.id; }); L.save(); render(); toast('اتحذف الهدف');
      });
    };
  }

  function libModal(item) {
    var it = item || { cat: 'ideas', title: '', body: '' };
    openModal({
      title: item ? 'تعديل عنصر' : 'إضافة عنصر للمكتبة',
      body: '' +
        '<div class="field"><label class="field__label" for="l-cat">التصنيف</label>' +
          '<select class="select" id="l-cat">' + L.LIB_CATS.map(function (c) {
            return '<option value="' + c.id + '"' + (it.cat === c.id ? ' selected' : '') + '>' + c.name + '</option>';
          }).join('') + '</select></div>' +
        '<div class="field"><label class="field__label" for="l-title">العنوان</label>' +
          '<input class="input" id="l-title" value="' + L.esc(it.title) + '" placeholder="اسم العنصر" /></div>' +
        '<div class="field"><label class="field__label" for="l-body">المحتوى</label>' +
          '<textarea class="textarea" id="l-body" placeholder="اكتب أو الصق المحتوى هنا...">' + L.esc(it.body) + '</textarea></div>' +
        (item ? '<button class="btn btn--danger btn--block" type="button" id="l-del">' + I('trash') + 'حذف العنصر</button>' : ''),
      onOk: function () {
        var title = document.getElementById('l-title').value.trim();
        if (!title) { toast('اكتب عنوان العنصر'); return; }
        var payload = {
          cat: document.getElementById('l-cat').value,
          title: title,
          body: document.getElementById('l-body').value,
          updatedAt: L.isoDate()
        };
        if (item) Object.assign(item, payload);
        else L.get().library.unshift(Object.assign({ id: L.uid('l') }, payload));
        L.save(); closeModal(); render(); toast('اتحفظ في المكتبة');
      }
    });
    var del = document.getElementById('l-del');
    if (del) del.onclick = function () {
      closeModal();
      confirmDialog('تحذف «' + it.title + '» من المكتبة؟', function () {
        var s = L.get(); s.library = s.library.filter(function (x) { return x.id !== it.id; }); L.save(); render(); toast('اتحذف');
      });
    };
  }

  function scheduleModal(v) {
    openModal({
      title: 'جدولة النشر',
      okLabel: 'جدول',
      body: '' +
        '<p class="tiny" style="color:var(--ink-3);line-height:1.8">«' + L.esc(v.title) + '» — هنحدد الموعد بس. الرفع نفسه بيتم من استوديو يوتيوب.</p>' +
        '<div class="row" style="gap:10px">' +
          '<div class="field grow"><label class="field__label" for="sc-date">التاريخ</label>' +
            '<input class="input" id="sc-date" type="date" value="' + L.esc(v.publishDate || L.isoDate()) + '" /></div>' +
          '<div class="field grow"><label class="field__label" for="sc-time">الوقت</label>' +
            '<input class="input" id="sc-time" type="time" value="' + L.esc(v.publishTime || '21:00') + '" /></div>' +
        '</div>',
      onOk: function () {
        v.publishDate = document.getElementById('sc-date').value || L.isoDate();
        v.publishTime = document.getElementById('sc-time').value || '21:00';
        L.pubSet(v, 'scheduled', true);
        L.save(); closeModal(); render(); toast('اتجدول النشر ' + L.fmtShort(v.publishDate) + ' — ' + L.fmtTime(v.publishTime));
      }
    });
  }

  function videoMenu(v) {
    openModal({
      title: v.title, okLabel: 'تعديل',
      body: '<div class="stack" style="gap:8px">' +
        '<button class="btn btn--danger btn--block" type="button" id="m-del">' + I('trash') + 'حذف الفيديو</button>' +
        '</div>',
      onOk: function () { closeModal(); location.hash = '#/video/' + v.id + '/edit'; }
    });
    document.getElementById('m-del').onclick = function () {
      closeModal();
      confirmDialog('تحذف «' + v.title + '»؟ الحذف نهائي.', function () {
        var s = L.get(); s.videos = s.videos.filter(function (x) { return x.id !== v.id; });
        L.save(); location.hash = '#/videos'; render(); toast('اتحذف الفيديو');
      });
    };
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-nav],[data-back],[data-open],[data-menu],[data-edit],[data-delete],[data-toggle-task],[data-del-task],[data-edit-task],[data-add-task],[data-move-pending],[data-pub],[data-set-stage],[data-schedule],[data-fch],[data-fst],[data-libcat],[data-edit-goal],[data-edit-lib],[data-del-lib],[data-note],[data-export],[data-import],[data-reset-seed],[data-clear-all],[data-day],[data-form-ch],[data-form-type],[data-form-priority],[data-lock]');
    if (!t) return;
    var d = t.dataset;

    if (d.lock) { if (global.AUTH) global.AUTH.lock(); return; }
    if (d.nav) { location.hash = d.nav; return; }
    if (d.back) { if (history.length > 1) history.back(); else location.hash = '#/videos'; return; }
    if (d.open) { location.hash = '#/video/' + d.open; return; }
    if (d.menu) { var mv = L.video(d.menu); if (mv) videoMenu(mv); return; }
    if (d.edit) { location.hash = '#/video/' + d.edit + '/edit'; return; }
    if (d.delete) {
      var dv = L.video(d.delete);
      confirmDialog('تحذف «' + dv.title + '»؟ الحذف نهائي.', function () {
        var s = L.get(); s.videos = s.videos.filter(function (x) { return x.id !== dv.id; });
        L.save(); location.hash = '#/videos'; render(); toast('اتحذف الفيديو');
      });
      return;
    }
    if (d.toggleTask) { toggleTask(d.toggleTask); return; }
    if (d.delTask) {
      var tk = L.get().tasks.filter(function (x) { return x.id === d.delTask; })[0];
      confirmDialog('تحذف مهمة «' + tk.title + '»؟', function () {
        var s = L.get(); s.tasks = s.tasks.filter(function (x) { return x.id !== tk.id; });
        L.save(); render(); toast('اتحذفت المهمة');
      });
      return;
    }
    if (d.editTask) {
      var et = L.get().tasks.filter(function (x) { return x.id === d.editTask; })[0];
      taskModal(et); return;
    }
    if (d.addTask) { taskModal(null, d.addTask); return; }
    if (d.movePending) {
      var from = d.movePending, to = L.addDays(from, 1);
      var s = L.get(), n = 0;
      s.tasks.forEach(function (x) { if (x.date === from && !x.done) { x.date = to; n++; } });
      L.save(); render(); toast('اتنقلت ' + n + ' مهمة لبكرة');
      return;
    }
    if (d.pub) {
      var pp = d.pub.split(':'), pv = L.video(pp[0]);
      if (!pv) return;
      var wasOn = !!(pv.pub && pv.pub[pp[1]]);
      var step = L.PUB_STEPS.filter(function (x) { return x.key === pp[1]; })[0] || { label: '' };
      var res = L.pubSet(pv, pp[1], !wasOn);
      if (!res.ok) { toast('مقفول: ' + (res.locked || 'مش متاح')); return; }
      L.save(); render();
      if (!wasOn) toast(step.label + ' اتعلّم' + (res.auto ? ' — و' + res.auto + ' خطوة قبله اتعلّمت لوحدها' : ''));
      else toast(step.label + ' اتشال' + (res.cleared ? ' — و' + res.cleared + ' خطوة بعده اتشالت' : ''));
      return;
    }
    if (d.setStage) {
      var sp = d.setStage.split(':'), sv = L.video(sp[0]);
      sv.stage = Number(sp[1]); L.save(); render(); toast('المرحلة: ' + L.stage(sv.stage).name);
      return;
    }
    if (d.schedule) {
      var scv = L.video(d.schedule);
      if (!scv.pub.uploaded) { toast('مقفول: لازم «رفع» يتعلّم الأول'); return; }
      scheduleModal(scv); return;
    }
    if (d.fch) { UI.vf.ch = d.fch; render(); return; }
    if (d.fst) { UI.vf.status = d.fst; render(); return; }
    if (d.libcat) { UI.libCat = d.libcat; render(); return; }
    if (d.editGoal) {
      var gid = d.editGoal;
      goalModal(gid === 'new' ? null : L.get().goals.filter(function (x) { return x.id === gid; })[0]);
      return;
    }
    if (d.editLib) {
      var lid = d.editLib;
      libModal(lid === 'new' ? null : L.get().library.filter(function (x) { return x.id === lid; })[0]);
      return;
    }
    if (d.delLib) {
      var li = L.get().library.filter(function (x) { return x.id === d.delLib; })[0];
      confirmDialog('تحذف «' + li.title + '» من المكتبة؟', function () {
        var s = L.get(); s.library = s.library.filter(function (x) { return x.id !== li.id; });
        L.save(); render(); toast('اتحذف');
      });
      return;
    }
    if (d.note) {
      var nt = L.get().notes.filter(function (x) { return x.id === d.note; })[0];
      nt.done = !nt.done; L.save(); render(); return;
    }
    if (d.export) {
      var blob = new Blob([L.exportData()], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'leila-backup-' + L.isoDate() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
      toast('اتنزل ملف النسخة الاحتياطية');
      return;
    }
    if (d.import) { el.file.click(); return; }
    if (d.resetSeed) {
      confirmDialog('هيتم استبدال كل البيانات الحالية بالبيانات الأولية. تكمل؟', function () {
        L.resetSeed(); render(); toast('رجعت البيانات الأولية');
      }, 'رجّع');
      return;
    }
    if (d.clearAll) {
      confirmDialog('هيتم مسح كل الفيديوهات والمهام والأهداف والمكتبة. مفيش رجوع.', function () {
        L.clearAll(); render(); toast('اتمسحت كل البيانات');
      }, 'امسح الكل');
      return;
    }
    if (d.day) {
      UI.schedDate = L.addDays(UI.schedDate || L.isoDate(), Number(d.day));
      render(); return;
    }
    if (d.formCh) {
      var f = document.getElementById('video-form');
      f.querySelector('input[name=channel]').value = d.formCh;
      f.querySelectorAll('[data-form-ch]').forEach(function (b) {
        var on = b.dataset.formCh === d.formCh;
        b.classList.toggle('is-active', on);
        var c = L.channel(b.dataset.formCh);
        b.style.background = on ? c.color : '';
        b.style.color = on ? 'var(--on-accent)' : '';
      });
      return;
    }
    if (d.formType) {
      var f2 = document.getElementById('video-form');
      f2.querySelector('input[name=type]').value = d.formType;
      f2.querySelectorAll('[data-form-type]').forEach(function (b) { b.classList.toggle('is-active', b.dataset.formType === d.formType); });
      return;
    }
    if (d.formPriority) {
      var f3 = document.getElementById('video-form');
      f3.querySelector('input[name=priority]').value = d.formPriority;
      f3.querySelectorAll('[data-form-priority]').forEach(function (b) { b.classList.toggle('is-active', b.dataset.formPriority === d.formPriority); });
      return;
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target.id === 'video-form') { e.preventDefault(); saveVideo(e.target); }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.stageSelect) {
      var v = L.video(t.dataset.stageSelect);
      v.stage = Number(t.value); L.save(); render(); toast('المرحلة: ' + L.stage(v.stage).name);
    }
    if (t.dataset && t.dataset.chan) {
      var parts = t.dataset.chan.split(':'), chRow = L.get().channels.filter(function (c) { return c.id === parts[0]; })[0];
      if (chRow) {
        var raw = t.value.trim();
        chRow[parts[1]] = raw === '' ? null : Number(raw);
        chRow.updatedAt = L.isoDate();
        L.save(); toast('اتحفظ الرقم');
        if (location.hash.indexOf('#/settings') === 0) render();
      }
    }
    if (t.dataset && t.dataset.setting) {
      L.get().settings[t.dataset.setting] = t.value; L.save(); toast('اتحفظ');
    }
    if (t.id === 'import-file' && t.files && t.files[0]) {
      var reader = new FileReader();
      reader.onload = function () {
        try { L.importData(String(reader.result)); render(); toast('اتستوردت البيانات'); }
        catch (err) { toast('الملف مش صالح: ' + err.message); }
      };
      reader.readAsText(t.files[0]);
      t.value = '';
    }
  });

  var searchTimer = null;
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id !== 'video-search' && t.id !== 'lib-search') return;
    clearTimeout(searchTimer);
    var val = t.value;
    searchTimer = setTimeout(function () {
      if (t.id === 'video-search') UI.vf.q = val; else UI.libQ = val;
      render(t.id, val);
    }, 180);
  });

  function render(focusId, caret) {
    var active = document.activeElement;
    route();
    if (focusId) {
      var n = document.getElementById(focusId);
      if (n) { n.focus(); if (caret != null) n.setSelectionRange(caret, caret); }
    } else if (active && active.id && document.getElementById(active.id)) {
      document.getElementById(active.id).focus();
    }
  }

  window.addEventListener('hashchange', function () { route(); });

  /* ---------- boot ---------- */
  L.load();
  UI.schedDate = UI.schedDate || L.isoDate();
  if (global.AUTH) {
    AUTH.init({
      onUnlock: function () { UI.schedDate = UI.schedDate || L.isoDate(); route(); },
      idleMinutes: function () { return parseInt(L.get().settings.lockAfter, 10) || 0; }
    });
  }
  if (!global.AUTH || AUTH.isUnlocked()) route();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* أوفلاين اختياري */ });
    });
  }
  global.__leilaReady = true;
})(window);

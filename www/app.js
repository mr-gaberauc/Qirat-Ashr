// تطبيق التسميع – النسخة الأولى (ويب)
(function () {
  'use strict';
  const E = window.TasmeeEngine;
  const $ = (id) => document.getElementById(id);
  const app = $('app');
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const ar = (n) => String(n).replace(/\d/g, (d) => AR[d]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const today = () => new Date().toISOString().slice(0, 10);
  const AVATARS = ['🌙', '⭐', '🌿', '🕌', '📖', '🌸', '🦁', '🐦'];

  /* ---------------- التخزين ---------------- */
  const KEY = 'tasmee.v1';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { toast('تعذّر الحفظ على هذا الجهاز'); } },
  };
  let DB = store.get() || { kids: [], assignments: [], sessions: [], notes: [], pin: '', settings: { record: true, showHeard: true, engine: 'auto' } };
  const save = () => store.set(DB);

  // تسجيلات الصوت في IndexedDB
  const audioDB = (() => {
    let p = null;
    const open = () => p || (p = new Promise((res, rej) => {
      try {
        const r = indexedDB.open('tasmee-audio', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('clips');
        r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    }));
    const tx = (mode, fn) => open().then((db) => new Promise((res, rej) => {
      const t = db.transaction('clips', mode); const st = t.objectStore('clips');
      const r = fn(st); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error);
    }));
    return {
      put: (k, blob) => tx('readwrite', (s) => s.put(blob, k)).catch(() => null),
      get: (k) => tx('readonly', (s) => s.get(k)).catch(() => null),
      del: (k) => tx('readwrite', (s) => s.delete(k)).catch(() => null),
    };
  })();

  /* ---------------- بيانات المصحف ---------------- */
  let Q = null, NAMES = [];
  async function loadQuran() {
    const [q, n] = await Promise.all([fetch('data/hafs.json').then((r) => r.json()), fetch('data/surahs.json').then((r) => r.json())]);
    Q = q; NAMES = n;
  }
  const surahName = (s) => NAMES[s - 1] || ('سورة ' + s);
  const juzOf = (s, a) => Q[s - 1][a - 1][3];

  // range: {kind:'surah'|'juz'|'pages', from, to}
  function ayatOf(range) {
    const out = [];
    Q.forEach((ayat, si) => ayat.forEach(([a, t, pg, jz]) => {
      const s = si + 1;
      let ok = false;
      if (range.kind === 'surah') ok = s >= range.from && s <= (range.to || range.from);
      else if (range.kind === 'juz') ok = jz >= range.from && jz <= (range.to || range.from);
      else ok = pg >= range.from && pg <= (range.to || range.from);
      if (ok) out.push({ s, a, t, pg, jz });
    }));
    return out;
  }
  function buildPages(range) {
    const pages = [];
    let cur = null;
    for (const ay of ayatOf(range)) {
      if (!cur || cur.page !== ay.pg) { cur = { page: ay.pg, juz: ay.jz, items: [], words: [], ayahEnd: [], surahs: new Set() }; pages.push(cur); }
      cur.surahs.add(ay.s);
      if (ay.a === 1) {
        cur.items.push({ type: 'surah', s: ay.s });
        if (ay.s !== 1 && ay.s !== 9) cur.items.push({ type: 'basmala' });
      }
      const body = ay.t.replace(/\xa0[٠-٩]+$/, '');
      let pre = '';
      for (const w of body.split(/[\s\xa0]+/)) {
        if (!w) continue;
        if (!E.keyOf(w)) { pre += w + ' '; continue; } // علامات مثل ۞ تُلصق بالكلمة التالية
        cur.items.push({ type: 'word', i: cur.words.length, text: pre + w });
        cur.words.push(w); cur.ayahEnd.push(false); pre = '';
      }
      if (cur.ayahEnd.length) cur.ayahEnd[cur.ayahEnd.length - 1] = true;
      cur.items.push({ type: 'num', a: ay.a });
    }
    pages.forEach((p) => { p.surahs = [...p.surahs]; });
    return pages;
  }
  function rangeTitle(r) {
    if (r.kind === 'surah') return r.to && r.to !== r.from ? 'من ' + surahName(r.from) + ' إلى ' + surahName(r.to) : 'سورة ' + surahName(r.from);
    if (r.kind === 'juz') return r.to && r.to !== r.from ? 'الأجزاء ' + ar(r.from) + '–' + ar(r.to) : 'الجزء ' + ar(r.from);
    return r.to && r.to !== r.from ? 'الصفحات ' + ar(r.from) + '–' + ar(r.to) : 'الصفحة ' + ar(r.from);
  }
  function renderPageHTML(page, states, extraCls) {
    let h = '';
    for (const it of page.items) {
      if (it.type === 'surah') h += '<div class="surah-head">سورة ' + esc(surahName(it.s)) + '</div>';
      else if (it.type === 'basmala') h += '<div class="basmala">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>';
      else if (it.type === 'num') h += '<span class="num">' + ar(it.a) + '</span> ';
      else h += '<span class="w s' + (states ? states[it.i] : 0) + (extraCls || '') + '" data-i="' + it.i + '">' + esc(it.text) + '</span> ';
    }
    return h;
  }

  /* ---------------- أدوات الواجهة ---------------- */
  let toastT;
  function toast(msg, ms) {
    const t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms || 2600);
  }
  function openModal(html, onMount) {
    $('sheet').innerHTML = html; $('modal').classList.remove('hidden');
    if (onMount) onMount($('sheet'));
  }
  function closeModal() { $('modal').classList.add('hidden'); $('sheet').innerHTML = ''; }
  $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });

  const kidById = (id) => DB.kids.find((k) => k.id === id);
  const unreadNotes = () => DB.notes.filter((n) => !n.read).length;
  const pendingReviews = () => DB.sessions.filter((s) => s.submitted && s.pages.some((p) => !p.decision)).length;

  // حالة كل صفحة في الورد: آخر نتيجة لها
  function assignmentStatus(asg) {
    const pages = buildPages(asg.range).map((p) => p.page);
    const map = {};
    DB.sessions.filter((s) => s.assignmentId === asg.id && s.submitted).forEach((s) => s.pages.forEach((p) => {
      if (!map[p.page] || map[p.page].at <= p.at) map[p.page] = p;
    }));
    let approved = 0, pending = 0, redo = 0;
    pages.forEach((pg) => {
      const r = map[pg];
      if (!r) return;
      if (r.decision === 'approved') approved++; else if (r.decision === 'redo') redo++; else pending++;
    });
    return { pages, map, total: pages.length, approved, pending, redo, todo: pages.length - approved - pending };
  }
  function progressHTML(st) {
    const a = st.total ? (st.approved / st.total) * 100 : 0, p = st.total ? (st.pending / st.total) * 100 : 0;
    return '<div class="progress"><i class="ok" style="width:' + a + '%"></i><i class="pend" style="width:' + p + '%"></i></div>' +
      '<div class="legend"><span><i class="dot" style="background:var(--green-2)"></i>معتمد <b>' + ar(st.approved) + '</b></span>' +
      '<span><i class="dot" style="background:var(--gold)"></i>بانتظار ولي الأمر <b>' + ar(st.pending) + '</b></span>' +
      '<span>من <b>' + ar(st.total) + '</b> صفحة</span></div>';
  }

  /* ---------------- الشاشة الرئيسية ---------------- */
  function home() {
    stopRecite();
    const badge = unreadNotes() + pendingReviews();
    app.innerHTML =
      '<div class="top"><div class="row"><div><h1>تسميع</h1><p>راجع وِردك بصوتك، وولي أمرك يعتمد</p></div>' +
      '<button class="iconbtn" id="parentBtn" aria-label="ولي الأمر">👤' + (badge ? '<span class="badge">' + ar(badge) + '</span>' : '') + '</button></div></div>' +
      '<div class="wrap"><div class="section-title">مَن سيُسمِّع الآن؟</div><div class="kids">' +
      DB.kids.map((k) => '<button class="kid" data-k="' + k.id + '"><div class="av">' + k.avatar + '</div>' + esc(k.name) + '</button>').join('') +
      '<button class="kid add" id="addKid"><div class="av">＋</div>إضافة ابن/ابنة</button></div>' +
      (DB.kids.length ? '' : '<p class="note" style="margin-top:16px">ابدأ بإضافة اسم الطفل، ثم ادخل كولي أمر (زر 👤 بالأعلى) لتحديد وِرد المراجعة.</p>') +
      (framed ? '<p class="note warn" style="margin-top:16px">معاينة: يمكنك تجربة الشاشات والوضع اليدوي هنا، أما التسميع بالصوت والتسجيل فيعملان من نسخة الموقع المستقلة.</p>' : '') +
      '</div>';
    $('parentBtn').onclick = () => withPin(() => parentHome('review'));
    $('addKid').onclick = () => withPin(() => addKidSheet(home));
    app.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => kidHome(b.dataset.k)));
  }

  function addKidSheet(after) {
    let av = AVATARS[DB.kids.length % AVATARS.length];
    openModal('<h2>إضافة ابن/ابنة</h2><div class="field"><label>الاسم</label><input id="kn" placeholder="مثال: أحمد" maxlength="30"></div>' +
      '<div class="field"><label>الرمز</label><div class="btns" id="avs">' + AVATARS.map((a) => '<button class="btn ghost sm" data-a="' + a + '" style="font-size:22px">' + a + '</button>').join('') + '</div></div>' +
      '<button class="btn block" id="kok">حفظ</button>', (sh) => {
      const mark = () => sh.querySelectorAll('[data-a]').forEach((b) => (b.style.outline = b.dataset.a === av ? '2px solid var(--green)' : 'none'));
      mark();
      sh.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => { av = b.dataset.a; mark(); }));
      $('kn').focus();
      $('kok').onclick = () => {
        const name = $('kn').value.trim(); if (!name) return toast('اكتب الاسم');
        DB.kids.push({ id: uid(), name, avatar: av }); save(); closeModal(); after();
      };
    });
  }

  /* ---------------- رمز ولي الأمر ---------------- */
  function withPin(fn) {
    if (!DB.pin) return fn();
    let v = '';
    openModal('<h2 style="text-align:center">رمز ولي الأمر</h2><div class="pin-dots" id="dots">' + '<i></i>'.repeat(4) + '</div>' +
      '<div class="pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((d) => '<button data-d="' + d + '"' + (d === '' ? ' style="visibility:hidden"' : '') + '>' + (d === '⌫' ? d : ar(d)) + '</button>').join('') + '</div>', (sh) => {
      const draw = () => sh.querySelectorAll('#dots i').forEach((d, i) => d.classList.toggle('f', i < v.length));
      sh.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => {
        const d = b.dataset.d;
        if (d === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += d;
        draw();
        if (v.length === 4) {
          if (v === DB.pin) { closeModal(); fn(); } else { toast('الرمز غير صحيح'); v = ''; setTimeout(draw, 150); }
        }
      }));
    });
  }

  /* ---------------- شاشة الطفل ---------------- */
  function kidHome(kidId) {
    stopRecite();
    const kid = kidById(kidId); if (!kid) return home();
    const asgs = DB.assignments.filter((a) => a.kidId === kidId && !a.archived).sort((a, b) => a.date.localeCompare(b.date));
    let cards = '';
    for (const a of asgs) {
      const st = assignmentStatus(a);
      const done = st.todo === 0 && st.redo === 0;
      const all = st.approved === st.total;
      cards += '<div class="card"><div class="card-row"><div class="grow"><h3>' + esc(a.title) + '</h3><div class="sub">' +
        (a.date === today() ? 'وِرد اليوم' : 'بتاريخ ' + esc(a.date)) + ' · ' + (a.mode === 'visible' ? 'قراءة نظرًا' : 'من الحفظ') + '</div></div>' +
        (all ? '<span class="chip green">✓ اكتمل</span>' : st.redo ? '<span class="chip red">' + ar(st.redo) + ' للإعادة</span>' : '') + '</div>' +
        progressHTML(st) +
        '<div style="margin-top:12px">' + (all ? '' : done ? '<div class="note">أحسنت! سلّمت الوِرد كاملًا وهو الآن بانتظار ولي الأمر.</div>' :
          '<button class="btn block" data-start="' + a.id + '">🎙️ ' + (st.approved + st.pending ? 'أكمل التسميع' : 'ابدأ التسميع') + '</button>') + '</div></div>';
    }
    app.innerHTML =
      '<div class="top"><div class="row"><button class="iconbtn" id="back">→</button><div class="grow"><h1>' + kid.avatar + ' ' + esc(kid.name) + '</h1><p>بارك الله فيك، هيا نراجع</p></div></div></div>' +
      '<div class="wrap"><div class="section-title">أورادك</div>' +
      (cards || '<div class="empty"><div class="big">📖</div>لا يوجد وِرد بعد. اطلب من ولي أمرك تحديد وِرد المراجعة، أو جرّب التسميع الحر.</div>') +
      '<div class="section-title">تسميع حر</div><button class="btn ghost block" id="free">اختر سورة وسمِّعها</button></div>';
    $('back').onclick = home;
    $('free').onclick = () => pickSurah((s, mode) => startRecite({ kidId, range: { kind: 'surah', from: s }, mode, title: 'سورة ' + surahName(s) }));
    app.querySelectorAll('[data-start]').forEach((b) => (b.onclick = () => {
      const a = DB.assignments.find((x) => x.id === b.dataset.start);
      const st = assignmentStatus(a);
      const pages = buildPages(a.range);
      let start = pages.findIndex((p) => { const r = st.map[p.page]; return !r || r.decision === 'redo'; });
      if (start < 0) start = 0;
      startRecite({ kidId, range: a.range, mode: a.mode, title: a.title, assignmentId: a.id, startIndex: start, onlyPages: pages.filter((p) => { const r = st.map[p.page]; return !r || r.decision === 'redo'; }).map((p) => p.page) });
    }));
  }

  function pickSurah(cb) {
    let mode = 'hidden';
    openModal('<h2>اختر السورة</h2><div class="seg" id="md" style="margin-bottom:12px"><button data-m="hidden" class="on">من الحفظ</button><button data-m="visible">قراءة نظرًا</button></div>' +
      '<input id="sq" placeholder="ابحث باسم السورة" style="width:100%;padding:11px 14px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px">' +
      '<div class="list-surah" id="sl">' + NAMES.map((n, i) => '<button data-s="' + (i + 1) + '" data-n="' + esc(E.keyOf(n)) + '"><span class="n">' + ar(i + 1) + '</span>' + esc(n) + '</button>').join('') + '</div>', (sh) => {
      sh.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; sh.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b)); }));
      $('sq').oninput = () => { const q = E.keyOf($('sq').value); sh.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('hidden', !!q && !b.dataset.n.includes(q))); };
      sh.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => { closeModal(); cb(+b.dataset.s, mode); }));
    });
  }

  /* ---------------- التعرف على الصوت والتسجيل ---------------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // داخل تطبيق أندرويد: التعرف على الصوت من النظام نفسه
  const CapSR = (() => { try { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.SpeechRecognition ? C.Plugins.SpeechRecognition : null; } catch (e) { return null; } })();
  let R = null; // جلسة التسميع الحالية

  function speechAvailable() { return (!!CapSR || !!SR) && DB.settings.engine !== 'manual'; }

  function startListening() {
    if (!R || R.listening) return;
    R.listening = true;
    if (R.engine === 'speech') { if (CapSR) nativeStart(); else startRecognition(); }
    startRecorder();
    updateDock();
  }
  function stopListening() {
    if (!R) return;
    R.listening = false;
    if (R.rec) { try { R.rec.onend = null; R.rec.abort(); } catch (e) {} R.rec = null; }
    if (CapSR && R.nat) { clearInterval(R.nat.dog); try { CapSR.stop().catch(() => {}); } catch (e) {} }
    pauseRecorder();
    updateDock();
  }
  function startRecognition() {
    const rec = new SR();
    rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    const gen = (R.gen = (R.gen || 0) + 1);
    rec.onresult = (ev) => {
      if (!R || !R.matcher) return;
      let heard = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        R.matcher.feed(gen + ':' + i, r[0].transcript, r.isFinal);
        heard = r[0].transcript;
      }
      if (DB.settings.showHeard) $('heard').textContent = '🎧 ' + heard;
    };
    rec.onerror = (ev) => {
      if (ev.error === 'no-speech' || ev.error === 'aborted') return;
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        stopListening();
        micHelp('لم يُسمح باستخدام الميكروفون للتعرف على الصوت.');
      } else if (ev.error === 'network') {
        toast('التعرف على الصوت يحتاج اتصالًا بالإنترنت');
      } else if (ev.error === 'audio-capture') {
        toast('الميكروفون مشغول. جرّب إيقاف تسجيل الصوت من الإعدادات');
      }
    };
    rec.onend = () => { if (R && R.listening && R.rec === rec) setTimeout(() => { if (R && R.listening && R.rec === rec) { try { R.rec = null; startRecognition(); } catch (e) {} } }, 150); };
    R.rec = rec;
    try { rec.start(); } catch (e) { toast('تعذّر تشغيل التعرف على الصوت'); }
  }
  async function nativeStart() {
    const P = CapSR;
    try {
      let perm = P.checkPermissions ? await P.checkPermissions() : { speechRecognition: 'granted' };
      if (perm.speechRecognition !== 'granted') perm = await P.requestPermissions();
      if (perm.speechRecognition !== 'granted') { stopListening(); return micHelp('لم يُسمح باستخدام الميكروفون.'); }
    } catch (e) {}
    if (!R || !R.listening) return;
    if (!R.nat) {
      R.nat = { n: 0, text: '', last: 0 };
      R.nat.handles = [
        await P.addListener('partialResults', (d) => {
          if (!R || !R.nat || !R.listening) return;
          const text = (d && d.matches && d.matches[0]) || '';
          R.nat.text = text; R.nat.last = Date.now();
          if (R.matcher) R.matcher.feed('n' + R.nat.n, text, false);
          if (DB.settings.showHeard) $('heard').textContent = '🎧 ' + text;
        }),
        await P.addListener('listeningState', (st) => {
          if (!R || !R.nat) return;
          R.nat.last = Date.now();
          if (st && st.status === 'stopped') { const n = R.nat.n; setTimeout(() => nativeFinalize(n), 700); }
        }),
      ];
    }
    clearInterval(R.nat.dog);
    R.nat.dog = setInterval(() => { if (R && R.nat && R.listening && Date.now() - R.nat.last > 4500) nativeFinalize(R.nat.n); }, 1000);
    nativeCycle();
  }
  function nativeCycle() {
    if (!R || !R.listening) return;
    R.nat.n++; R.nat.text = ''; R.nat.last = Date.now();
    CapSR.start({ language: 'ar-SA', maxResults: 1, partialResults: true, popup: false }).catch(() => {});
  }
  function nativeFinalize(n) {
    if (!R || !R.nat || n !== R.nat.n) return;
    if (R.nat.text && R.matcher) R.matcher.feed('n' + n, R.nat.text, true);
    if (R.listening) nativeCycle();
  }

  const framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();
  function micHelp(msg) {
    openModal('<h2>الميكروفون</h2><p class="note warn">' + esc(msg) + '</p><p class="note">' + (framed ? 'هذه معاينة داخل Claude، والمعاينة لا تسمح بالميكروفون. التسميع بالصوت يعمل في نسخة الموقع المستقلة (مثل GitHub Pages) على Chrome أو Safari.' : 'افتح الرابط في متصفح Chrome (أندرويد/كمبيوتر) أو Safari (آيفون) واسمح بالميكروفون.') + ' ويمكنك المتابعة الآن بالوضع اليدوي: يقرأ الطفل بصوته ويُسجَّل، ويكشف الكلمات بالضغط، ثم يستمع ولي الأمر للتسجيل ويعتمد.</p>' +
      '<button class="btn block" id="toManual">المتابعة بالوضع اليدوي</button>', () => {
      $('toManual').onclick = () => { closeModal(); if (R) { R.engine = 'manual'; renderDock(); } };
    });
  }

  async function startRecorder() {
    if (!DB.settings.record || !window.MediaRecorder || !navigator.mediaDevices) return;
    try {
      if (!R.stream) R.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (!R || !R.listening) return;
      if (R.recorder && R.recorder.state === 'paused') { R.recorder.resume(); return; }
      if (R.recorder && R.recorder.state === 'recording') return;
      const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'];
      const mime = types.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
      const mr = new MediaRecorder(R.stream, mime ? { mimeType: mime } : undefined);
      R.chunks = []; R.recPage = R.pages[R.pi].page;
      mr.ondataavailable = (e) => { if (e.data && e.data.size) R.chunks.push(e.data); };
      mr.start(1000);
      R.recorder = mr;
    } catch (e) {
      if (R) R.noAudio = true;
      toast('لن يُحفَظ تسجيل صوتي: لم يُسمح بالميكروفون');
    }
  }
  function pauseRecorder() { if (R && R.recorder && R.recorder.state === 'recording') try { R.recorder.pause(); } catch (e) {} }
  // يُنهي تسجيل الصفحة الحالية ويحفظه
  function flushRecorder() {
    return new Promise((res) => {
      if (!R || !R.recorder || R.recorder.state === 'inactive') return res(false);
      const mr = R.recorder, chunks = R.chunks, key = R.sessionId + ':' + R.recPage;
      R.recorder = null;
      mr.onstop = () => {
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        if (blob.size > 0) audioDB.put(key, blob).then(() => res(true)); else res(false);
      };
      try { mr.stop(); } catch (e) { res(false); }
    });
  }
  function releaseMic() { if (R && R.stream) { R.stream.getTracks().forEach((t) => t.stop()); R.stream = null; } }

  /* ---------------- شاشة التسميع ---------------- */
  function startRecite(opts) {
    let pages = buildPages(opts.range);
    if (opts.onlyPages && opts.onlyPages.length) pages = pages.filter((p) => opts.onlyPages.includes(p.page));
    if (!pages.length) return toast('لا توجد صفحات في هذا النطاق');
    const session = { id: uid(), kidId: opts.kidId, assignmentId: opts.assignmentId || null, title: opts.title, range: opts.range, mode: opts.mode, startedAt: Date.now(), pages: [], submitted: false };
    DB.sessions.push(session); save();
    R = { session, sessionId: session.id, pages, pi: 0, mode: opts.mode, engine: speechAvailable() ? 'speech' : 'manual', listening: false, kidId: opts.kidId };
    renderRecite();
    loadPage(0);
    if (!SR && DB.settings.engine !== 'manual') toast('هذا المتصفح لا يدعم التعرف على الصوت، فعّلنا الوضع اليدوي', 4000);
  }

  function renderRecite() {
    app.innerHTML =
      '<div class="rc-head"><div class="row"><button class="backbtn" id="rcBack">→</button><div class="grow"><div class="title">' + esc(R.session.title) + '</div><div class="meta" id="rcMeta"></div></div>' +
      '<button class="btn ghost sm" id="eyeBtn">' + (R.mode === 'visible' ? '🙈 إخفاء' : '👁️ إظهار') + '</button></div><div class="pbar"><i id="pbar" style="width:0"></i></div></div>' +
      '<div class="mushaf"><div class="page-meta"><span id="pmS"></span><span id="pmJ"></span></div><div class="quran" id="quran"></div></div>' +
      '<div class="heard" id="heard"></div><div class="dock" id="dock"></div>';
    $('rcBack').onclick = () => finishRecite(true);
    $('eyeBtn').onclick = () => { R.mode = R.mode === 'visible' ? 'hidden' : 'visible'; $('quran').classList.toggle('visible', R.mode === 'visible'); $('eyeBtn').textContent = R.mode === 'visible' ? '🙈 إخفاء' : '👁️ إظهار'; };
    renderDock();
  }
  function renderDock() {
    const manual = R.engine === 'manual';
    $('dock').innerHTML =
      '<button class="side" id="hintBtn"><span>' + (manual ? '➕' : '💡') + '</span><span>' + (manual ? 'كلمة' : 'تلميح') + '</span></button>' +
      '<div style="text-align:center"><button class="mic" id="micBtn">🎙️</button><div class="status" id="status"></div></div>' +
      '<button class="side" id="' + (manual ? 'ayahBtn' : 'doneBtn') + '"><span>' + (manual ? '⏭️' : '✅') + '</span><span>' + (manual ? 'آية' : 'إنهاء') + '</span></button>';
    $('micBtn').onclick = () => (R.listening ? stopListening() : startListening());
    $('hintBtn').onclick = () => { if (manual) R.matcher.manual(1); else R.matcher.hint(); };
    if (manual) $('ayahBtn').onclick = () => R.matcher.manualAyah(R.pages[R.pi].ayahEnd);
    else $('doneBtn').onclick = () => finishRecite(false);
    updateDock();
  }
  function updateDock() {
    if (!R || !$('micBtn')) return;
    $('micBtn').classList.toggle('on', R.listening);
    $('micBtn').textContent = R.listening ? '⏸' : '🎙️';
    $('status').textContent = R.listening ? (R.engine === 'manual' ? 'يُسجَّل صوتك…' : 'أسمعك الآن…') : (R.engine === 'manual' ? 'اضغط للتسجيل' : 'اضغط وابدأ القراءة');
    if (!R.listening) $('heard').textContent = '';
  }

  function loadPage(pi) {
    R.pi = pi;
    const page = R.pages[pi];
    const q = $('quran');
    q.className = 'quran' + (R.mode === 'visible' ? ' visible' : '');
    q.innerHTML = renderPageHTML(page, null);
    $('pmS').textContent = page.surahs.map((s) => 'سورة ' + surahName(s)).join(' · ');
    $('pmJ').textContent = 'الجزء ' + ar(page.juz) + ' · صفحة ' + ar(page.page);
    $('rcMeta').textContent = 'صفحة ' + ar(pi + 1) + ' من ' + ar(R.pages.length);
    const spans = q.querySelectorAll('.w');
    const prev = R.matcher;
    R.matcher = new E.Matcher(page.words, {
      onChange: (i, st) => {
        const el = spans[i]; if (!el) return;
        if (st === 'doubt-pending') { el.classList.add('doubt-pending'); return; }
        el.className = 'w s' + st;
        markCurrent();
      },
      onDone: () => pageDone(),
    });
    if (prev) R.matcher.consumed = Object.assign({}, prev.consumed); // باقي الكلام المسموع يُكمل في الصفحة الجديدة
    // الكلمة الحالية تُحدد بالضغط لتعرف مكانك
    const markCurrent = () => {
      spans.forEach((s) => s.classList.remove('cur'));
      const c = spans[R.matcher.pos]; if (c) { c.classList.add('cur'); keepInView(c); }
      $('pbar').style.width = ((pi + R.matcher.pos / page.words.length) / R.pages.length) * 100 + '%';
    };
    markCurrent();
    window.scrollTo({ top: 0 });
  }
  function keepInView(el) {
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 190 || r.top < 90) window.scrollBy({ top: r.top - window.innerHeight / 3, behavior: 'smooth' });
  }

  function pageResult() {
    const page = R.pages[R.pi], sm = R.matcher.summary();
    return { page: page.page, at: Date.now(), states: R.matcher.state.slice(), summary: sm, engine: R.engine, audio: false };
  }
  async function pageDone() {
    const res = pageResult();
    const wasListening = R.listening;
    pauseRecorder();
    res.audio = await flushRecorder();
    R.session.pages.push(res); save();
    if (R.pi + 1 < R.pages.length) {
      toast(res.summary.score >= 90 ? 'ما شاء الله! الصفحة التالية' : 'انتهت الصفحة، ننتقل للتالية', 1600);
      setTimeout(() => {
        if (!R) return;
        loadPage(R.pi + 1);
        if (wasListening && R.listening) startRecorder();
      }, 900);
    } else {
      finishRecite(false, true);
    }
  }

  async function finishRecite(goBack, allDone) {
    if (!R) return home();
    const sess = R.session, kidId = R.kidId;
    if (!allDone && R.matcher && R.matcher.pos > 0 && !R.matcher.done) {
      const res = pageResult(); res.partial = true;
      pauseRecorder(); res.audio = await flushRecorder();
      sess.pages.push(res);
    }
    stopRecite();
    if (!sess.pages.length) {
      DB.sessions = DB.sessions.filter((s) => s.id !== sess.id); save();
      return kidHome(kidId);
    }
    sess.endedAt = Date.now(); sess.submitted = true;
    const kid = kidById(kidId);
    const avg = Math.round(sess.pages.reduce((a, p) => a + p.summary.score, 0) / sess.pages.length);
    const text = (kid ? kid.name : 'الطفل') + ' سمّع ' + ar(sess.pages.length) + ' صفحة من «' + sess.title + '» · الدقة ' + ar(avg) + '٪';
    DB.notes.unshift({ id: uid(), sessionId: sess.id, text, at: Date.now(), read: false });
    save();
    systemNotify(text);
    resultScreen(sess);
  }
  function stopRecite() {
    if (!R) return;
    stopListening();
    if (R.recorder) { try { R.recorder.stop(); } catch (e) {} }
    releaseMic();
    if (R.nat && R.nat.handles) R.nat.handles.forEach((h) => { try { h.remove(); } catch (e) {} });
    R = null;
  }
  function systemNotify(text) {
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification('تسميع', { body: text }); } catch (e) {}
  }

  /* ---------------- النتيجة ---------------- */
  function chips(sm) {
    let h = '';
    if (sm.skip) h += '<span class="chip red">متروكة ' + ar(sm.skip) + '</span>';
    if (sm.doubt) h += '<span class="chip orange">تعثّر ' + ar(sm.doubt) + '</span>';
    if (sm.hint) h += '<span class="chip blue">تلميح ' + ar(sm.hint) + '</span>';
    if (sm.manual) h += '<span class="chip">يدوي ' + ar(sm.manual) + '</span>';
    if (sm.unread) h += '<span class="chip gold">لم تُقرأ ' + ar(sm.unread) + '</span>';
    if (sm.parentErr) h += '<span class="chip red">أخطاء حددها ولي الأمر ' + ar(sm.parentErr) + '</span>';
    return h || '<span class="chip green">بدون أخطاء</span>';
  }
  function resultScreen(sess) {
    const avg = Math.round(sess.pages.reduce((a, p) => a + p.summary.score, 0) / sess.pages.length);
    app.innerHTML =
      '<div class="top"><h1>أحسنت! 🌟</h1><p>' + esc(sess.title) + '</p></div><div class="wrap" style="text-align:center">' +
      '<div class="score-ring" style="--p:' + avg + '"><b>' + ar(avg) + '٪</b><small>الدقة</small></div>' +
      '<p class="note" style="text-align:right">✓ وصلت المراجعة لولي الأمر ليستمع ويعتمد.</p></div><div class="wrap" style="padding-top:0">' +
      sess.pages.map((p) => '<div class="card page-res"><div class="pnum">' + ar(p.page) + '</div><div class="grow"><div class="btns">' + chips(p.summary) + '</div></div><div class="pscore">' + ar(p.summary.score) + '٪</div></div>').join('') +
      '<button class="btn block" id="rDone" style="margin-top:10px">تم</button></div>';
    $('rDone').onclick = () => kidHome(sess.kidId);
  }

  /* ---------------- ولي الأمر ---------------- */
  let pTab = 'review';
  function parentHome(tab) {
    stopRecite();
    if (tab) pTab = tab;
    const pend = pendingReviews();
    app.innerHTML =
      '<div class="top" style="padding-bottom:36px"><div class="row"><button class="iconbtn" id="back">→</button><div class="grow"><h1>ولي الأمر</h1><p>تابع مراجعة أبنائك واعتمدها</p></div>' +
      '<button class="iconbtn" id="bell">🔔' + (unreadNotes() ? '<span class="badge">' + ar(unreadNotes()) + '</span>' : '') + '</button></div></div>' +
      '<div class="tabs"><button data-t="review">المراجعة' + (pend ? '<span class="badge">' + ar(pend) + '</span>' : '') + '</button><button data-t="plan">الأوراد</button><button data-t="kids">الأبناء</button><button data-t="set">الإعدادات</button></div>' +
      '<div class="wrap" id="pbody"></div>';
    $('back').onclick = home;
    $('bell').onclick = notesSheet;
    app.querySelectorAll('[data-t]').forEach((b) => { b.classList.toggle('on', b.dataset.t === pTab); b.onclick = () => parentHome(b.dataset.t); });
    ({ review: tabReview, plan: tabPlan, kids: tabKids, set: tabSettings })[pTab]($('pbody'));
  }

  function notesSheet() {
    const list = DB.notes.slice(0, 40);
    openModal('<h2>الإشعارات</h2>' + (list.length ? list.map((n) => '<div class="notif' + (n.read ? '' : ' unread') + '"><span>' + (n.read ? '📩' : '🔔') + '</span><div class="grow"><b>' + esc(n.text) + '</b><div class="sub" style="font-size:12px;color:var(--muted)">' + new Date(n.at).toLocaleString('ar-EG') + '</div></div>' +
      (n.sessionId && DB.sessions.find((s) => s.id === n.sessionId) ? '<button class="btn sm ghost" data-open="' + n.sessionId + '">استماع</button>' : '') + '</div>').join('') : '<div class="empty">لا توجد إشعارات</div>'), (sh) => {
      sh.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => { closeModal(); reviewSession(b.dataset.open); }));
    });
    DB.notes.forEach((n) => (n.read = true)); save();
  }

  function tabReview(el) {
    const sess = DB.sessions.filter((s) => s.submitted).sort((a, b) => b.startedAt - a.startedAt);
    const pending = sess.filter((s) => s.pages.some((p) => !p.decision));
    const done = sess.filter((s) => !s.pages.some((p) => !p.decision)).slice(0, 15);
    const card = (s) => {
      const kid = kidById(s.kidId);
      const avg = Math.round(s.pages.reduce((a, p) => a + p.summary.score, 0) / s.pages.length);
      const waiting = s.pages.filter((p) => !p.decision).length;
      return '<div class="card"><div class="card-row"><div class="av" style="font-size:28px">' + (kid ? kid.avatar : '👤') + '</div><div class="grow"><h3>' + esc(kid ? kid.name : '—') + ' · ' + esc(s.title) + '</h3>' +
        '<div class="sub">' + new Date(s.startedAt).toLocaleString('ar-EG', { weekday: 'long', hour: 'numeric', minute: '2-digit' }) + ' · ' + ar(s.pages.length) + ' صفحة · الدقة ' + ar(avg) + '٪</div></div></div>' +
        '<div class="btns" style="margin-top:10px">' + (waiting ? '<span class="chip gold">بانتظارك ' + ar(waiting) + '</span>' : '<span class="chip green">تمت المراجعة</span>') + '</div>' +
        '<button class="btn block ' + (waiting ? '' : 'ghost') + '" style="margin-top:12px" data-s="' + s.id + '">' + (waiting ? '🎧 استمع واعتمد' : 'عرض') + '</button></div>';
    };
    el.innerHTML = '<div class="section-title">بانتظار اعتمادك</div>' + (pending.map(card).join('') || '<div class="empty"><div class="big">✅</div>لا توجد مراجعات جديدة</div>') +
      (done.length ? '<div class="section-title">تمت مراجعتها</div>' + done.map(card).join('') : '');
    el.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => reviewSession(b.dataset.s)));
  }

  function recalc(p) {
    const st = p.states;
    const sm = { total: st.length, ok: 0, hint: 0, skip: 0, doubt: 0, manual: 0, parentErr: 0 };
    st.forEach((s) => { if (s === 1) sm.ok++; else if (s === 2) sm.hint++; else if (s === 3) sm.skip++; else if (s === 4) sm.doubt++; else if (s === 5) sm.manual++; else if (s === 6) sm.parentErr++; });
    sm.unread = st.filter((s) => s === 0).length;
    sm.score = sm.total ? Math.round(((sm.ok + sm.manual + sm.doubt * 0.5) / sm.total) * 100) : 0;
    p.summary = sm;
  }

  async function reviewSession(id) {
    const s = DB.sessions.find((x) => x.id === id); if (!s) return parentHome();
    const kid = kidById(s.kidId);
    const all = buildPages(s.range);
    app.innerHTML =
      '<div class="top"><div class="row"><button class="iconbtn" id="back">→</button><div class="grow"><h1>' + esc(kid ? kid.name : '') + '</h1><p>' + esc(s.title) + ' · ' + new Date(s.startedAt).toLocaleDateString('ar-EG') + '</p></div></div></div>' +
      '<div class="wrap"><p class="note">استمع لتسجيل كل صفحة. الكلمات <span style="color:var(--red)">الحمراء</span> متروكة، و<span style="color:var(--orange)">البرتقالية</span> تعثّر فيها، و<span style="color:var(--blue)">الزرقاء</span> بتلميح. اضغط على أي كلمة لتحديدها خطأً أو إلغاء ذلك.</p>' +
      '<div class="btns" style="margin:12px 0"><button class="btn gold sm" id="apAll">✓ اعتماد كل الصفحات</button></div><div id="plist"></div></div>';
    $('back').onclick = () => parentHome('review');
    const list = $('plist');
    s.pages.forEach((p, idx) => {
      const pg = all.find((x) => x.page === p.page);
      const c = document.createElement('div'); c.className = 'card';
      list.appendChild(c);
      const draw = () => {
        c.innerHTML = '<div class="page-res"><div class="pnum">' + ar(p.page) + '</div><div class="grow"><div style="font-weight:700">صفحة ' + ar(p.page) + (p.partial ? ' <span class="chip gold">لم تكتمل</span>' : '') + '</div><div class="btns" style="margin-top:6px">' + chips(p.summary) + '</div></div><div class="pscore">' + ar(p.summary.score) + '٪</div></div>' +
          (p.audio ? '<audio controls preload="none"></audio>' : '<div class="note" style="margin-top:10px">لا يوجد تسجيل صوتي لهذه الصفحة</div>') +
          '<details style="margin-top:10px"><summary style="cursor:pointer;color:var(--green);font-weight:700">عرض الصفحة بالكلمات</summary><div class="quran review-text">' + (pg ? renderPageHTML(pg, p.states) : '') + '</div></details>' +
          '<div class="btns" style="margin-top:12px">' +
          (p.decision === 'approved' ? '<span class="chip green">✓ معتمدة</span><button class="btn sm ghost" data-d="">تراجع</button>' :
            p.decision === 'redo' ? '<span class="chip red">↺ مطلوب إعادتها</span><button class="btn sm ghost" data-d="">تراجع</button>' :
              '<button class="btn sm" data-d="approved">✓ اعتماد</button><button class="btn sm red" data-d="redo">↺ يعيدها</button>') + '</div>';
        c.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { p.decision = b.dataset.d || undefined; save(); draw(); }));
        c.querySelectorAll('.review-text .w').forEach((w) => (w.onclick = () => {
          const i = +w.dataset.i; p.states[i] = p.states[i] === 6 ? 1 : 6; recalc(p); save(); draw(); c.querySelector('details').open = true;
        }));
        if (p.audio) audioDB.get(s.id + ':' + p.page).then((blob) => { const a = c.querySelector('audio'); if (blob && a) a.src = URL.createObjectURL(blob); else if (a) a.outerHTML = '<div class="note" style="margin-top:10px">التسجيل غير موجود على هذا الجهاز</div>'; });
      };
      draw();
    });
    $('apAll').onclick = () => { s.pages.forEach((p) => { if (!p.decision) p.decision = 'approved'; }); save(); toast('تم اعتماد الصفحات'); reviewSession(id); };
    DB.notes.forEach((n) => { if (n.sessionId === id) n.read = true; }); save();
  }

  function tabPlan(el) {
    if (!DB.kids.length) { el.innerHTML = '<div class="empty"><div class="big">👧</div>أضف ابنًا أولًا من تبويب «الأبناء»</div>'; return; }
    const asgs = DB.assignments.filter((a) => !a.archived).sort((a, b) => b.createdAt - a.createdAt);
    el.innerHTML = '<button class="btn block" id="newA">＋ وِرد مراجعة جديد</button><div class="section-title">الأوراد الحالية</div>' +
      (asgs.map((a) => {
        const kid = kidById(a.kidId), st = assignmentStatus(a);
        return '<div class="card"><div class="card-row"><div class="grow"><h3>' + esc(a.title) + '</h3><div class="sub">' + esc(kid ? kid.avatar + ' ' + kid.name : '') + ' · ' + esc(a.date) + ' · ' + (a.mode === 'visible' ? 'نظرًا' : 'من الحفظ') + '</div></div>' +
          '<button class="btn sm ghost" data-arch="' + a.id + '">أرشفة</button></div>' + progressHTML(st) + '</div>';
      }).join('') || '<div class="empty">لا توجد أوراد بعد</div>');
    $('newA').onclick = newAssignment;
    el.querySelectorAll('[data-arch]').forEach((b) => (b.onclick = () => { const a = DB.assignments.find((x) => x.id === b.dataset.arch); a.archived = true; save(); parentHome('plan'); }));
  }

  function newAssignment() {
    let kind = 'juz', mode = 'hidden';
    const sOpts = NAMES.map((n, i) => '<option value="' + (i + 1) + '">' + ar(i + 1) + ' – ' + esc(n) + '</option>').join('');
    openModal('<h2>وِرد مراجعة جديد</h2>' +
      '<div class="field"><label>الابن</label><select id="aK">' + DB.kids.map((k) => '<option value="' + k.id + '">' + esc(k.avatar + ' ' + k.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>المقدار</label><div class="seg" id="aKind"><button data-k="juz" class="on">جزء</button><button data-k="surah">سورة</button><button data-k="pages">صفحات</button></div></div>' +
      '<div class="two" id="aRange"></div>' +
      '<div class="field"><label>طريقة المراجعة</label><div class="seg" id="aMode"><button data-m="hidden" class="on">من الحفظ (المصحف مخفي)</button><button data-m="visible">نظرًا</button></div></div>' +
      '<div class="field"><label>التاريخ</label><input type="date" id="aD" value="' + today() + '"></div>' +
      '<p class="note" id="aInfo"></p><button class="btn block" id="aOk">حفظ الوِرد</button>', (sh) => {
      const drawRange = () => {
        const r = $('aRange');
        if (kind === 'juz') r.innerHTML = '<div class="field"><label>من الجزء</label><select id="aF">' + Array.from({ length: 30 }, (_, i) => '<option value="' + (i + 1) + '">' + ar(i + 1) + '</option>').join('') + '</select></div><div class="field"><label>إلى الجزء</label><select id="aT">' + Array.from({ length: 30 }, (_, i) => '<option value="' + (i + 1) + '">' + ar(i + 1) + '</option>').join('') + '</select></div>';
        else if (kind === 'surah') r.innerHTML = '<div class="field"><label>من سورة</label><select id="aF">' + sOpts + '</select></div><div class="field"><label>إلى سورة</label><select id="aT">' + sOpts + '</select></div>';
        else r.innerHTML = '<div class="field"><label>من صفحة</label><input type="number" id="aF" min="1" max="604" value="1"></div><div class="field"><label>إلى صفحة</label><input type="number" id="aT" min="1" max="604" value="2"></div>';
        $('aF').onchange = () => { if (+$('aT').value < +$('aF').value) $('aT').value = $('aF').value; info(); };
        $('aT').onchange = info; $('aT').oninput = info; $('aF').oninput = info;
        info();
      };
      const range = () => { const f = +$('aF').value, t = Math.max(f, +$('aT').value || f); return { kind, from: Math.min(Math.max(f, 1), kind === 'pages' ? 604 : 114), to: Math.min(t, kind === 'pages' ? 604 : kind === 'juz' ? 30 : 114) }; };
      const info = () => { try { const p = buildPages(range()); $('aInfo').textContent = rangeTitle(range()) + ' = ' + ar(p.length) + ' صفحة'; } catch (e) {} };
      sh.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { kind = b.dataset.k; sh.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('on', x === b)); drawRange(); }));
      sh.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; sh.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b)); }));
      drawRange();
      $('aOk').onclick = () => {
        const r = range();
        DB.assignments.push({ id: uid(), kidId: $('aK').value, range: r, title: rangeTitle(r), mode, date: $('aD').value || today(), createdAt: Date.now() });
        save(); closeModal(); toast('تم حفظ الوِرد'); parentHome('plan');
      };
    });
  }

  function tabKids(el) {
    el.innerHTML = DB.kids.map((k) => {
      const ss = DB.sessions.filter((s) => s.kidId === k.id && s.submitted);
      const pages = ss.reduce((a, s) => a + s.pages.length, 0);
      return '<div class="card card-row"><div class="av" style="font-size:30px">' + k.avatar + '</div><div class="grow"><h3>' + esc(k.name) + '</h3><div class="sub">' + ar(ss.length) + ' جلسة · ' + ar(pages) + ' صفحة مُسمَّعة</div></div><button class="btn sm red" data-del="' + k.id + '">حذف</button></div>';
    }).join('') + '<button class="btn ghost block" id="addK">＋ إضافة ابن/ابنة</button>';
    $('addK').onclick = () => addKidSheet(() => parentHome('kids'));
    el.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => {
      const k = kidById(b.dataset.del);
      openModal('<h2>حذف ' + esc(k.name) + '؟</h2><p class="note warn">سيُحذف الابن وكل أوراده وتسجيلاته من هذا الجهاز.</p><div class="btns"><button class="btn red" id="yes">حذف</button><button class="btn ghost" id="no">إلغاء</button></div>', () => {
        $('no').onclick = closeModal;
        $('yes').onclick = () => {
          DB.sessions.filter((s) => s.kidId === k.id).forEach((s) => s.pages.forEach((p) => audioDB.del(s.id + ':' + p.page)));
          DB.sessions = DB.sessions.filter((s) => s.kidId !== k.id);
          DB.assignments = DB.assignments.filter((a) => a.kidId !== k.id);
          DB.kids = DB.kids.filter((x) => x.id !== k.id);
          save(); closeModal(); parentHome('kids');
        };
      });
    }));
  }

  function tabSettings(el) {
    const S = DB.settings;
    const sw = (id, on, label, sub) => '<div class="card card-row"><div class="grow"><h3 style="font-size:16px">' + label + '</h3><div class="sub">' + sub + '</div></div><div class="seg" style="width:120px"><button data-sw="' + id + '" data-v="1" class="' + (on ? 'on' : '') + '">نعم</button><button data-sw="' + id + '" data-v="0" class="' + (on ? '' : 'on') + '">لا</button></div></div>';
    el.innerHTML =
      sw('record', S.record, 'تسجيل صوت الطفل', 'لتستمع للمراجعة قبل الاعتماد') +
      sw('showHeard', S.showHeard, 'إظهار ما يسمعه التطبيق', 'مفيد لاختبار دقة التعرف على الصوت') +
      sw('manual', S.engine === 'manual', 'الوضع اليدوي', 'بدون ذكاء اصطناعي: الطفل يكشف الكلمات بالضغط ويُسجَّل صوته') +
      '<div class="card"><h3 style="font-size:16px">رمز ولي الأمر</h3><div class="sub" style="margin-bottom:10px">' + (DB.pin ? 'مفعّل – لا يدخل الطفل لوحة ولي الأمر' : 'غير مفعّل') + '</div>' +
      '<div class="btns"><input id="pinIn" inputmode="numeric" maxlength="4" placeholder="٤ أرقام" style="flex:1;padding:10px;border:1px solid var(--line);border-radius:12px"><button class="btn sm" id="pinSet">حفظ</button>' + (DB.pin ? '<button class="btn sm red" id="pinDel">إلغاء الرمز</button>' : '') + '</div></div>' +
      '<div class="card"><h3 style="font-size:16px">إشعارات الجهاز</h3><div class="sub" style="margin-bottom:10px">إشعار على هذا الجهاز عند انتهاء الطفل من التسميع</div><button class="btn sm ghost" id="notifBtn">تفعيل الإشعارات</button></div>' +
      '<p class="note">النسخة الأولى: البيانات والتسجيلات محفوظة على هذا الجهاز فقط. في المرحلة التالية: حساب لولي الأمر وإشعارات تصل لهاتفه من جهاز الطفل.</p>';
    el.querySelectorAll('[data-sw]').forEach((b) => (b.onclick = () => {
      const v = b.dataset.v === '1';
      if (b.dataset.sw === 'manual') S.engine = v ? 'manual' : 'auto'; else S[b.dataset.sw] = v;
      save(); parentHome('set');
    }));
    $('pinSet').onclick = () => {
      const v = $('pinIn').value.replace(/[٠-٩]/g, (d) => AR.indexOf(d)).replace(/\D/g, '');
      if (v.length !== 4) return toast('الرمز ٤ أرقام');
      DB.pin = v; save(); toast('تم حفظ الرمز'); parentHome('set');
    };
    if ($('pinDel')) $('pinDel').onclick = () => { DB.pin = ''; save(); parentHome('set'); };
    $('notifBtn').onclick = async () => {
      if (!('Notification' in window)) return toast('المتصفح لا يدعم الإشعارات');
      const p = await Notification.requestPermission();
      toast(p === 'granted' ? 'تم تفعيل الإشعارات' : 'لم يُسمح بالإشعارات');
    };
  }

  /* ---------------- البدء ---------------- */
  loadQuran().then(home).catch(() => { app.innerHTML = '<div class="boot">تعذّر تحميل نص المصحف. تأكد من الاتصال وأعد المحاولة.</div>'; });
  window.addEventListener('beforeunload', () => { if (R) stopRecite(); });
})();

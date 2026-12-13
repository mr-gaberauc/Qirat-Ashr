// تسميع – مراجعة القرآن بالصوت مع ولي الأمر
(function () {
  'use strict';
  const E = window.TasmeeEngine;
  const $ = (id) => document.getElementById(id);
  const app = $('app');
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const ar = (n) => String(n).replace(/\d/g, (d) => AR[d]);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const COLORS = ['#17835f', '#c39a4a', '#2d62c4', '#b4486f', '#7a59c2', '#d0702a', '#2a8fa0', '#5f7d2b'];

  /* ---------------- أيقونات ---------------- */
  const P = {
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
    pause: '<rect x="7" y="5" width="3.5" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="3.5" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    back: '<path d="M9 5l7 7-7 7"/>',
    chev: '<path d="M15 5l-7 7 7 7"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    book: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="18" r="1.2" fill="currentColor"/>',
    head: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/>',
    redo: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  };
  const ic = (n, extra) => '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + P[n] + '</svg>';
  const LOGO = '<svg class="logo" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="none" stroke="#c39a4a" stroke-width="2.5"/><path d="M17 9a11 11 0 1 0 9 17A9 9 0 1 1 17 9z" fill="#c39a4a"/><rect x="21" y="14" width="8" height="15" rx="4" fill="#fff"/><path d="M17.5 25a7.5 7.5 0 0 0 15 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M25 32.5v4M21 37h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';

  /* ---------------- منصة أندرويد ---------------- */
  const CAP = window.Capacitor;
  const NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
  const Nat = NATIVE && CAP.Plugins ? CAP.Plugins.Tasmee : null;
  const fileSrc = (p) => (CAP && CAP.convertFileSrc ? CAP.convertFileSrc(p) : p);

  /* ---------------- التخزين ---------------- */
  const KEY = 'tasmee.v1';
  let DB = null;
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  DB = DB || {};
  DB.kids = DB.kids || []; DB.assignments = DB.assignments || []; DB.sessions = DB.sessions || []; DB.notes = DB.notes || [];
  DB.pin = DB.pin || ''; DB.settings = Object.assign({ record: true, showHeard: true, engine: 'auto', pin: true, autoDel: false, tajweed: true, tjSoft: true, remind: true, remKid: '16:30', remEve: '20:30', remPar: '21:00' }, DB.settings || {});
  DB.plans = DB.plans || []; DB.programs = DB.programs || [];
  DB.programs = DB.programs.reduce((a, x) => { if (x.type) return a.concat([x]); const base = { kidId: x.kidId, createdAt: x.createdAt, memPages: x.memPages, days: x.days, stopped: x.stopped };
    if (x.hifz) a.push(Object.assign({}, base, { id: x.id, type: 'hifz', hifz: x.hifz })); if (x.rev) a.push(Object.assign({}, base, { id: x.id + 'r', type: 'rev', rev: Object.assign({ linkHifz: true }, x.rev) })); return a; }, []);
  DB.kids.forEach((k, i) => { if (!k.color) k.color = COLORS[i % COLORS.length]; });
  // ملفات تسجيل الصفحة (قد تكون عدة ملفات: سورة لكل ملف، وجلسة لكل ملف)
  const clipsOf = (p) => (p.audioDeleted ? [] : p.clips ? p.clips : p.audioPath ? [{ path: p.audioPath }] : p.audioKey || p.audio ? [{ key: p.audioKey || null }] : []);
  const hasAudio = (p) => clipsOf(p).length > 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { toast('تعذّر الحفظ على هذا الجهاز'); } try { reschedule(); } catch (e) {} };

  const audioDB = (() => {
    let p = null;
    const open = () => p || (p = new Promise((res, rej) => {
      try { const r = indexedDB.open('tasmee-audio', 1); r.onupgradeneeded = () => r.result.createObjectStore('clips'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
    }));
    const tx = (mode, fn) => open().then((db) => new Promise((res, rej) => {
      const t = db.transaction('clips', mode); const r = fn(t.objectStore('clips')); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error);
    }));
    return { put: (k, b) => tx('readwrite', (s) => s.put(b, k)).catch(() => null), get: (k) => tx('readonly', (s) => s.get(k)).catch(() => null), del: (k) => tx('readwrite', (s) => s.delete(k)).catch(() => null) };
  })();

  /* ---------------- المصحف ---------------- */
  let Q = null, NAMES = [], IML = null;
  const surahName = (s) => NAMES[s - 1] || String(s);
  async function loadQuran() {
    const [q, n, im] = await Promise.all(['data/hafs.json', 'data/surahs.json', 'data/imlaei.json'].map((u) => fetch(u).then((r) => r.json())));
    Q = q; NAMES = n; IML = im;
  }
  function ayatOf(r) {
    const out = [];
    Q.forEach((ayat, si) => ayat.forEach(([a, t, pg, jz]) => {
      const s = si + 1;
      const ok = r.kind === 'plist' ? r.pages.includes(pg) : r.kind === 'ayat' ? s === r.s && a >= r.from && a <= r.to : r.kind === 'surah' ? s >= r.from && s <= (r.to || r.from) : r.kind === 'juz' ? jz >= r.from && jz <= (r.to || r.from) : pg >= r.from && pg <= (r.to || r.from);
      if (ok) out.push({ s, a, t, pg, jz });
    }));
    return out;
  }
  const pageCache = {};
  function buildPages(r) {
    const k = JSON.stringify(r);
    if (pageCache[k]) return pageCache[k];
    const pages = [];
    let cur = null;
    for (const ay of ayatOf(r)) {
      if (!cur || cur.page !== ay.pg) { cur = { page: ay.pg, juz: ay.jz, items: [], words: [], keys: [], ayahEnd: [], wordAyah: [], segs: [] }; pages.push(cur); }
      const ik = (IML[ay.s - 1][ay.a - 1] || '').split(' ');
      let wi = 0;
      const last = cur.segs[cur.segs.length - 1];
      if (last && last.s === ay.s) last.to = ay.a; else cur.segs.push({ s: ay.s, from: ay.a, to: ay.a });
      if (ay.a === 1) { cur.items.push({ type: 'sh', s: ay.s }); if (ay.s !== 1 && ay.s !== 9) cur.items.push({ type: 'bsm' }); }
      let pre = '';
      for (const w of ay.t.replace(/\xa0[٠-٩]+$/, '').split(/[\s\xa0]+/)) {
        if (!w) continue;
        if (!E.keyOf(w)) { pre += w + ' '; continue; }
        cur.items.push({ type: 'w', i: cur.words.length, text: pre + w, s: ay.s, a: ay.a });
        cur.words.push(w); cur.keys.push(ik[wi++] || w); cur.ayahEnd.push(false); cur.wordAyah.push([ay.s, ay.a]); pre = '';
      }
      if (cur.ayahEnd.length) cur.ayahEnd[cur.ayahEnd.length - 1] = true;
      cur.items.push({ type: 'n', a: ay.a, s: ay.s });
    }
    return (pageCache[k] = pages);
  }
  // «البقرة ١–٢٥، آل عمران ١–٣»
  function segsText(segs, withWord) {
    const m = [];
    (segs || []).forEach((g) => { const l = m[m.length - 1]; if (l && l.s === g.s && g.from <= l.to + 1) l.to = Math.max(l.to, g.to); else m.push({ s: g.s, from: g.from, to: g.to }); });
    return m.map((g) => (withWord && m.length === 1 ? 'سورة ' : '') + surahName(g.s) + ' ' + ar(g.from) + (g.to > g.from ? '–' + ar(g.to) : '')).join('، ');
  }
  function readSegs(page, upto) {
    const segs = [];
    for (let i = 0; i <= Math.min(upto, page.wordAyah.length - 1); i++) {
      const [s, a] = page.wordAyah[i]; const l = segs[segs.length - 1];
      if (l && l.s === s) l.to = a; else segs.push({ s, from: a, to: a });
    }
    return segs;
  }
  const sessionSegs = (s) => s.pages.reduce((a, p) => a.concat(p.segs || []), []);
  function rangeTitle(r) {
    if (r.kind === 'plist') { const p = r.pages, c = p.every((x, i) => !i || x === p[i - 1] + 1); return p.length === 1 ? 'الصفحة ' + ar(p[0]) : c ? 'الصفحات ' + ar(p[0]) + '–' + ar(p[p.length - 1]) : ar(p.length) + ' صفحات للمراجعة'; }
    if (r.kind === 'ayat') return 'سورة ' + surahName(r.s) + ' ' + ar(r.from) + (r.to > r.from ? '–' + ar(r.to) : '');
    if (r.kind === 'surah') return r.to && r.to !== r.from ? 'من سورة ' + surahName(r.from) + ' إلى سورة ' + surahName(r.to) : 'سورة ' + surahName(r.from);
    if (r.kind === 'juz') return r.to && r.to !== r.from ? 'الأجزاء ' + ar(r.from) + '–' + ar(r.to) : 'الجزء ' + ar(r.from);
    return r.to && r.to !== r.from ? 'الصفحات ' + ar(r.from) + '–' + ar(r.to) : 'الصفحة ' + ar(r.from);
  }
  function rangeSpan(r) {
    const ay = ayatOf(r); if (!ay.length) return '';
    if (r.kind === 'ayat') return ar(ay.length) + ' آيات';
    const a = ay[0], b = ay[ay.length - 1];
    if (r.kind === 'surah' && a.a === 1 && b.a === Q[b.s - 1].length) return ar(buildPages(r).length) + ' صفحة';
    return a.s === b.s ? 'سورة ' + surahName(a.s) + ' ' + ar(a.a) + '–' + ar(b.a) : 'من ' + surahName(a.s) + ' ' + ar(a.a) + ' إلى ' + surahName(b.s) + ' ' + ar(b.a);
  }
  function pageHTML(page, states, extra) {
    let h = '';
    for (const it of page.items) {
      if (it.type === 'sh') h += '<div class="sh">سورة ' + esc(surahName(it.s)) + '</div>';
      else if (it.type === 'bsm') h += '<div class="bsm">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>';
      else if (it.type === 'n') h += '<span class="num" data-s="' + it.s + '" data-a="' + it.a + '">' + ar(it.a) + '</span> ';
      else h += (extra && extra[it.i] ? '<span class="xtra">+</span>' : '') + '<span class="w s' + (states ? states[it.i] : 0) + '" data-i="' + it.i + '" data-a="' + it.a + '">' + esc(it.text) + '</span> ';
    }
    return h;
  }

  /* ---------------- أدوات ---------------- */
  let toastT;
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms || 2600); }
  function openModal(html, mount) { $('sheet').innerHTML = html; $('modal').classList.remove('hidden'); if (mount) mount($('sheet')); }
  function closeModal() { $('modal').classList.add('hidden'); $('sheet').innerHTML = ''; }
  const modalOpen = () => !$('modal').classList.contains('hidden');
  $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
  let tjSid = null; // الجلسة المعروضة الآن (لإعادة تحليل التجويد)
  app.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-tjr]'); if (b && tjSid) TJ.retry(tjSid, +b.dataset.tjr); });
  let BACK = null; // زر الرجوع في أندرويد
  if (NATIVE && CAP.Plugins.App) CAP.Plugins.App.addListener('backButton', () => {
    if (modalOpen()) return closeModal();
    if (BACK) BACK(); else CAP.Plugins.App.exitApp();
  });

  const kidById = (id) => DB.kids.find((k) => k.id === id);
  const avatar = (k, cls) => '<div class="av ' + (cls || '') + '" style="background:' + esc(k ? k.color : '#999') + '">' + esc(k ? k.name.trim().charAt(0) : '؟') + '</div>';
  const unread = () => DB.notes.filter((n) => !n.read).length;
  const needsReview = (s) => s.submitted && !s.noReview && s.pages.some((p) => !p.decision && !p.partial && !p.merged);
  const pendingReviews = () => DB.sessions.filter(needsReview).length;
  const avgScore = (s) => (s.pages.length ? Math.round(s.pages.reduce((a, p) => a + p.summary.score, 0) / s.pages.length) : 0);
  const whenText = (t) => new Date(t).toLocaleString('ar-EG', { weekday: 'long', hour: 'numeric', minute: '2-digit' });

  function asgStatus(a) {
    const pages = buildPages(a.range).map((p) => p.page);
    const map = {};
    DB.sessions.filter((s) => s.assignmentId === a.id && s.submitted).forEach((s) => s.pages.forEach((p) => { if (!p.partial && (!map[p.page] || map[p.page].at <= p.at)) map[p.page] = p; }));
    let approved = 0, pending = 0, redo = 0;
    pages.forEach((pg) => { const r = map[pg]; if (!r) return; if (r.decision === 'approved') approved++; else if (r.decision === 'redo') redo++; else pending++; });
    return { pages, map, total: pages.length, approved, pending, redo, todo: pages.length - approved - pending };
  }
  function ringSVG(parts, size, stroke) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    let off = 0, h = '<svg viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="#efe8d8" stroke-width="' + stroke + '"/>';
    parts.forEach(([v, col]) => { if (v <= 0) return; const len = c * Math.min(1, v); h += '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + len + ' ' + c + '" stroke-dashoffset="' + -off + '"/>'; off += len; });
    return h + '</svg>';
  }
  function streak(kidId) {
    const days = new Set(DB.sessions.filter((s) => s.kidId === kidId && s.submitted).map((s) => new Date(s.startedAt).toDateString()));
    let n = 0; const d = new Date();
    if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
    while (days.has(d.toDateString())) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* ================= الرئيسية ================= */
  function home() {
    stopRecite(); BACK = null;
    const badge = unread() + pendingReviews();
    const kidRows = DB.kids.map((k) => {
      const a = DB.assignments.filter((x) => x.kidId === k.id && !x.archived).sort((x, y) => x.date.localeCompare(y.date)).find((x) => { const st = asgStatus(x); return st.approved < st.total; });
      let line = 'لا يوجد وِرد حاليًا', bar = '';
      if (a) { const st = asgStatus(a); line = a.title + ' · ' + ar(st.approved + st.pending) + ' من ' + ar(st.total) + ' صفحة'; bar = '<div class="mini"><i class="ok" style="width:' + (st.approved / st.total) * 100 + '%"></i><i class="pend" style="width:' + (st.pending / st.total) * 100 + '%"></i></div>'; }
      return '<button class="kidcard" data-k="' + k.id + '">' + avatar(k) + '<div class="grow"><div class="name">' + esc(k.name) + '</div><div class="sub">' + esc(line) + '</div>' + bar + '</div><span class="chev">' + ic('chev') + '</span></button>';
    }).join('');
    app.innerHTML =
      '<div class="hero"><div class="bar">' + LOGO + '<div class="grow"><h1>تسميع</h1><p>راجع وِردك بصوتك، وولي أمرك يتابع</p></div>' +
      '<button class="ibtn" id="pBtn" aria-label="ولي الأمر">' + ic('shield') + (badge ? '<span class="badge">' + ar(badge) + '</span>' : '') + '</button></div></div>' +
      '<div class="wrap"><div class="h2">مَن سيُسمِّع الآن؟</div>' + kidRows +
      '<button class="addcard" id="addKid">' + ic('plus') + 'إضافة ابن أو ابنة</button>' +
      (DB.kids.length ? '' : '<p class="note" style="margin-top:14px">ابدأ بإضافة اسم الطفل، ثم ادخل لوحة ولي الأمر (الزر أعلى الشاشة) لتحديد وِرد المراجعة.</p>') +
      (framed ? '<p class="note warn" style="margin-top:14px">معاينة: التسميع بالصوت والتسجيل يعملان في تطبيق أندرويد أو نسخة الموقع، وليس داخل المعاينة.</p>' : '') + '</div>';
    $('pBtn').onclick = () => withPin(() => parent('review'));
    $('addKid').onclick = () => withPin(() => kidSheet(null, home));
    app.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => kidHome(b.dataset.k)));
  }

  function kidSheet(kid, after) {
    let color = kid ? kid.color : COLORS[DB.kids.length % COLORS.length];
    openModal('<h2>' + (kid ? 'تعديل' : 'إضافة ابن أو ابنة') + '</h2><div class="field"><label>الاسم</label><input id="kn" maxlength="30" placeholder="مثال: أحمد" value="' + esc(kid ? kid.name : '') + '"></div>' +
      '<div class="field"><label>اللون</label><div class="colors">' + COLORS.map((c) => '<button data-c="' + c + '" style="background:' + c + '" aria-label="لون"></button>').join('') + '</div></div>' +
      '<button class="btn block" id="kok">حفظ</button>', (sh) => {
      const mark = () => sh.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === color));
      mark(); sh.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { color = b.dataset.c; mark(); }));
      $('kok').onclick = () => {
        const name = $('kn').value.trim(); if (!name) return toast('اكتب الاسم');
        if (kid) { kid.name = name; kid.color = color; } else DB.kids.push({ id: uid(), name, color });
        save(); closeModal(); after();
      };
    });
  }

  function withPin(fn) {
    if (!DB.pin) return fn();
    let v = '';
    openModal('<h2 style="text-align:center">رمز ولي الأمر</h2><div class="pind" id="dots">' + '<i></i>'.repeat(4) + '</div><div class="pad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((d) => '<button data-d="' + d + '"' + (d === '' ? ' style="visibility:hidden"' : '') + '>' + (d === '⌫' ? d : ar(d)) + '</button>').join('') + '</div>', (sh) => {
      const draw = () => sh.querySelectorAll('#dots i').forEach((d, i) => d.classList.toggle('f', i < v.length));
      sh.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => {
        const d = b.dataset.d; if (d === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += d; draw();
        if (v.length === 4) { if (v === DB.pin) { closeModal(); fn(); } else { toast('الرمز غير صحيح'); v = ''; setTimeout(draw, 150); } }
      }));
    });
  }

  /* ================= الطفل ================= */
  // متطلبات الورد قبل التسميع: استماع وقراءة نظرًا
  function progOf(kind, obj) {
    if (kind === 'asg') return (obj.prog = obj.prog || { listen: 0, read: 0 });
    if (kind === 'prh') { const pr = DB.programs.find((x) => x.hifz === obj), h = pr && nextHifz(pr), key = h ? h.start + ':' + h.end : '-'; if (!obj.prog || obj.prog.key !== key) obj.prog = { key, listen: 0, read: 0 }; return obj.prog; }
    const r = portionOf(obj), key = r.s + ':' + r.from + ':' + r.to;
    if (!obj.prog || obj.prog.key !== key) obj.prog = { key, listen: 0, read: 0 };
    return obj.prog;
  }
  const reqOf = (obj) => ({ listen: obj.reqListen || 0, read: obj.reqRead || 0 });
  const readyToRecite = (kind, obj) => { const p = progOf(kind, obj), q = reqOf(obj); return p.listen >= q.listen && p.read >= q.read; };
  function bump(kind, id, what) {
    const obj = kind === 'asg' ? DB.assignments.find((x) => x.id === id) : kind === 'prh' ? (DB.programs.find((x) => x.id === id) || {}).hifz : DB.plans.find((x) => x.id === id); if (!obj) return;
    const p = progOf(kind, obj); p[what]++; save();
    const q = reqOf(obj), need = what === 'listen' ? q.listen : q.read;
    toast((what === 'listen' ? 'أتممت استماعًا' : 'أتممت قراءة') + ' (' + ar(need ? Math.min(p[what], need) : p[what]) + (need ? ' من ' + ar(need) : '') + ')');
  }
  function stepsHTML(kind, obj, reciteLabel, reciteDone, cont) {
    const p = progOf(kind, obj), q = reqOf(obj), ready = readyToRecite(kind, obj);
    if (kind === 'prh' && !obj.id) { const pr = DB.programs.find((x) => x.hifz === obj); if (pr) Object.defineProperty(obj, 'id', { value: pr.id, enumerable: false, configurable: true }); }
    const row = (done, label, cnt, act) => '<div class="step' + (done ? ' done' : '') + '"><span class="tick">' + (done ? ic('check', ' style="width:16px;height:16px"') : '') + '</span><div class="grow">' + label + (cnt ? ' <span class="sub">' + cnt + '</span>' : '') + '</div>' + (act || '') + '</div>';
    let h = '<div class="steps">';
    if (q.listen) h += row(p.listen >= q.listen, 'استمع للمقطع ' + ar(q.listen) + ' مرات', '(' + ar(Math.min(p.listen, q.listen)) + '/' + ar(q.listen) + ')', '<button class="btn sm soft" data-act="listen" data-kind="' + kind + '" data-id="' + obj.id + '">' + ic('head', ' style="width:18px;height:18px"') + 'استمع</button>');
    if (q.read) h += row(p.read >= q.read, 'اقرأه نظرًا بصوتك ' + ar(q.read) + ' مرات', '(' + ar(Math.min(p.read, q.read)) + '/' + ar(q.read) + ')', '<button class="btn sm soft" data-act="read" data-kind="' + kind + '" data-id="' + obj.id + '">' + ic('eye', ' style="width:18px;height:18px"') + 'اقرأ</button>');
    h += row(reciteDone, reciteLabel, '', reciteDone ? '' : '<button class="btn sm" data-act="recite" data-kind="' + kind + '" data-id="' + obj.id + '"' + (ready || cont ? '' : ' disabled') + '>' + ic('mic', ' style="width:18px;height:18px"') + (cont ? 'أكمل' : 'سمِّع') + '</button>');
    if (cont) h += '<p class="sub" style="margin:6px 0 0">بدأت التسميع، وستكمل من حيث توقفت.</p>';
    if (!ready && !reciteDone && !cont) h += '<p class="sub" style="margin:6px 0 0">يُفتح التسميع بعد إتمام الخطوات السابقة.</p>';
    return h + '</div>';
  }
  function statusIcon(s) {
    if (s.noReview) return '<span class="chip b">قراءة نظرًا</span>';
    if (s.pages.some((p) => p.decision === 'redo')) return '<span class="chip r">' + ic('redo', ' style="width:14px;height:14px"') + 'للإعادة</span>';
    if (s.pages.every((p) => p.decision === 'approved')) return '<span class="chip g">' + ic('check', ' style="width:14px;height:14px"') + 'معتمد</span>';
    return '<span class="chip y">' + ic('check', ' style="width:14px;height:14px"') + 'بانتظار ولي الأمر</span>';
  }

  function kidHome(kidId) {
    stopRecite(); BACK = home;
    const kid = kidById(kidId); if (!kid) return home();
    const ss = DB.sessions.filter((s) => s.kidId === kidId && s.submitted);
    const rec = ss.filter((s) => !s.noReview);
    const week = rec.filter((s) => Date.now() - s.startedAt < 7 * 864e5).reduce((a, s) => a + s.pages.filter((p) => !p.partial).length, 0);
    const recent = rec.slice(-10); const acc = recent.length ? Math.round(recent.reduce((a, s) => a + avgScore(s), 0) / recent.length) : 0;
    const asgs = DB.assignments.filter((a) => a.kidId === kidId && !a.archived).sort((a, b) => a.date.localeCompare(b.date));
    const card = (a) => {
      const st = asgStatus(a), all = st.approved === st.total, submitted = st.todo === 0 && st.redo === 0;
      const pct = Math.round(((st.approved + st.pending) / st.total) * 100);
      return '<div class="card' + (all ? ' doneCard' : '') + '"><div class="asg"><div class="ring">' + ringSVG([[st.approved / st.total, '#17835f'], [st.pending / st.total, '#c39a4a']], 74, 8) + '<b>' + (all ? ic('check', ' style="width:30px;height:30px;color:#17835f"') : ar(pct) + '٪') + '</b></div>' +
        '<div class="grow"><h3>' + esc(a.title) + '</h3><div class="sub">' + esc(a.span || '') + '</div><div class="btns" style="margin-top:6px"><span class="chip">' + (a.date === today() ? 'وِرد اليوم' : esc(a.date)) + '</span><span class="chip">' + 'غيبًا' + '</span>' +
        (all ? '<span class="chip g">' + ic('check', ' style="width:14px;height:14px"') + 'اعتمده ولي الأمر</span>' : submitted ? '<span class="chip y">' + ic('check', ' style="width:14px;height:14px"') + 'أتممته</span>' : st.redo ? '<span class="chip r">' + ar(st.redo) + ' للإعادة</span>' : '') + '</div></div></div>' +
        '<div class="legend"><span><i class="dot" style="background:#17835f"></i>اعتمدها ولي الأمر ' + ar(st.approved) + '</span><span><i class="dot" style="background:#c39a4a"></i>بانتظاره ' + ar(st.pending) + '</span><span>من ' + ar(st.total) + ' صفحة</span></div>' +
        (all ? '' : submitted ? '<p class="note" style="margin:12px 0 0">أحسنت! سلّمت الوِرد كاملًا، وهو الآن عند ولي أمرك.</p>' : stepsHTML('asg', a, (st.approved + st.pending ? 'أكمل التسميع من الحفظ' : 'سمِّعه') + ' (' + ar(st.todo + st.redo) + ' صفحة متبقية)', false, hasPartial('asg:' + a.id))) + '</div>';
    };
    const open = asgs.filter((a) => { const st = asgStatus(a); return st.approved < st.total; }), done = asgs.filter((a) => { const st = asgStatus(a); return st.approved === st.total; });
    const plans = DB.plans.filter((x) => x.kidId === kidId && !x.stopped);
    const progs = DB.programs.filter((x) => x.kidId === kidId && !x.stopped);
    const log = ss.slice().sort((a, b) => b.startedAt - a.startedAt).slice(0, 25).map((x) =>
      '<button class="logrow" data-sv="' + x.id + '"><div class="grow"><b>' + esc(segsText(sessionSegs(x), true)) + '</b><div class="sub">' + esc(whenText(x.startedAt)) + ' · ' + ar(x.pages.length) + ' صفحة' + (x.noReview ? '' : ' · ' + ar(avgScore(x)) + '٪') + '</div></div>' + statusIcon(x) + '</button>').join('');
    app.innerHTML =
      '<div class="hero"><div class="bar"><button class="ibtn" id="back">' + ic('back') + '</button><div class="grow"><p style="margin:0">السلام عليكم</p><h1>' + esc(kid.name) + '</h1></div>' + avatar(kid, 'lg') + '</div>' +
      '<div class="stats"><div class="stat"><b>' + ar(week) + '</b><span>صفحة هذا الأسبوع</span></div><div class="stat"><b>' + ar(streak(kidId)) + '</b><span>أيام متتالية</span></div><div class="stat"><b>' + (acc ? ar(acc) + '٪' : '—') + '</b><span>متوسط الدقة</span></div></div></div>' +
      '<div class="wrap"><div id="nud">' + nudgesHTML(kidNudges(kid)) + '</div>' + (progs.length ? '<div class="h2">ورد اليوم</div>' + progs.sort((a, b) => (a.type === 'hifz' ? -1 : 1)).map((x) => programCard(x, true)).join('') : '') +
      (plans.length || !progs.length ? '<div class="h2">خطة الحفظ</div>' + (plans.map((x) => planCard(x, true)).join('') || '<div class="card empty" style="padding:18px">' + ic('book') + '<div>لا توجد خطة حفظ بعد. يضيفها ولي أمرك من لوحته ← «الحفظ».</div></div>') : '') +
      '<div class="h2">أوراد المراجعة</div>' + (open.map(card).join('') || '<div class="card empty" style="padding:18px">' + ic('list') + '<div>لا يوجد وِرد مراجعة الآن.</div></div>') +
      (done.length ? '<details class="card"><summary>' + ic('check') + 'أوراد منجزة (' + ar(done.length) + ')</summary>' + done.map(card).join('') + '</details>' : '') +
      '<div class="h2">تسميع حر واستماع</div><div class="two"><button class="btn soft" id="free">' + ic('mic') + 'سمِّع سورة</button><button class="btn soft" id="lis">' + ic('head') + 'استمع واحفظ</button></div>' +
      '<div class="h2">سجلّي</div>' + (log ? '<div class="card" style="padding:4px 12px">' + log + '</div>' : '<div class="card empty" style="padding:18px">لم تسمّع شيئًا بعد.</div>') + '</div>';
    $('back').onclick = home;
    bindNudges($('nud'), { listen: () => pickListen(kidId) }, () => kidHome(kidId));
    $('lis').onclick = () => pickListen(kidId);
    $('free').onclick = () => pickSurah((s) => startRecite({ kidId, range: { kind: 'surah', from: s }, title: 'سورة ' + surahName(s), tkey: 'free:' + kidId + ':' + s + ':' + today() }), true);
    app.querySelectorAll('[data-prr]').forEach((b) => (b.onclick = () => { const pr = DB.programs.find((x) => x.id === b.dataset.prr), r = nextRev(pr); if (r) startRecite({ kidId, range: r.range, title: 'مراجعة: ' + rangeTitle(r.range), programId: pr.id, part: 'rev', revWraps: r.wraps, tkey: revKey(pr, r) }); }));
    app.querySelectorAll('[data-prd]').forEach((b) => (b.onclick = () => { const pr = DB.programs.find((x) => x.id === b.dataset.prd), pages = redoPages(pr); if (pages.length) startRecite({ kidId, range: { kind: 'plist', pages }, title: 'إعادة: ' + rangeTitle({ kind: 'plist', pages }), programId: pr.id, part: 'redo', tkey: 'redo:' + pr.id + ':' + pages.join('-') }); }));
    app.querySelectorAll('[data-sv]').forEach((b) => (b.onclick = () => result(DB.sessions.find((x) => x.id === b.dataset.sv), () => kidHome(kidId), true)));
    app.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => {
      const kind = b.dataset.kind, id = b.dataset.id, act = b.dataset.act;
      if (kind === 'prh') {
        const pr = DB.programs.find((x) => x.id === id), h = nextHifz(pr); if (!h) return;
        const title = 'حفظ: ' + rangeTitle(h.range);
        if (act === 'listen') return listen({ range: h.range, title, back: () => kidHome(kidId), onPass: () => bump('prh', id, 'listen') });
        if (act === 'read') return startRecite({ kidId, range: h.range, title: 'قراءة نظرًا: ' + title, purpose: 'read', target: { kind: 'prh', id }, tkey: 'read:' + hifzKey(pr, h) + ':' + progOf('prh', pr.hifz).read });
        return startRecite({ kidId, range: h.range, title, programId: id, part: 'hifz', portionEnd: h.end, tkey: hifzKey(pr, h) });
      }
      const obj = kind === 'asg' ? DB.assignments.find((x) => x.id === id) : DB.plans.find((x) => x.id === id);
      const range = kind === 'asg' ? obj.range : portionOf(obj), title = kind === 'asg' ? obj.title : 'حفظ: ' + rangeTitle(range);
      if (act === 'listen') listen({ range, title, back: () => kidHome(kidId), onPass: () => bump(kind, id, 'listen') });
      else if (act === 'read') startRecite({ kidId, range, title: 'قراءة نظرًا: ' + title, purpose: 'read', target: { kind, id }, tkey: 'read:' + kind + ':' + id + ':' + JSON.stringify(range) + ':' + progOf(kind, obj).read });
      else if (kind === 'plan') recitePlan(kidId, obj);
      else {
        const st = asgStatus(obj);
        const left = buildPages(obj.range).filter((p) => { const r = st.map[p.page]; return !r || r.decision === 'redo'; }).map((p) => p.page);
        startRecite({ kidId, range: obj.range, title: obj.title, assignmentId: obj.id, onlyPages: left, tkey: 'asg:' + obj.id });
      }
    }));
  }

  function pickSurah(cb, noMode) {
    let mode = 'hidden';
    openModal('<h2>اختر السورة</h2><div class="seg" style="margin-bottom:12px' + (noMode ? ';display:none' : '') + '"><button data-m="hidden" class="on">' + ic('eyeOff') + 'من الحفظ</button><button data-m="visible">' + ic('eye') + 'نظرًا</button></div>' +
      '<input id="sq" class="search" placeholder="ابحث باسم السورة"><div class="sl">' +
      NAMES.map((n, i) => '<button data-s="' + (i + 1) + '" data-n="' + esc(E.keyOf(n)) + '"><span class="n">' + ar(i + 1) + '</span>' + esc(n) + '<span class="meta">' + ar(Q[i].length) + ' آية</span></button>').join('') + '</div>', (sh) => {
      sh.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; sh.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b)); }));
      $('sq').oninput = () => { const q = E.keyOf($('sq').value); sh.querySelectorAll('[data-s]').forEach((b) => b.classList.toggle('hidden', !!q && !b.dataset.n.includes(q))); };
      sh.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => { closeModal(); cb(+b.dataset.s, mode); }));
    });
  }

  /* ================= الصوت ================= */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let R = null;
  let natHandles = null;
  const engineOn = () => DB.settings.engine !== 'manual' && (!!Nat || !!SR);
  const framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();

  async function natListeners() {
    if (natHandles || !Nat) return;
    natHandles = [
      await Nat.addListener('partial', (d) => { if (R && R.listening && R.matcher) { R.matcher.feed('n' + R.seg, d.text, false); heard(d.text); } }),
      await Nat.addListener('final', (d) => { if (R && R.listening && R.matcher) { R.matcher.feed('n' + R.seg, d.text, true); heard(d.text); } if (R) R.seg++; }),
      await Nat.addListener('level', (d) => { const m = $('micBtn'); if (m) m.style.setProperty('--lv', d.v); }),
      await Nat.addListener('state', (d) => {
        if (!R) return;
        if (d.status === 'left-app') return leftApp();
        if (d.status === 'silent') { R.silent = true; toast('تنبيه: الجهاز لا يرسل صوتًا للتسجيل', 4000); }
        else if (d.error === 'network') toast('التعرف على الصوت يحتاج اتصالًا بالإنترنت');
        else if (d.error === 'not-allowed') { stopListening(); micHelp('لم يُسمح باستخدام الميكروفون.'); }
        else if (d.error === 'unavailable') { toast('خدمة التعرف على الكلام غير متوفرة على الجهاز، فعّلنا الوضع اليدوي', 4500); R.engine = 'manual'; dock(); }
      }),
    ];
  }
  // خرج الطفل من التطبيق أثناء التسميع
  function leftApp() {
    if (!R || !R.listening) return;
    R.listening = false;
    (R.session.events = R.session.events || []).push({ t: 'left', at: Date.now(), page: R.pages[R.pi].page });
    save();
    if (!Nat) { if (R.rec) { try { R.rec.onend = null; R.rec.abort(); } catch (e) {} R.rec = null; } if (R.recorder && R.recorder.state === 'recording') try { R.recorder.pause(); } catch (e) {} }
    dock();
    R.warn = true;
  }
  function backToApp() {
    if (R && R.warn) { R.warn = false; openModal('<h2>توقف التسميع</h2><p class="note warn">خرجت من التطبيق أثناء التسميع، فتوقف التسجيل وسيرى ولي أمرك ذلك.</p><button class="btn block" id="okW">متابعة</button>', () => { $('okW').onclick = closeModal; }); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) leftApp(); else backToApp(); });
  if (NATIVE && CAP.Plugins.App) CAP.Plugins.App.addListener('appStateChange', (st) => { if (!st.isActive) leftApp(); else backToApp(); });
  const heard = (t) => { if (DB.settings.showHeard && $('heard')) $('heard').textContent = t; };

  function startListening() {
    if (!R || R.listening) return;
    R.listening = true;
    if (Nat) {
      natListeners().then(() => Nat.start({ lang: 'ar-SA', clip: DB.settings.record ? R.curClip : undefined, recognize: R.engine === 'speech' }))
        .catch((e) => { if (!R) return; R.listening = false; dock(); micHelp(String((e && e.message) || e) === 'not-allowed' ? 'لم يُسمح باستخدام الميكروفون.' : 'تعذّر تشغيل الميكروفون.'); });
    } else {
      if (R.engine === 'speech') webRecognition();
      webRecorder();
    }
    dock();
  }
  async function stopListening() {
    if (!R || !R.listening) return;
    R.listening = false;
    dock();
    if (Nat) { try { await Nat.stop(); } catch (e) {} }
    else {
      if (R.rec) { try { R.rec.onend = null; R.rec.abort(); } catch (e) {} R.rec = null; }
      if (R.recorder && R.recorder.state === 'recording') try { R.recorder.pause(); } catch (e) {}
    }
  }
  function webRecognition() {
    const rec = new SR();
    rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    const gen = (R.gen = (R.gen || 0) + 1);
    rec.onresult = (ev) => {
      if (!R || !R.matcher) return;
      for (let i = ev.resultIndex; i < ev.results.length; i++) { const r = ev.results[i]; R.matcher.feed(gen + ':' + i, r[0].transcript, r.isFinal); heard(r[0].transcript); }
    };
    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') { stopListening(); micHelp('لم يُسمح باستخدام الميكروفون.'); }
      else if (ev.error === 'network') toast('التعرف على الصوت يحتاج اتصالًا بالإنترنت');
    };
    rec.onend = () => { if (R && R.listening && R.rec === rec) setTimeout(() => { if (R && R.listening && R.rec === rec) { R.rec = null; try { webRecognition(); } catch (e) {} } }, 120); };
    R.rec = rec;
    try { rec.start(); } catch (e) { toast('تعذّر تشغيل التعرف على الصوت'); }
  }
  async function webRecorder() {
    if (!DB.settings.record || !window.MediaRecorder || !navigator.mediaDevices) return;
    try {
      if (!R.stream) R.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (!R || !R.listening) return;
      if (R.recorder && R.recorder.state === 'paused') return R.recorder.resume();
      if (R.recorder && R.recorder.state === 'recording') return;
      const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
      const mr = new MediaRecorder(R.stream, mime ? { mimeType: mime } : undefined);
      R.chunks = [];
      mr.ondataavailable = (e) => { if (e.data && e.data.size) R.chunks.push(e.data); };
      mr.start(1000); R.recorder = mr;
    } catch (e) { toast('لن يُحفظ تسجيل صوتي: لم يُسمح بالميكروفون'); }
  }
  function micHelp(msg) {
    openModal('<h2>الميكروفون</h2><p class="note warn">' + esc(msg) + '</p><p class="note">' +
      (framed ? 'هذه معاينة داخل Claude ولا تسمح بالميكروفون. التسميع بالصوت يعمل في تطبيق أندرويد.' : NATIVE ? 'افتح إعدادات الجهاز ← التطبيقات ← تسميع ← الأذونات، واسمح بالميكروفون.' : 'افتح الرابط في Chrome أو Safari واسمح بالميكروفون.') +
      ' ويمكنك المتابعة بالوضع اليدوي: يكشف الطفل الكلمات بالضغط، ويستمع ولي الأمر للتسجيل.</p><button class="btn block" id="toManual">المتابعة بالوضع اليدوي</button>', () => {
      $('toManual').onclick = () => { closeModal(); if (R) { R.engine = 'manual'; dock(); } };
    });
  }

  /* ================= شاشة التسميع ================= */
  // نتائج الهدف (ورد/حفظ/مراجعة) عبر كل الجلسات: لكل صفحة آخر نتيجة مكتملة وآخر نتيجة ناقصة
  function targetState(tkey) {
    const done = {}, part = {};
    if (!tkey) return { done, part };
    DB.sessions.filter((x) => x.tkey === tkey).forEach((x) => x.pages.forEach((p) => {
      if (p.merged) return;
      const m = p.partial ? part : done;
      if (!m[p.page] || m[p.page].at <= p.at) m[p.page] = p;
    }));
    for (const pg in part) if (done[pg] && done[pg].at >= part[pg].at) delete part[pg];
    return { done, part };
  }
  const hasPartial = (tkey) => Object.keys(targetState(tkey).part).length > 0;
  function startRecite(o) {
    let pages = buildPages(o.range);
    if (o.onlyPages && o.onlyPages.length) pages = pages.filter((p) => o.onlyPages.includes(p.page));
    const ts = targetState(o.tkey);
    if (o.tkey && !o.onlyPages) pages = pages.filter((p) => !ts.done[p.page]);
    if (!pages.length) return toast('لا توجد صفحات متبقية في هذا الورد');
    stopListen();
    const session = { id: uid(), kidId: o.kidId, tkey: o.tkey || null, programId: o.programId || null, part: o.part || null, portionEnd: o.portionEnd, revWraps: o.revWraps || undefined, purpose: o.purpose || 'recite', target: o.target || null, noReview: o.purpose === 'read' || undefined, planId: o.planId || null, assignmentId: o.assignmentId || null, title: o.title, range: o.range, startedAt: Date.now(), pages: [], submitted: false };
    DB.sessions.push(session); save();
    R = { session, sessionId: session.id, pages, pi: 0, mode: o.purpose === 'read' ? 'visible' : 'hidden', engine: engineOn() ? 'speech' : 'manual', listening: false, kidId: o.kidId, seg: 0, clipSeq: 0, resume: ts.part };
    if (Nat && DB.settings.pin) Nat.pin({ on: true }).catch(() => {});
    BACK = () => finishRecite();
    app.innerHTML =
      '<div class="rc-top"><div class="bar"><button class="ibtn light" id="rcBack">' + ic('back') + '</button><div class="grow"><div class="rc-title" id="rcT"></div><div class="rc-meta" id="rcM"></div></div>' +
      '<button class="ibtn light hidden" id="eye"></button></div><div class="track"><i id="trk"></i></div></div>' +
      '<div class="page"><div class="page-in"><div class="pg-meta"><span id="pgS"></span><span id="pgJ"></span></div><div class="quran" id="quran"></div><div class="pg-num"><span id="pgN"></span></div></div></div>' +
      '<div class="heard" id="heard"></div><div class="spacer"></div><div class="dock" id="dock"></div>';
    $('rcBack').onclick = () => finishRecite();
    loadPage(0);
    $('quran').classList.toggle('show', R.mode === 'visible');
    dock();
    if (R.resumed) toast('نكمل من حيث توقفت', 2200);
    if (!engineOn() && DB.settings.engine !== 'manual') toast('هذا الجهاز لا يدعم التعرف على الصوت، فعّلنا الوضع اليدوي', 4000);
  }
  function dock() {
    if (!R || !$('dock')) return;
    const manual = R.engine === 'manual';
    $('dock').innerHTML =
      '<button class="dk" id="hBtn"><span>' + ic(manual ? 'plus' : 'bulb') + '</span><span>' + (manual ? 'كلمة' : 'تلميح') + '</span></button>' +
      '<div class="micw"><button class="mic' + (R.listening ? ' on' : '') + '" id="micBtn" aria-label="الميكروفون">' + (R.listening ? '<svg viewBox="0 0 24 24">' + P.pause + '</svg>' : ic('mic')) + '</button><div class="mic-st">' +
      (R.listening ? (manual ? 'يُسجَّل صوتك' : 'أسمعك الآن') : R.resumed && !R.matcherTouched ? 'اضغط وأكمل القراءة' : 'اضغط وابدأ القراءة') + '</div></div>' +
      '<button class="dk" id="' + (manual ? 'aBtn' : 'fBtn') + '"><span>' + ic(manual ? 'chev' : 'flag') + '</span><span>' + (manual ? 'آية' : 'توقف') + '</span></button>';
    $('micBtn').onclick = () => (R.listening ? stopListening() : startListening());
    $('hBtn').onclick = () => (manual ? R.matcher.manual(1) : R.matcher.hint());
    if (manual) $('aBtn').onclick = () => R.matcher.manualAyah(R.pages[R.pi].ayahEnd); else $('fBtn').onclick = () => finishRecite();
    if (!R.listening) $('heard').textContent = '';
  }
  function counters() {
    let ok = 0, err = 0;
    R.session.pages.forEach((p) => { ok += p.summary.ok + (p.summary.manual || 0); err += p.summary.skip + (p.summary.wrong || 0) + (p.summary.extra || 0); });
    if (R.matcher) { R.matcher.state.forEach((s) => { if (s === 1 || s === 5) ok++; else if (s === 3 || s === 7) err++; }); for (const k in R.matcher.extra) err += R.matcher.extra[k].length; }
    return { ok, err };
  }
  // نهايات السور داخل الصفحة: كل سورة تُسجَّل في ملف مستقل
  const surahCuts = (page) => page.wordAyah.map((x, i) => (i + 1 < page.wordAyah.length && page.wordAyah[i + 1][0] !== x[0] ? i : -1)).filter((i) => i >= 0);
  function clipLabel(page, from, to) { if (to < from) return ''; return segsText(readSegs({ wordAyah: page.wordAyah.slice(from, to + 1) }, to - from)); }
  // يُنهي ملف التسجيل الحالي (ويبدأ التالي إن طُلب) ويعيد بياناته
  async function cutClip(nextId) {
    if (!R || !DB.settings.record) return null;
    const page = R.pages[R.pi], from = R.clipFrom || 0, to = Math.min(R.matcher.pos, page.words.length) - 1, id = R.curClip;
    let c = null;
    if (Nat) {
      try {
        const r = nextId && R.listening ? await Nat.rotateClip({ clip: nextId }) : await Nat.closeClip();
        if (r && r.path && r.bytes > 3200) c = { path: r.path, ms: r.ms };
      } catch (e) {}
    } else if (R.recorder && R.recorder.state !== 'inactive') {
      const mr = R.recorder, chunks = R.chunks;
      R.recorder = null;
      const ok = await new Promise((res) => { mr.onstop = () => { const b = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); if (b.size) audioDB.put(id, b).then(() => res(true)); else res(false); }; try { mr.stop(); } catch (e) { res(false); } });
      if (ok) c = { key: id };
    }
    if (!R) return c;
    if (nextId) { R.curClip = nextId; if (!Nat && R.listening) webRecorder(); }
    R.clipFrom = to + 1;
    if (c) c.label = clipLabel(page, from, to);
    return c;
  }
  const nextClipId = (page) => R.sessionId + '_' + page + '_' + ++R.clipSeq;
  function loadPage(pi) {
    R.pi = pi;
    const page = R.pages[pi], q = $('quran');
    q.innerHTML = pageHTML(page, null);
    $('rcT').textContent = segsText(page.segs, true);
    $('pgS').textContent = page.segs.map((g) => 'سورة ' + surahName(g.s)).join(' · ');
    $('pgJ').textContent = 'الجزء ' + ar(page.juz);
    $('pgN').textContent = ar(page.page);
    const spans = q.querySelectorAll('.w');
    const prev = R.matcher;
    const meta = () => {
      const c = counters();
      $('rcM').innerHTML = 'صفحة ' + ar(pi + 1) + ' من ' + ar(R.pages.length) + ' &nbsp;<span class="chip g">' + ic('check', ' style="width:14px;height:14px"') + ar(c.ok) + '</span>' + (c.err ? ' <span class="chip r">' + ar(c.err) + ' خطأ</span>' : '');
      $('trk').style.width = ((pi + R.matcher.pos / page.words.length) / R.pages.length) * 100 + '%';
    };
    const cuts = surahCuts(page);
    const cur = () => {
      spans.forEach((s) => s.classList.remove('cur'));
      const c = spans[R.matcher.pos];
      if (c) { c.classList.add('cur'); const r = c.getBoundingClientRect(); if (r.bottom > innerHeight - 200 || r.top < 110) scrollBy({ top: r.top - innerHeight / 3, behavior: 'smooth' }); }
      meta();
      // انتهت سورة داخل الصفحة: نغلق ملفها ونبدأ ملف السورة التالية
      const k = cuts.find((i) => i >= (R.clipFrom || 0) && R.matcher.pos > i);
      if (k != null && !R.matcher.done && !R.cutting) { R.cutting = true; cutClip(nextClipId(page.page)).then((cl) => { if (R) { if (cl) R.pageClips.push(cl); R.cutting = false; } }); }
    };
    R.matcher = new E.Matcher(page.words, page.keys, {
      onChange: (i, st) => { const el = spans[i]; if (!el) return; R.matcherTouched = true; if (st === 'doubt-pending') return el.classList.add('dp'); el.className = 'w s' + st; cur(); },
      onDone: () => pageDone(),
    });
    if (prev) R.matcher.consumed = Object.assign({}, prev.consumed);
    R.pageClips = []; R.clipFrom = 0; R.curClip = nextClipId(page.page); R.prevPart = null;
    // إكمال صفحة بدأها في جلسة سابقة
    const pp = R.resume && R.resume[page.page];
    if (pp && pp.states && pp.pos) {
      R.prevPart = pp; R.resumed = true;
      R.matcher.state = pp.states.slice(); R.matcher.pos = pp.pos; R.matcher.heard = Object.assign({}, pp.heard || {}); R.matcher.extra = Object.assign({}, pp.extra || {});
      R.matcher.state.forEach((st, i) => { if (spans[i]) spans[i].className = 'w s' + st; });
      R.clipFrom = pp.pos;
    }
    cur();
    scrollTo({ top: 0 });
  }
  function pageResult(partial) {
    const page = R.pages[R.pi];
    const upto = partial ? R.matcher.pos - 1 : page.words.length - 1;
    const r = { page: page.page, at: Date.now(), pos: R.matcher.pos, states: R.matcher.state.slice(), heard: Object.assign({}, R.matcher.heard), extra: Object.assign({}, R.matcher.extra), summary: R.matcher.summary(), engine: R.engine, segs: readSegs(page, upto) };
    if (partial) r.partial = true;
    return r;
  }
  // يجمع ملفات الصفحة (من الجلسات السابقة ومن هذه الجلسة) في النتيجة
  function attachClips(res) {
    const prev = R.prevPart ? clipsOf(R.prevPart) : [];
    const all = prev.concat(R.pageClips.filter(Boolean));
    if (all.length) res.clips = all;
    else res.noAudio = !DB.settings.record ? 'التسجيل مقفول' : R.silent ? 'الجهاز لم يرسل صوتًا' : 'التسجيل فارغ';
    if (R.prevPart) { R.prevPart.merged = true; R.prevPart.decision = R.prevPart.decision || 'merged'; res.resumed = true; }
  }
  async function pageDone() {
    if (!R || R.busy) return; R.busy = true;
    while (R && R.cutting) await new Promise((r) => setTimeout(r, 50));
    const res = pageResult(false);
    const next = R.pi + 1 < R.pages.length ? R.pages[R.pi + 1].page : null;
    const cl = await cutClip(next != null ? R.sessionId + '_' + next + '_' + (R.clipSeq + 1) : null);
    if (!R) return;
    if (next != null) R.clipSeq++;
    R.pageClips.push(cl);
    attachClips(res);
    R.session.pages.push(res); save();
    if (res.clips) TJ.enqueue(R.sessionId, res.page);
    if (next != null) {
      toast(res.summary.score >= 90 ? 'ما شاء الله! ننتقل للصفحة التالية' : 'انتهت الصفحة، ننتقل للتالية', 1500);
      const keep = R.curClip;
      setTimeout(() => { if (!R) return; loadPage(R.pi + 1); R.curClip = keep; R.busy = false; }, 700);
    } else { R.busy = false; finishRecite(true); }
  }
  async function finishRecite(allDone) {
    if (!R) return home();
    if (R.busy) return;
    R.busy = true;
    while (R.cutting) await new Promise((r) => setTimeout(r, 50));
    const sess = R.session, kidId = R.kidId;
    const resumedNoNew = R.prevPart && R.matcher.pos === R.prevPart.pos;
    const partial = !allDone && R.matcher && R.matcher.pos > 0 && !R.matcher.done && !resumedNoNew;
    if (R.listening) { R.listening = false; if (Nat) { try { await Nat.stop(); } catch (e) {} } else if (R.rec) { try { R.rec.onend = null; R.rec.abort(); } catch (e) {} } }
    if (partial) { const res = pageResult(true); R.pageClips.push(await cutClip(null)); attachClips(res); sess.pages.push(res); if (res.clips) TJ.enqueue(sess.id, res.page); }
    else if (!allDone) await cutClip(null);
    stopRecite();
    if (!sess.pages.length) { DB.sessions = DB.sessions.filter((s) => s.id !== sess.id); save(); return kidHome(kidId); }
    sess.endedAt = Date.now(); sess.submitted = true;
    targetDone(sess);
    const kid = kidById(kidId);
    const text = (kid ? kid.name : 'الطفل') + (sess.purpose === 'read' ? ' قرأ نظرًا ' : ' سمّع ') + segsText(sessionSegs(sess), true) + ' · ' + ar(sess.pages.length) + ' صفحة' + (sess.pages.some((p) => p.partial) ? ' (سيكمل لاحقًا)' : '') + ' · الدقة ' + ar(avgScore(sess)) + '٪';
    DB.notes.unshift({ id: uid(), sessionId: sess.id, text, at: Date.now(), read: false });
    DB.notes = DB.notes.slice(0, 200);
    save();
    try { if ('Notification' in window && Notification.permission === 'granted') new Notification('تسميع', { body: text }); } catch (e) {}
    result(sess);
  }
  // اكتمل الهدف عبر جلسة أو أكثر؟
  function targetDone(sess) {
    if (!sess.tkey) return;
    const ts = targetState(sess.tkey), all = buildPages(sess.range).every((p) => ts.done[p.page]);
    if (!all || DB.sessions.some((x) => x.tkey === sess.tkey && x.tkeyDone)) return;
    sess.tkeyDone = true;
    if (sess.programId) programAdvance(sess);
    if (sess.purpose === 'read' && sess.target) bump(sess.target.kind, sess.target.id, 'read');
  }
  function stopRecite() {
    stopListen(); TJ.clear();
    if (!R) return;
    const r = R; R = null;
    if (Nat) { Nat.stop().then(() => Nat.closeClip()).catch(() => {}); if (DB.settings.pin) Nat.pin({ on: false }).catch(() => {}); }
    if (r.rec) { try { r.rec.onend = null; r.rec.abort(); } catch (e) {} }
    if (r.recorder) { try { r.recorder.stop(); } catch (e) {} }
    if (r.stream) r.stream.getTracks().forEach((t) => t.stop());
  }

  /* ================= النتيجة ================= */
  function chips(sm) {
    let h = '';
    if (sm.wrong) h += '<span class="chip r">قرأها خطأ ' + ar(sm.wrong) + '</span>';
    if (sm.skip) h += '<span class="chip r">متروكة ' + ar(sm.skip) + '</span>';
    if (sm.extra) h += '<span class="chip r">زيادة ' + ar(sm.extra) + '</span>';
    if (sm.doubt) h += '<span class="chip o">تعثّر ' + ar(sm.doubt) + '</span>';
    if (sm.hint) h += '<span class="chip b">تلميح ' + ar(sm.hint) + '</span>';
    if (sm.manual) h += '<span class="chip">يدوي ' + ar(sm.manual) + '</span>';
    if (sm.unread) h += '<span class="chip y">لم تُقرأ ' + ar(sm.unread) + '</span>';
    if (sm.parentErr) h += '<span class="chip r">خطأ حدده ولي الأمر ' + ar(sm.parentErr) + '</span>';
    return h || '<span class="chip g">بدون أخطاء</span>';
  }
  function result(sess, back, fromLog) {
    if (!sess) return;
    const goBack = back || (() => kidHome(sess.kidId));
    BACK = goBack;
    const avg = avgScore(sess), stars = avg >= 95 ? 3 : avg >= 85 ? 2 : avg >= 70 ? 1 : 0;
    app.innerHTML =
      '<div class="hero" style="text-align:center;padding-bottom:26px">' + (fromLog ? '<div class="bar"><button class="ibtn" id="rb">' + ic('back') + '</button><div class="grow"></div>' + statusIcon(sess) + '</div>' : '') + '<h1>' + (sess.noReview ? 'قراءة نظرًا' : stars >= 2 ? 'ما شاء الله، أحسنت!' : stars ? 'جيد، واصل المراجعة' : 'تحتاج مراجعة أكثر') + '</h1><p>' + esc(segsText(sessionSegs(sess), true)) + (fromLog ? ' · ' + esc(whenText(sess.startedAt)) : '') + '</p></div>' +
      '<div class="wrap" style="text-align:center"><div class="score">' + ringSVG([[avg / 100, avg >= 85 ? '#17835f' : avg >= 70 ? '#c39a4a' : '#c53a2f']], 168, 14) + '<div><b>' + ar(avg) + '٪</b><span class="sub">الدقة</span></div></div>' +
      '<div class="stars">' + [1, 2, 3].map((i) => '<svg viewBox="0 0 24 24" fill="' + (i <= stars ? '#c39a4a' : '#e8e0cc') + '">' + P.star + '</svg>').join('') + '</div>' +
      (fromLog ? '' : '<p class="note" style="text-align:right;margin-top:14px">' + (sess.noReview ? 'سُجّلت قراءتك، وتظهر في سجلّك وعند ولي أمرك.' : 'وصلت المراجعة لولي الأمر ليستمع إليها ويعتمدها.') + '</p>') + '</div><div class="wrap" style="padding-top:4px">' +
      sess.pages.map((p) => '<div class="card"><div class="pr"><div class="pn">' + ar(p.page) + '</div><div class="grow"><div style="font-weight:700">' + esc(segsText(p.segs)) + (p.partial ? ' <span class="chip y">لم تكتمل</span>' : '') + '</div><div class="btns" style="margin-top:6px">' + chips(p.summary) + '</div></div><div class="ps">' + ar(p.summary.score) + '٪</div></div><div data-tj="' + p.page + '">' + tjBlock(p, buildPages(sess.range).find((x) => x.page === p.page), false) + '</div></div>').join('') +
      '<button class="btn block" id="done" style="margin-top:8px">' + (fromLog ? 'رجوع' : 'تم') + '</button></div>';
    sess.pages.forEach((p) => { if (!p.tj && !p.tjBusy && hasAudio(p)) TJ.enqueue(sess.id, p.page); });
    $('done').onclick = goBack; if ($('rb')) $('rb').onclick = goBack;
    tjSid = sess.id;
    TJ.clear(); TJ.on((sid, page) => { if (sid !== sess.id) return; const el = app.querySelector('[data-tj="' + page + '"]'); const p = sess.pages.find((x) => x.page === page); if (el && p) el.innerHTML = tjBlock(p, buildPages(sess.range).find((x) => x.page === page), false); });
  }

  /* ================= تصحيح التجويد (في الخلفية) ================= */
  // تقرير التجويد للأحكام فقط: المدود والغنة والإخفاء والإقلاب والإدغام والقلقلة والإطباق
  const TAJ_RULE = (r) => /Madd/.test(r) || ['ikhfa', 'iqlab', 'idgham', 'idgham_ghunnah', 'ghunnah', 'qalqalah', 'itbaq'].includes(r);
  const TJ = (() => {
    let worker = null, seq = 0, busy = false, failed = false;
    const pending = {}, q = [];
    const listeners = new Set();
    function w() {
      if (worker) return worker;
      worker = new Worker('tajweed-worker.js');
      worker.onmessage = (e) => { const p = pending[e.data.id]; delete pending[e.data.id]; if (p) (e.data.ok ? p.res(e.data.r) : p.rej(new Error(e.data.error))); };
      worker.onerror = (ev) => { failed = String((ev && ev.message) || 'worker'); Object.values(pending).forEach((p) => p.rej(new Error(failed))); };
      return worker;
    }
    const run = (x, ayat) => new Promise((res, rej) => { const id = ++seq; pending[id] = { res, rej }; w().postMessage({ id, x, ayat }, [x.buffer]); });
    async function clipBuf(sess, p, c) {
      if (c.path) { const r = await fetch(fileSrc(c.path)); return r.ok ? r.arrayBuffer() : null; }
      const b = await audioDB.get(c.key || sess.id + ':' + p.page); return b ? b.arrayBuffer() : null;
    }
    // يلحم ملفات الصفحة صوتيًا (بفاصل صمت قصير) لتحليل التجويد مرة واحدة
    async function samplesOf(sess, p) {
      const parts = [];
      for (const c of clipsOf(p)) { const b = await clipBuf(sess, p, c); if (b) parts.push(await window.Tajweed.decode(b)); }
      if (!parts.length) return null;
      const gap = 4800, n = parts.reduce((a, x) => a + x.length, 0) + gap * (parts.length - 1), out = new Float32Array(n);
      let o = 0; parts.forEach((x) => { out.set(x, o); o += x.length + gap; });
      return out;
    }
    async function analyze(sid, page) {
      const s = DB.sessions.find((x) => x.id === sid); if (!s) return;
      const p = s.pages.find((x) => x.page === page && !x.tj); if (!p || !DB.settings.tajweed || p.audioDeleted) return;
      if (!hasAudio(p)) return;
      p.tjBusy = true; listeners.forEach((f) => f(sid, page));
      try {
        const x = await samplesOf(s, p); if (!x) throw new Error('لم يُعثر على التسجيل');
        const pg = buildPages(s.range).find((y) => y.page === p.page); if (!pg) return;
        const idx = {}, cnt = {}, ayat = [], seenA = {};
        pg.wordAyah.forEach(([sa, aa], i) => { const k = sa + ':' + aa; cnt[k] = (cnt[k] || 0); idx[k + ':' + cnt[k]] = i; cnt[k]++; if (p.states[i] !== 0 && !seenA[k]) { seenA[k] = 1; ayat.push({ s: sa, a: aa }); } });
        if (!ayat.length) return;
        const r = await run(x, ayat);
        const notes = [];
        r.notes.forEach((n) => { const wi = idx[n.s + ':' + n.a + ':' + n.i]; if (wi == null || !TAJ_RULE(n.rule) || [0, 3, 7].includes(p.states[wi])) return; notes.push({ w: wi, rule: n.rule, sev: n.sev, soft: n.soft, msg: n.msg }); });
        p.tj = { notes, sim: Math.round(r.sim * 100), at: Date.now() };
      } catch (e) { p.tj = { err: String(e.message || e), notes: [] }; }
      finally { delete p.tjBusy; save(); listeners.forEach((f) => f(sid, page)); }
    }
    async function pump() { if (busy || failed) return; const it = q.shift(); if (!it) return; busy = true; try { await analyze(it[0], it[1]); } catch (e) {} busy = false; pump(); }
    return {
      enqueue(sid, page) { if (!DB.settings.tajweed || framed) return; q.push([sid, page]); pump(); },
      on(f) { listeners.add(f); return () => listeners.delete(f); },
      clear() { listeners.clear(); },
      dead: () => !!failed || framed || !window.Worker,
      why: () => (failed ? String(failed) : !window.Worker ? 'no-worker' : ''),
      retry(sid, page) { failed = false; const s2 = DB.sessions.find((x) => x.id === sid); const p2 = s2 && s2.pages.find((x) => x.page === page); if (p2) { delete p2.tj; save(); } this.enqueue(sid, page); },
      async selfTest() { failed = false; const t0 = Date.now(); const x = new Float32Array(16000 * 3); const r = await run(x, [{ s: 112, a: 1 }]); return { ms: Date.now() - t0, ok: !!r }; },
      hard: (p) => (p.tj && p.tj.notes ? p.tj.notes.filter((n) => !n.soft) : []),
      soft: (p) => (p.tj && p.tj.notes ? p.tj.notes.filter((n) => n.soft) : []),
    };
  })();
  function tjBlock(p, pg, forParent) {
    if (!DB.settings.tajweed || framed) return '';
    if (!p.tj && p.audioDeleted) return '';
    if (!p.tj && !hasAudio(p)) return '<div class="tjb muted">لا يوجد تسجيل صوتي لهذه الصفحة' + (p.noAudio ? ' (' + esc(p.noAudio) + ')' : '') + '، فلا يمكن تحليل التجويد. تأكد أن «تسجيل صوت الطفل» مفعّل في الإعدادات.</div>';
    if (!p.tj && TJ.dead()) return '<div class="tjb muted">تعذّر تشغيل محلل التجويد على هذا الجهاز (' + esc(TJ.why()) + ').</div>';
    if (p.tjBusy || (!p.tj && hasAudio(p))) return '<div class="tjb"><span class="spin"></span>جارٍ تحليل التجويد…</div>';
    if (!p.tj) return '';
    if (p.tj.err) return '<div class="tjb muted">تعذّر تحليل التجويد لهذه الصفحة (' + esc(p.tj.err) + ') <button class="lnk" style="color:var(--green)" data-tjr="' + p.page + '">إعادة المحاولة</button></div>';
    if (p.tj.sim < 55) return '<div class="tjb muted">التسجيل غير واضح بما يكفي لتحليل التجويد</div>';
    const hard = TJ.hard(p), soft = forParent && DB.settings.tjSoft ? TJ.soft(p) : [];
    if (!hard.length && !soft.length) return '<div class="tjb ok">' + ic('check', ' style="width:16px;height:16px"') + 'لا ملاحظات في التجويد</div>';
    const line = (n) => '<li' + (n.soft ? ' class="soft"' : '') + '><b class="quran">' + esc(pg ? pg.words[n.w] : '') + '</b> ' + esc(n.msg) + (n.soft ? ' <span class="chip">محتملة</span>' : '') + '</li>';
    return '<div class="tjb"><div class="tjh">ملاحظات التجويد (' + ar(hard.length) + (soft.length ? ' + ' + ar(soft.length) + ' محتملة' : '') + ')</div><ul class="tjl">' + hard.concat(soft).map(line).join('') + '</ul></div>';
  }

  /* ================= الحفظ: خطة واستماع ================= */
  const RECITERS = [
    { id: 'Minshawy_Murattal_128kbps', name: 'المنشاوي (مرتل)' },
    { id: 'Minshawy_Mujawwad_192kbps', name: 'المنشاوي (مجود)' },
    { id: 'Husary_Muallim_128kbps', name: 'الحصري (المصحف المعلم)' },
    { id: 'Husary_128kbps', name: 'الحصري (مرتل)' },
    { id: 'Husary_128kbps_Mujawwad', name: 'الحصري (مجود)' },
    { id: 'Abdul_Basit_Murattal_192kbps', name: 'عبد الباسط (مرتل)' },
    { id: 'Abdul_Basit_Mujawwad_128kbps', name: 'عبد الباسط (مجود)' },
    { id: 'mahmoud_ali_al_banna_32kbps', name: 'محمود علي البنا' },
  ];
  const pad3 = (n) => String(n).padStart(3, '0');
  const ayahUrl = (rid, s, a) => 'https://everyayah.com/data/' + rid + '/' + pad3(s) + pad3(a) + '.mp3';
  const surahLen = (s) => Q[s - 1].length;
  function portionOf(pl) { return { kind: 'ayat', s: pl.s, from: pl.a, to: Math.min(surahLen(pl.s), pl.a + pl.per - 1) }; }
  // بعد اعتماد كل صفحات جلسة حفظ: ننتقل للمقدار التالي
  function planProgress(sess) {
    if (!sess.planId) return;
    const pl = DB.plans.find((x) => x.id === sess.planId); if (!pl || pl.done) return;
    const r = sess.range; if (r.s !== pl.s || r.from !== pl.a) return;
    const ts = targetState(sess.tkey);
    if (!buildPages(r).every((p) => ts.done[p.page] && ts.done[p.page].decision === 'approved')) return;
    pl.history = (pl.history || []).concat([{ s: r.s, from: r.from, to: r.to, at: Date.now() }]);
    if (r.to < surahLen(r.s)) pl.a = r.to + 1;
    else { const ns = pl.dir === 'back' ? r.s - 1 : r.s + 1; if (ns < 1 || ns > 114) pl.done = true; else { pl.s = ns; pl.a = 1; } }
  }
  const memorized = (pl) => (pl.history || []).reduce((a, h) => a + h.to - h.from + 1, 0);

  let L = null; // مشغل الاستماع
  function listen(o) {
    stopRecite(); stopListen();
    const ay = ayatOf(o.range); if (!ay.length) return;
    const st = Object.assign({ rid: RECITERS[0].id, speed: 1, repA: 3, repR: 1 }, DB.listen || {});
    L = { o, ay, i: 0, rep: 1, rangeRep: 1, playing: false, audio: new Audio(), st };
    L.audio.preload = 'auto';
    BACK = () => { stopListen(); o.back(); };
    app.innerHTML =
      '<div class="rc-top"><div class="bar"><button class="ibtn light" id="lBack">' + ic('back') + '</button><div class="grow"><div class="rc-title">' + esc(o.title) + '</div><div class="rc-meta" id="lM"></div></div></div><div class="track"><i id="ltrk"></i></div></div>' +
      '<div class="page"><div class="page-in"><div class="pg-meta"><span id="pgS"></span><span id="pgJ"></span></div><div class="quran show" id="quran"></div><div class="pg-num"><span id="pgN"></span></div></div></div>' +
      '<div class="lctl"><div class="field"><label>القارئ</label><select id="rid">' + RECITERS.map((r) => '<option value="' + r.id + '"' + (r.id === st.rid ? ' selected' : '') + '>' + esc(r.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>السرعة</label><div class="seg" id="spd">' + [0.5, 0.75, 1, 1.25, 1.5].map((v) => '<button data-v="' + v + '">' + ar(v) + '×</button>').join('') + '</div></div>' +
      '<div class="field"><label>تكرار كل آية</label><div class="seg" id="ra">' + [1, 3, 5, 10, 0].map((v) => '<button data-v="' + v + '">' + (v ? ar(v) : '∞') + '</button>').join('') + '</div></div>' +
      '<div class="field"><label>تكرار المقطع كله</label><div class="seg" id="rr">' + [1, 2, 3, 0].map((v) => '<button data-v="' + v + '">' + (v ? ar(v) : '∞') + '</button>').join('') + '</div></div>' +
      (o.recite ? '<button class="btn soft block" id="goRec">' + ic('mic') + 'جاهز؟ سمِّع الآن</button>' : '') + '</div>' +
      '<div class="spacer"></div><div class="dock"><button class="dk" id="lPrev"><span>' + ic('back') + '</span><span>السابقة</span></button><div class="micw"><button class="mic" id="lPlay"></button><div class="mic-st" id="lSt"></div></div><button class="dk" id="lNext"><span>' + ic('chev') + '</span><span>التالية</span></button></div>';
    $('lBack').onclick = BACK;
    const segs = (id, key) => { const el = $(id); const mark = () => el.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.v === L.st[key])); mark();
      el.querySelectorAll('button').forEach((b) => (b.onclick = () => { L.st[key] = +b.dataset.v; DB.listen = L.st; save(); mark(); if (key === 'speed') L.audio.playbackRate = L.st.speed; lmeta(); })); };
    segs('spd', 'speed'); segs('ra', 'repA'); segs('rr', 'repR');
    $('rid').onchange = () => { L.st.rid = $('rid').value; DB.listen = L.st; save(); if (L.playing) playAyah(); };
    $('lPlay').onclick = () => (L.playing ? pauseL() : playAyah());
    $('lPrev').onclick = () => { L.i = Math.max(0, L.i - 1); L.rep = 1; playAyah(); };
    $('lNext').onclick = () => { L.i = Math.min(L.ay.length - 1, L.i + 1); L.rep = 1; playAyah(); };
    if ($('goRec')) $('goRec').onclick = () => { stopListen(); o.recite(); };
    L.audio.onended = () => {
      if (!L) return;
      if (L.bsm) { L.bsm = false; return playAyah(true); }
      if (!L.st.repA || L.rep < L.st.repA) { L.rep++; return playAyah(true); }
      L.rep = 1;
      if (L.i + 1 < L.ay.length) { L.i++; return playAyah(); }
      if (L.o.onPass) L.o.onPass();
      if (!L.st.repR || L.rangeRep < L.st.repR) { L.rangeRep++; L.i = 0; return playAyah(); }
      L.i = 0; L.rangeRep = 1; pauseL(); toast('انتهى الاستماع، بارك الله فيك');
    };
    L.audio.onerror = () => { if (L && L.playing) { pauseL(); toast('تعذّر تشغيل التلاوة. تأكد من الاتصال بالإنترنت'); } };
    showAyah(); lbtn();
  }
  function lmeta() {
    if (!L || !$('lM')) return;
    const a = L.ay[L.i];
    $('lM').textContent = 'آية ' + ar(a.a) + ' · ' + ar(L.i + 1) + ' من ' + ar(L.ay.length) + (L.st.repA !== 1 ? ' · التكرار ' + ar(L.rep) + (L.st.repA ? '/' + ar(L.st.repA) : '') : '');
    $('ltrk').style.width = ((L.i + 1) / L.ay.length) * 100 + '%';
  }
  function showAyah() {
    const a = L.ay[L.i];
    if (L.page !== a.pg) {
      L.page = a.pg;
      const pg = buildPages({ kind: 'pages', from: a.pg, to: a.pg })[0];
      $('quran').innerHTML = pageHTML(pg, null);
      $('pgS').textContent = pg.segs.map((g) => 'سورة ' + surahName(g.s)).join(' · ');
      $('pgJ').textContent = 'الجزء ' + ar(pg.juz); $('pgN').textContent = ar(pg.page);
      $('quran').querySelectorAll('.w,.num').forEach((w) => (w.onclick = () => { const s2 = +(w.dataset.s || pg.wordAyah[+w.dataset.i][0]), a2 = +w.dataset.a; const k = L.ay.findIndex((x) => x.s === s2 && x.a === a2); if (k >= 0) { L.i = k; L.rep = 1; playAyah(); } }));
    }
    $('quran').querySelectorAll('.hl').forEach((x) => x.classList.remove('hl'));
    const pg = buildPages({ kind: 'pages', from: a.pg, to: a.pg })[0];
    let first = null;
    $('quran').querySelectorAll('.w').forEach((w) => { const [s2, a2] = pg.wordAyah[+w.dataset.i]; if (s2 === a.s && a2 === a.a) { w.classList.add('hl'); first = first || w; } });
    $('quran').querySelectorAll('.num').forEach((n) => { if (+n.dataset.s === a.s && +n.dataset.a === a.a) n.classList.add('hl'); });
    if (first) { const r = first.getBoundingClientRect(); if (r.top < 110 || r.bottom > innerHeight - 220) scrollBy({ top: r.top - innerHeight / 3, behavior: 'smooth' }); }
    lmeta();
  }
  function playAyah(same) {
    if (!L) return;
    const a = L.ay[L.i];
    if (!same) showAyah(); else lmeta();
    const bsm = !same && a.a === 1 && a.s !== 1 && a.s !== 9 && !L.bsmDone;
    L.bsm = bsm; if (bsm) L.bsmDone = true;
    if (a.a !== 1) L.bsmDone = false;
    L.audio.src = bsm ? ayahUrl(L.st.rid, 1, 1) : ayahUrl(L.st.rid, a.s, a.a);
    L.audio.playbackRate = L.st.speed;
    L.playing = true; lbtn();
    L.audio.play().catch(() => { pauseL(); toast('تعذّر تشغيل التلاوة'); });
  }
  function pauseL() { if (!L) return; L.playing = false; try { L.audio.pause(); } catch (e) {} lbtn(); }
  function lbtn() { if (!L || !$('lPlay')) return; $('lPlay').innerHTML = L.playing ? '<svg viewBox="0 0 24 24">' + P.pause + '</svg>' : '<svg class="i" viewBox="0 0 24 24" style="width:34px;height:34px"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'; $('lSt').textContent = L.playing ? 'يُتلى الآن' : 'استمع'; }
  function stopListen() { if (!L) return; try { L.audio.pause(); L.audio.src = ''; } catch (e) {} L = null; }

  function planCard(pl, forKid) {
    const kid = kidById(pl.kidId);
    if (pl.done) return '<div class="card"><h3>خطة الحفظ</h3><p class="sub">أتمّ الخطة، بارك الله فيه. حفظ ' + ar(memorized(pl)) + ' آية.</p></div>';
    const r = portionOf(pl);
    const pend = DB.sessions.some((x) => x.planId === pl.id && x.submitted && x.range.from === r.from && x.range.s === r.s && x.pages.some((p) => !p.decision));
    return '<div class="card plan"><div class="row"><div class="grow"><div class="sub">' + (forKid ? 'حفظ اليوم' : esc(kid ? kid.name : '') + ' · ' + ar(pl.per) + ' آيات يوميًا') + '</div><h3>' + esc(rangeTitle(r)) + '</h3></div><div class="chip g">حفظ ' + ar(memorized(pl)) + ' آية</div></div>' +
      (forKid ? (pend ? '<p class="note" style="margin:12px 0 0">' + ic('check', ' style="width:16px;height:16px;vertical-align:-3px"') + ' سمّعت حفظ اليوم، وهو الآن عند ولي أمرك.</p>' : stepsHTML('plan', pl, 'سمِّعه من الحفظ', false))
        : '<div class="sub" style="margin-top:6px">' + (pl.reqListen ? 'استماع ' + ar(pl.reqListen) + ' · ' : '') + (pl.reqRead ? 'قراءة نظرًا ' + ar(pl.reqRead) + ' · ' : '') + (pl.dir === 'back' ? 'من الناس صعودًا' : 'للأمام') + '</div><div class="btns" style="margin-top:10px"><button class="btn sm line" data-pdel="' + pl.id + '">إيقاف الخطة</button></div>') + '</div>';
  }
  function recitePlan(kidId, pl) {
    const r = portionOf(pl);
    startRecite({ kidId, range: r, title: 'حفظ: ' + rangeTitle(r), planId: pl.id, tkey: 'plan:' + pl.id + ':' + r.s + ':' + r.from });
  }
  function newPlan() {
    const sOpts = NAMES.map((n, i) => '<option value="' + (i + 1) + '">' + ar(i + 1) + ' – ' + esc(n) + '</option>').join('');
    let dir = 'fwd';
    openModal('<h2>خطة حفظ جديدة</h2><div class="field"><label>الابن</label><select id="pK">' + DB.kids.map((k) => '<option value="' + k.id + '">' + esc(k.name) + '</option>').join('') + '</select></div>' +
      '<div class="two"><div class="field"><label>يبدأ من سورة</label><select id="pS">' + sOpts + '</select></div><div class="field"><label>من آية</label><input type="number" id="pA" min="1" value="1"></div></div>' +
      '<div class="field"><label>مقدار الحفظ اليومي (آيات)</label><div class="seg" id="pPer">' + [2, 3, 5, 7, 10, 15].map((v) => '<button data-v="' + v + '"' + (v === 5 ? ' class="on"' : '') + '>' + ar(v) + '</button>').join('') + '</div></div>' +
      reqFields(3, 3) + '<div class="field"><label>بعد إتمام السورة</label><div class="seg" id="pDir"><button data-v="fwd" class="on">السورة التالية</button><button data-v="back">السورة السابقة (من الناس صعودًا)</button></div></div>' +
      '<button class="btn block" id="pOk">حفظ الخطة</button>', (sh) => {
      let per = 5; const rq = { rqL: 3, rqR: 3 }; bindReq(sh, rq);
      sh.querySelectorAll('#pPer button').forEach((b) => (b.onclick = () => { per = +b.dataset.v; sh.querySelectorAll('#pPer button').forEach((x) => x.classList.toggle('on', x === b)); }));
      sh.querySelectorAll('#pDir button').forEach((b) => (b.onclick = () => { dir = b.dataset.v; sh.querySelectorAll('#pDir button').forEach((x) => x.classList.toggle('on', x === b)); }));
      $('pS').onchange = () => { if (+$('pS').value >= 78) { dir = 'back'; sh.querySelectorAll('#pDir button').forEach((x) => x.classList.toggle('on', x.dataset.v === 'back')); } };
      $('pOk').onclick = () => {
        const s2 = +$('pS').value, a2 = Math.min(Math.max(1, +$('pA').value || 1), surahLen(s2));
        DB.plans = DB.plans.filter((x) => !(x.kidId === $('pK').value && !x.done && !x.stopped));
        DB.plans.push({ id: uid(), kidId: $('pK').value, s: s2, a: a2, per, dir, mode: 'hidden', reqListen: rq.rqL, reqRead: rq.rqR, createdAt: Date.now(), history: [] });
        save(); closeModal(); toast('تم حفظ خطة الحفظ'); parent('hifz');
      };
    });
  }
  function pickListen(kidId) {
    pickSurah((s2) => listen({ range: { kind: 'surah', from: s2 }, title: 'سورة ' + surahName(s2), back: () => kidHome(kidId), recite: () => startRecite({ kidId, range: { kind: 'surah', from: s2 }, mode: 'hidden', title: 'سورة ' + surahName(s2) }) }), true);
  }

  /* ================= خطة الحفظ وخطة المراجعة (منفصلتان) ================= */
  // الحفظ الجديد يُقاس بالكلمات (الصفحة ≈ ١٢٨ كلمة) حتى يصلح لأي ترتيب؛ والمراجعة بالصفحات
  const WPP = 128.2;
  let AY = null; const ORD = {};
  function ayList() {
    if (AY) return AY;
    AY = []; Q.forEach((ayat, si) => ayat.forEach(([a, t, pg, jz]) => AY.push({ s: si + 1, a, pg, jz, w: (IML[si][a - 1] || '').split(' ').length })));
    return AY;
  }
  function order(dir) {
    if (ORD[dir]) return ORD[dir];
    const L = ayList(), idx = L.map((_, i) => i);
    if (dir === 'back') { const by = {}; idx.forEach((i) => (by[L[i].s] = by[L[i].s] || []).push(i)); ORD[dir] = []; for (let s = 114; s >= 1; s--) ORD[dir].push(...by[s]); }
    else ORD[dir] = idx;
    return ORD[dir];
  }
  const juzPages = (j) => [...new Set(ayList().filter((x) => x.jz === j).map((x) => x.pg))];
  function setOfPages(pages) { const ps = new Set(pages || []), out = new Set(); ayList().forEach((x, i) => { if (ps.has(x.pg)) out.add(i); }); return out; }
  // الآيات المحفوظة في خطة حفظ: ما كان محفوظًا قبلها + ما أتمّه فيها
  function hifzMem(pr) { const m = setOfPages(pr.memPages), o = order(pr.hifz.dir); for (let i = 0; i < pr.hifz.idx && i < o.length; i++) m.add(o[i]); return m; }
  function fullPages(memAyat) {
    const tot = {}, got = {};
    ayList().forEach((x, i) => { tot[x.pg] = (tot[x.pg] || 0) + 1; if (memAyat.has(i)) got[x.pg] = (got[x.pg] || 0) + 1; });
    return Object.keys(tot).map(Number).filter((pg) => got[pg] === tot[pg]).sort((a, b) => a - b);
  }
  const kidHifz = (kidId) => DB.programs.find((x) => x.type === 'hifz' && x.kidId === kidId && !x.stopped);
  // صفحات المراجعة: ما حدده ولي الأمر + ما يتمّ حفظه في خطة الحفظ تلقائيًا
  function poolPages(pr) {
    const m = setOfPages(pr.memPages);
    if (pr.rev.linkHifz) { const h = kidHifz(pr.kidId); if (h) hifzMem(h).forEach((i) => m.add(i)); }
    return fullPages(m);
  }
  function nextHifz(pr) {
    const o = order(pr.hifz.dir), L = ayList(), init = setOfPages(pr.memPages);
    let i = pr.hifz.idx;
    while (i < o.length && init.has(o[i])) i++;
    if (i >= o.length) return null;
    const start = i, s = L[o[i]].s, target = Math.max(1, pr.hifz.per * WPP);
    let words = 0, end = i;
    while (end < o.length && L[o[end]].s === s && !init.has(o[end])) { words += L[o[end]].w; if (words >= target) break; end++; }
    if (end >= o.length || L[o[end]].s !== s || init.has(o[end])) end--;
    return { range: { kind: 'ayat', s, from: L[o[start]].a, to: L[o[end]].a }, start, end };
  }
  function nextRev(pr) {
    const pool = poolPages(pr); if (!pool.length) return null;
    const per = Math.max(1, Math.round(pr.rev.per));
    let k = pool.findIndex((pg) => pg >= (pr.rev.next || 0)); if (k < 0) k = 0;
    const pages = pool.slice(k, k + per);
    return { range: { kind: 'plist', pages }, wraps: k + per >= pool.length, pool: pool.length };
  }
  const isActiveDay = (pr) => (pr.days || [0, 1, 2, 3, 4, 5, 6]).includes(new Date().getDay());
  function redoPages(pr) {
    const out = [];
    DB.sessions.filter((x) => x.programId === pr.id && x.submitted).forEach((x) => x.pages.forEach((p) => { if (p.decision === 'redo' && !p.redoneAt) out.push(p.page); }));
    return [...new Set(out)];
  }
  // اكتمل ورد الخطة (في جلسة أو أكثر): ننتقل تلقائيًا
  function programAdvance(sess) {
    const pr = DB.programs.find((x) => x.id === sess.programId); if (!pr) return;
    if (sess.part === 'hifz') { const before = new Set(fullPages(hifzMem(pr))); setTimeout(() => { juzCheck(pr, before); save(); }, 0); pr.hifz.idx = sess.portionEnd + 1; pr.hifz.lastDate = today(); pr.hifz.done = (pr.hifz.done || 0) + 1; }
    else if (sess.part === 'rev') {
      const last = Math.max(...sess.range.pages); pr.rev.lastDate = today();
      if (sess.revWraps) { pr.rev.next = 0; pr.rev.cycle = (pr.rev.cycle || 1) + 1; pr.rev.per = Math.min(pr.rev.max, pr.rev.per * (1 + pr.rev.growth)); }
      else pr.rev.next = last + 1;
    } else if (sess.part === 'redo') {
      DB.sessions.filter((x) => x.programId === pr.id).forEach((x) => x.pages.forEach((p) => { if (p.decision === 'redo' && sess.range.pages.includes(p.page)) p.redoneAt = Date.now(); }));
    }
  }
  const fmtPages = (n) => { const w = Math.floor(n), f = n - w; const fr = f >= 0.7 ? 'ثلاثة أرباع' : f >= 0.45 ? 'نصف' : f >= 0.2 ? 'ربع' : ''; if (!w) return fr ? fr + ' صفحة' : 'صفحة'; return (w === 1 ? 'صفحة' : w === 2 ? 'صفحتان' : ar(w) + ' صفحات') + (fr ? ' و' + fr : ''); };
  const doneMark = (t) => '<b>' + ic('check', ' style="width:16px;height:16px;vertical-align:-3px;color:#17835f"') + ' ' + t + '</b>';
  const hifzKey = (pr, h) => 'prh:' + pr.id + ':' + h.start;
  const revKey = (pr, r) => 'prr:' + pr.id + ':' + r.range.pages.join('-');

  function programCard(pr, forKid) {
    const kid = kidById(pr.kidId), active = isActiveDay(pr), redo = redoPages(pr);
    if (forKid) {
      let body = '';
      if (redo.length) body += '<div class="pcard red"><div class="row"><div class="grow"><b>مطلوب إعادة</b><div class="sub">' + ar(redo.length) + ' صفحة طلب ولي أمرك إعادتها</div></div><button class="btn sm" data-prd="' + pr.id + '">' + ic('mic', ' style="width:18px;height:18px"') + 'أعد</button></div></div>';
      if (pr.type === 'hifz') {
        const h = nextHifz(pr);
        body += '<div class="sub">الحفظ الجديد</div>';
        if (!h) body += doneMark('أتممت الحفظ، بارك الله فيك');
        else if (!active) body += '<p class="sub">اليوم إجازة من الحفظ الجديد.</p>';
        else if (pr.hifz.lastDate === today()) body += doneMark('أتممت حفظ اليوم') + '<div class="sub">غدًا: ' + esc(rangeTitle(nextHifz(pr) ? nextHifz(pr).range : h.range)) + '</div>';
        else body += '<h3>' + esc(rangeTitle(h.range)) + '</h3>' + stepsHTML('prh', pr.hifz, 'سمِّعه من الحفظ', false, hasPartial(hifzKey(pr, h)));
      } else {
        const r = nextRev(pr);
        body += '<div class="sub">المراجعة · الدورة ' + ar(pr.rev.cycle || 1) + '</div>';
        if (!r) body += '<b>تبدأ المراجعة بعد أن تحفظ أول صفحة كاملة</b>';
        else if (!active) body += '<p class="sub">اليوم إجازة من المراجعة.</p>';
        else if (pr.rev.lastDate === today()) body += doneMark('أتممت مراجعة اليوم');
        else { const cont = hasPartial(revKey(pr, r)); body += '<div class="row"><div class="grow"><h3>' + esc(rangeTitle(r.range)) + '</h3><div class="sub">' + esc(rangeSpan(r.range)) + '</div></div><button class="btn sm" data-prr="' + pr.id + '">' + ic('mic', ' style="width:18px;height:18px"') + (cont ? 'أكمل' : 'سمِّع') + '</button></div>' + (cont ? '<p class="sub" style="margin:6px 0 0">بدأت هذه المراجعة، وستكمل من حيث توقفت.</p>' : ''); }
      }
      return '<div class="card plan">' + body + '</div>';
    }
    const daysW = (pr.days || []).length || 7;
    if (pr.type === 'hifz') {
      const h = nextHifz(pr), memP = fullPages(hifzMem(pr)).length, pctQ = Math.round((memP / 604) * 100);
      const leftW = h ? order(pr.hifz.dir).slice(h.start).reduce((a, i) => a + ayList()[i].w, 0) : 0, weeks = leftW / WPP / pr.hifz.per / daysW;
      return '<div class="card plan"><div class="row">' + avatar(kid, 'sm') + '<div class="grow"><h3>خطة حفظ · ' + esc(kid ? kid.name : '') + '</h3><div class="sub">يحفظ ' + ar(memP) + ' صفحة (' + ar(pctQ) + '٪ من المصحف) · ' + ar(daysW) + ' أيام أسبوعيًا</div></div></div>' +
        '<div class="mini"><i class="ok" style="width:' + pctQ + '%"></i></div><div class="pline">' + fmtPages(pr.hifz.per) + ' يوميًا · التالي: ' + esc(h ? rangeTitle(h.range) : 'اكتمل') + (h ? ' · الختم بعد نحو ' + ar(Math.ceil(weeks / 4.35)) + ' شهرًا' : '') + '</div>' +
        '<div class="pline sub">قبل التسميع: ' + (pr.hifz.reqListen ? 'استماع ' + ar(pr.hifz.reqListen) : 'بلا استماع') + ' · ' + (pr.hifz.reqRead ? 'قراءة نظرًا ' + ar(pr.hifz.reqRead) : 'بلا قراءة') + '</div>' +
        (redo.length ? '<div class="pline" style="color:var(--red)">مطلوب إعادة ' + ar(redo.length) + ' صفحة</div>' : '') +
        '<div class="btns" style="margin-top:10px"><button class="btn sm line" data-prstop="' + pr.id + '">إيقاف الخطة</button></div></div>';
    }
    const r = nextRev(pr), pool = poolPages(pr).length;
    return '<div class="card plan"><div class="row">' + avatar(kid, 'sm') + '<div class="grow"><h3>خطة مراجعة · ' + esc(kid ? kid.name : '') + '</h3><div class="sub">يراجع ' + ar(pool) + ' صفحة · ' + ar(daysW) + ' أيام أسبوعيًا' + (pr.rev.linkHifz ? ' · يضاف إليها ما يحفظه' : '') + '</div></div></div>' +
      '<div class="pline">' + ar(Math.round(pr.rev.per)) + ' صفحات يوميًا (الدورة ' + ar(pr.rev.cycle || 1) + ') · تزيد ' + ar(Math.round(pr.rev.growth * 100)) + '٪ بعد كل دورة حتى ' + ar(pr.rev.max) + ' صفحة' + (r ? ' · التالي: ' + esc(rangeTitle(r.range)) : '') + '</div>' +
      (redo.length ? '<div class="pline" style="color:var(--red)">مطلوب إعادة ' + ar(redo.length) + ' صفحة</div>' : '') +
      '<div class="btns" style="margin-top:10px"><button class="btn sm line" data-prstop="' + pr.id + '">إيقاف الخطة</button></div></div>';
  }

  const segBtns = (id, vals, cur, lab) => '<div class="seg wrap" id="' + id + '">' + vals.map((v) => '<button data-v="' + v + '"' + (v === cur ? ' class="on"' : '') + '>' + lab(v) + '</button>').join('') + '</div>';
  const juzPicker = () => '<div class="juz" id="wJ">' + Array.from({ length: 30 }, (_, i) => '<button data-j="' + (i + 1) + '">' + ar(i + 1) + '</button>').join('') + '</div><div class="sub" id="wJs" style="margin-top:6px"></div>';
  const daysOff = (n) => (n === 7 ? [] : n === 6 ? [5] : [5, 6]);
  function wizardBase(sh, st, sum) {
    const bind = (id, key, after) => sh.querySelectorAll('#' + id + ' button').forEach((b) => (b.onclick = () => { const v = b.dataset.v; st[key] = isNaN(+v) ? v : +v; sh.querySelectorAll('#' + id + ' button').forEach((x) => x.classList.toggle('on', x === b)); if (after) after(); sum(); }));
    sh.querySelectorAll('#wJ button').forEach((b) => { b.classList.toggle('on', st.mem.has(+b.dataset.j)); b.onclick = () => { const j = +b.dataset.j; if (st.mem.has(j)) st.mem.delete(j); else st.mem.add(j); b.classList.toggle('on', st.mem.has(j)); sum(); }; });
    $('wK').onchange = () => { st.kid = $('wK').value; sum(); };
    return bind;
  }
  const memPagesOf = (st) => { const s = new Set(); st.mem.forEach((j) => juzPages(j).forEach((p) => s.add(p))); return [...s].sort((a, b) => a - b); };

  // خطة الحفظ: ما يحفظه الآن، اتجاه الحفظ، ومدة الختم ← الورد اليومي
  function hifzWizard() {
    const st = { kid: DB.kids[0].id, mem: new Set(), dir: 'back', days: 6, goal: 12, per: null, rl: 3, rr: 3 };
    openModal('<h2>خطة حفظ</h2><div class="field"><label>الابن</label><select id="wK">' + DB.kids.map((k) => '<option value="' + k.id + '">' + esc(k.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>ماذا يحفظ الآن؟ (لن تُكرَّر في الحفظ الجديد)</label>' + juzPicker() + '</div>' +
      '<div class="field"><label>يبدأ الحفظ الجديد</label>' + segBtns('wDir', ['back', 'fwd'], st.dir, (v) => (v === 'back' ? 'من الناس صعودًا' : 'من الفاتحة للأمام')) + '</div>' +
      '<div class="field"><label>أيام الحفظ في الأسبوع</label>' + segBtns('wD', [5, 6, 7], st.days, (v) => ar(v) + ' أيام' + (v === 6 ? ' (عدا الجمعة)' : v === 5 ? ' (عدا الجمعة والسبت)' : '')) + '</div>' +
      '<div class="field"><label>يختم الحفظ خلال</label>' + segBtns('wG', [6, 12, 24, 36, 60], st.goal, (v) => (v < 12 ? ar(v) + ' أشهر' : v === 12 ? 'سنة' : v === 24 ? 'سنتين' : ar(v / 12) + ' سنوات')) + '</div>' +
      '<div class="field"><label>أو اختر مقدار الحفظ اليومي</label>' + segBtns('wP', [0.25, 0.5, 1, 1.5, 2], st.per, fmtPages) + '</div>' +
      '<div class="field"><label>قبل تسميع الحفظ الجديد</label><div class="two"><div>' + segBtns('wRl', [0, 1, 3, 5], st.rl, (v) => (v ? 'يستمع ' + ar(v) : 'بلا استماع')) + '</div><div>' + segBtns('wRr', [0, 1, 3, 5], st.rr, (v) => (v ? 'يقرأ ' + ar(v) : 'بلا قراءة')) + '</div></div></div>' +
      '<div class="note" id="wSum"></div><button class="btn block" id="wOk" style="margin-top:12px">اعتماد خطة الحفظ</button>', (sh) => {
      const sum = () => {
        const mp = memPagesOf(st), init = setOfPages(mp);
        $('wJs').textContent = st.mem.size ? 'يحفظ ' + ar(st.mem.size) + ' جزءًا (' + ar(mp.length) + ' صفحة)' : 'لم يبدأ الحفظ بعد';
        const leftP = order(st.dir).filter((i) => !init.has(i)).reduce((a, i) => a + ayList()[i].w, 0) / WPP;
        const per = st.per || Math.max(0.25, Math.round((leftP / (st.goal * 4.35 * st.days)) * 4) / 4);
        st.perUsed = per;
        $('wSum').innerHTML = leftP < 1 ? 'يحفظ القرآن كاملًا؛ يكفيه خطة مراجعة.' : '<b>المقترح:</b> حفظ ' + fmtPages(per) + ' يوميًا، ' + ar(st.days) + ' أيام في الأسبوع؛ يبقى ' + ar(Math.round(leftP)) + ' صفحة، فيختم بعد نحو <b>' + ar(Math.ceil(leftP / per / st.days / 4.35)) + ' شهرًا</b>.';
      };
      const bind = wizardBase(sh, st, sum);
      bind('wDir', 'dir'); bind('wD', 'days'); bind('wRl', 'rl'); bind('wRr', 'rr');
      bind('wG', 'goal', () => { st.per = null; sh.querySelectorAll('#wP button').forEach((x) => x.classList.remove('on')); });
      bind('wP', 'per', () => sh.querySelectorAll('#wG button').forEach((x) => x.classList.remove('on')));
      sum();
      $('wOk').onclick = () => {
        DB.programs.forEach((x) => { if (x.type === 'hifz' && x.kidId === st.kid && !x.stopped) x.stopped = true; });
        DB.programs.push({ id: uid(), type: 'hifz', kidId: st.kid, createdAt: Date.now(), memPages: memPagesOf(st), days: [0, 1, 2, 3, 4, 5, 6].filter((d) => !daysOff(st.days).includes(d)),
          hifz: { dir: st.dir, idx: 0, per: st.perUsed, reqListen: st.rl, reqRead: st.rr } });
        save(); closeModal(); toast('تم اعتماد خطة الحفظ'); parent('hifz');
      };
    });
  }

  // خطة المراجعة: المحفوظ، وورد يومي يزيد بعد كل دورة
  function revWizard() {
    const st = { kid: DB.kids[0].id, mem: new Set(), days: 7, rev: 10, growth: 0.2, max: 20, link: true };
    const prefill = () => { st.mem = new Set(); const h = kidHifz(st.kid); if (h) { const fp = new Set(fullPages(hifzMem(h))); for (let j = 1; j <= 30; j++) if (juzPages(j).every((p) => fp.has(p))) st.mem.add(j); } };
    prefill();
    openModal('<h2>خطة مراجعة</h2><div class="field"><label>الابن</label><select id="wK">' + DB.kids.map((k) => '<option value="' + k.id + '">' + esc(k.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>ما الذي يراجعه؟ (الأجزاء التي يحفظها)</label>' + juzPicker() + '</div>' +
      '<div class="field"><label>يبدأ بكم صفحة يوميًا؟</label>' + segBtns('wR', [5, 10, 15, 20], st.rev, (v) => ar(v)) + '</div>' +
      '<div class="two"><div class="field"><label>زيادة بعد كل دورة</label>' + segBtns('wGr', [0, 0.1, 0.2, 0.3], st.growth, (v) => (v ? ar(v * 100) + '٪' : 'لا')) + '</div><div class="field"><label>حد أقصى يوميًا</label>' + segBtns('wM', [10, 20, 30, 40], st.max, (v) => ar(v)) + '</div></div>' +
      '<div class="field"><label>أيام المراجعة في الأسبوع</label>' + segBtns('wD', [5, 6, 7], st.days, (v) => ar(v) + ' أيام') + '</div>' +
      '<div class="field"><label>ما يحفظه في خطة الحفظ</label>' + segBtns('wL', ['1', '0'], '1', (v) => (v === '1' ? 'يدخل المراجعة تلقائيًا' : 'لا يدخل')) + '</div>' +
      '<div class="note" id="wSum"></div><button class="btn block" id="wOk" style="margin-top:12px">اعتماد خطة المراجعة</button>', (sh) => {
      const sum = () => {
        const n = memPagesOf(st).length;
        $('wJs').textContent = st.mem.size ? ar(st.mem.size) + ' جزءًا (' + ar(n) + ' صفحة)' : 'لم تحدد أجزاء';
        let per = st.rev, left = n, days = 0, cyc = 0;
        const lines = [];
        while (n && cyc < 4) { const d = Math.ceil(left / Math.round(per)); days += d; cyc++; lines.push('الدورة ' + ar(cyc) + ': ' + ar(Math.round(per)) + ' صفحات يوميًا ← ' + ar(d) + ' يومًا'); per = Math.min(st.max, per * (1 + st.growth)); }
        $('wSum').innerHTML = n ? '<b>المقترح:</b> يراجع ' + ar(n) + ' صفحة<br>' + lines.join('<br>') + (st.link ? '<br>وكل صفحة يتمّ حفظها تدخل المراجعة تلقائيًا.' : '') : 'اختر الأجزاء التي يحفظها، أو اترك الربط بخطة الحفظ لتبدأ المراجعة مع أول صفحة يحفظها.';
      };
      const bind = wizardBase(sh, st, sum);
      bind('wR', 'rev'); bind('wGr', 'growth'); bind('wM', 'max'); bind('wD', 'days');
      sh.querySelectorAll('#wL button').forEach((b) => (b.onclick = () => { st.link = b.dataset.v === '1'; sh.querySelectorAll('#wL button').forEach((x) => x.classList.toggle('on', x === b)); sum(); }));
      $('wK').onchange = () => { st.kid = $('wK').value; prefill(); sh.querySelectorAll('#wJ button').forEach((b) => b.classList.toggle('on', st.mem.has(+b.dataset.j))); sum(); };
      sum();
      $('wOk').onclick = () => {
        DB.programs.forEach((x) => { if (x.type === 'rev' && x.kidId === st.kid && !x.stopped) x.stopped = true; });
        DB.programs.push({ id: uid(), type: 'rev', kidId: st.kid, createdAt: Date.now(), memPages: memPagesOf(st), days: [0, 1, 2, 3, 4, 5, 6].filter((d) => !daysOff(st.days).includes(d)),
          rev: { per: st.rev, growth: st.growth, max: st.max, next: 0, cycle: 1, linkHifz: st.link } });
        save(); closeModal(); toast('تم اعتماد خطة المراجعة'); parent('hifz');
      };
    });
  }

  /* ================= ولي الأمر ================= */
  let tab = 'review';
  function parent(t) {
    stopRecite(); BACK = home;
    if (t) tab = t;
    const pend = pendingReviews();
    app.innerHTML =
      '<div class="hero" style="padding-bottom:42px"><div class="bar"><button class="ibtn" id="back">' + ic('back') + '</button><div class="grow"><h1>ولي الأمر</h1><p>تابع مراجعة أبنائك واعتمدها</p></div>' +
      '<button class="ibtn" id="bell">' + ic('bell') + (unread() ? '<span class="badge">' + ar(unread()) + '</span>' : '') + '</button></div></div>' +
      '<div class="seg tabs"><button data-t="review">' + ic('head', ' style="width:18px;height:18px"') + 'المراجعة' + (pend ? '<span class="badge">' + ar(pend) + '</span>' : '') + '</button><button data-t="plan">' + ic('list', ' style="width:18px;height:18px"') + 'الأوراد</button><button data-t="hifz">' + ic('book', ' style="width:18px;height:18px"') + 'الحفظ</button><button data-t="kids">' + ic('users', ' style="width:18px;height:18px"') + 'الأبناء</button><button data-t="set" aria-label="الإعدادات">' + ic('gear', ' style="width:18px;height:18px"') + '</button></div>' +
      '<div class="wrap">' + (tab === 'review' ? '<div id="nud">' + nudgesHTML(parentNudges()) + '</div>' : '') + '<div id="pb"></div></div>';
    $('back').onclick = home; $('bell').onclick = notes;
    if ($('nud')) bindNudges($('nud'), { addkid: () => kidSheet(null, () => parent('kids')), review: () => $('pb').scrollIntoView({ behavior: 'smooth' }), hifz: () => parent('hifz'), rev: revWizard, set: () => parent('set') }, () => parent('review'));
    app.querySelectorAll('[data-t]').forEach((b) => { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => parent(b.dataset.t); });
    ({ review: tReview, plan: tPlan, hifz: tHifz, kids: tKids, set: tSet })[tab]($('pb'));
  }
  function notes() {
    const list = DB.notes.slice(0, 50);
    openModal('<h2>الإشعارات</h2>' + (list.map((n) => '<div class="notif' + (n.read ? '' : ' new') + '"><div class="ic">' + ic('head') + '</div><div class="grow"><b>' + esc(n.text) + '</b><div class="sub" style="font-size:12px">' + esc(whenText(n.at)) + '</div></div>' +
      (DB.sessions.find((s) => s.id === n.sessionId) ? '<button class="btn sm soft" data-o="' + n.sessionId + '">استماع</button>' : '') + '</div>').join('') || '<div class="empty">لا توجد إشعارات</div>'), (sh) => {
      sh.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => { closeModal(); review(b.dataset.o); }));
    });
    DB.notes.forEach((n) => (n.read = true)); save();
  }
  function sessCard(s) {
    const kid = kidById(s.kidId), waiting = s.noReview ? 0 : s.pages.filter((p) => !p.decision).length;
    return '<div class="card"><div class="row">' + avatar(kid, 'sm') + '<div class="grow"><h3>' + esc(kid ? kid.name : '—') + '</h3><div class="sub">' + esc(whenText(s.startedAt)) + '</div></div><div class="ps">' + ar(avgScore(s)) + '٪</div></div>' +
      '<div style="margin:10px 0 6px;font-weight:700">' + esc(segsText(sessionSegs(s), true)) + '</div><div class="btns">' + (s.noReview ? '<span class="chip b">قراءة نظرًا</span>' : '') + '<span class="chip">' + ar(s.pages.length) + ' صفحة</span>' + ((s.events || []).length ? '<span class="chip o">خرج من التطبيق ' + ar(s.events.length) + '</span>' : '') + (waiting ? '<span class="chip y">بانتظارك ' + ar(waiting) + '</span>' : s.noReview ? '' : '<span class="chip g">تمت المراجعة</span>') + '</div>' +
      '<button class="btn block ' + (waiting ? '' : 'line') + '" style="margin-top:12px" data-s="' + s.id + '">' + (waiting ? ic('head') + 'استمع واعتمد' : 'عرض') + '</button></div>';
  }
  function tReview(el) {
    const ss = DB.sessions.filter((s) => s.submitted).sort((a, b) => b.startedAt - a.startedAt);
    const pend = ss.filter(needsReview), done = ss.filter((s) => !needsReview(s)).slice(0, 20);
    el.innerHTML = '<div class="h2">بانتظار اعتمادك</div>' + (pend.map(sessCard).join('') || '<div class="card empty">' + ic('check') + '<div>لا توجد مراجعات جديدة</div></div>') + (done.length ? '<div class="h2">تمت مراجعتها</div>' + done.map(sessCard).join('') : '');
    el.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => review(b.dataset.s)));
  }
  function recalc(p) {
    const sm = { total: p.states.length, ok: 0, hint: 0, skip: 0, doubt: 0, manual: 0, parentErr: 0, wrong: 0, extra: 0 };
    p.states.forEach((s) => { if (s === 1) sm.ok++; else if (s === 2) sm.hint++; else if (s === 3) sm.skip++; else if (s === 4) sm.doubt++; else if (s === 5) sm.manual++; else if (s === 6) sm.parentErr++; else if (s === 7) sm.wrong++; });
    for (const k in p.extra || {}) sm.extra += p.extra[k].length;
    sm.unread = p.states.filter((s) => s === 0).length;
    sm.score = E.scoreOf(sm);
    p.summary = sm;
  }
  function review(id) {
    const s = DB.sessions.find((x) => x.id === id); if (!s) return parent();
    BACK = () => parent('review');
    const kid = kidById(s.kidId), all = buildPages(s.range);
    app.innerHTML =
      '<div class="hero"><div class="bar"><button class="ibtn" id="back">' + ic('back') + '</button><div class="grow"><h1>' + esc(kid ? kid.name : '') + '</h1><p>' + esc(segsText(sessionSegs(s), true)) + '</p></div>' + avatar(kid, 'lg') + '</div></div>' +
      '<div class="wrap"><p class="note">استمع لتسجيل كل صفحة. الكلمات <b style="color:var(--red)">الحمراء</b> متروكة، و<b style="color:var(--orange)">البرتقالية</b> تعثّر فيها، و<b style="color:var(--blue)">الزرقاء</b> بتلميح. اضغط على أي كلمة لتعليمها خطأً أو إلغاء ذلك.</p>' +
      ((s.events || []).length ? '<p class="note warn" style="margin-top:10px"><b>تنبيه:</b> خرج من التطبيق ' + ar(s.events.length) + ' مرة أثناء التسميع (' + s.events.map((e) => 'صفحة ' + ar(e.page)).join('، ') + '). توقف التسجيل في كل مرة.</p>' : '') +
      '<button class="btn gold block" id="apAll" style="margin:4px 0 14px">' + ic('check') + 'اعتماد كل الصفحات</button><div id="pl"></div></div>';
    $('back').onclick = () => parent('review');
    s.pages.forEach((p) => {
      const pg = all.find((x) => x.page === p.page);
      if (!p.segs && pg) p.segs = pg.segs;
      const c = document.createElement('div'); c.className = 'card'; $('pl').appendChild(c);
      let open = false;
      const draw = () => {
        c.innerHTML = '<div class="pr"><div class="pn">' + ar(p.page) + '</div><div class="grow"><div style="font-weight:700">' + esc(segsText(p.segs)) + (p.partial ? ' <span class="chip y">لم تكتمل</span>' : '') + '</div><div class="btns" style="margin-top:6px">' + chips(p.summary) + '</div></div><div class="ps">' + ar(p.summary.score) + '٪</div></div>' +
          (p.audioDeleted ? '<p class="note" style="margin:12px 0 0">حُذف التسجيل الصوتي، والنتيجة محفوظة.</p>' : hasAudio(p) ? clipsOf(p).map((cl, k) => '<div class="clip">' + (clipsOf(p).length > 1 ? '<div class="sub">' + (cl.label ? esc(cl.label) : 'تسجيل ' + ar(k + 1)) + '</div>' : '') + '<audio controls preload="metadata" data-k="' + k + '"></audio></div>').join('') + (p.resumed ? '<div class="sub">قُرئت هذه الصفحة على أكثر من جلسة</div>' : '') + '<button class="lnk" data-del>حذف التسجيل فقط</button>' : '<p class="note" style="margin:12px 0 0">لا يوجد تسجيل صوتي لهذه الصفحة</p>') +
          '<div data-tj>' + tjBlock(p, pg, true) + '</div>' +
          '<details' + (open ? ' open' : '') + '><summary>' + ic('book', ' style="width:18px;height:18px"') + 'عرض الصفحة بالكلمات</summary><div class="quran rv">' + (pg ? pageHTML(pg, p.states, p.extra) : '') + '</div></details>' +
          '<div class="btns" style="margin-top:12px">' + (p.decision === 'approved' ? '<span class="chip g">' + ic('check', ' style="width:14px;height:14px"') + 'معتمدة</span><button class="btn sm line" data-d="">تراجع</button>'
            : p.decision === 'redo' ? '<span class="chip r">مطلوب إعادتها</span><button class="btn sm line" data-d="">تراجع</button>'
              : '<button class="btn sm" data-d="approved">' + ic('check', ' style="width:18px;height:18px"') + 'اعتماد</button><button class="btn sm red" data-d="redo">' + ic('redo', ' style="width:18px;height:18px"') + 'يعيدها</button>') + '</div>';
        c.querySelector('details').ontoggle = (e) => { open = e.target.open; };
        c.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { p.decision = b.dataset.d || undefined; if (p.decision === 'approved' && DB.settings.autoDel) deleteAudio(s, p); planProgress(s); save(); draw(); }));
        c.querySelectorAll('.rv .w').forEach((w) => (w.onclick = () => wordSheet(p, +w.dataset.i, pg, () => { recalc(p); save(); open = true; draw(); })));
        const del = c.querySelector('[data-del]'); if (del) del.onclick = () => { deleteAudio(s, p); save(); draw(); };
        if (p.tj && p.tj.notes) { const marks = new Set((DB.settings.tjSoft ? p.tj.notes : TJ.hard(p)).map((n) => n.w)); c.querySelectorAll('.rv .w').forEach((w) => { if (marks.has(+w.dataset.i)) w.classList.add('tj'); }); }
        c.querySelectorAll('audio').forEach((a) => {
          const cl = clipsOf(p)[+a.dataset.k]; if (!cl) return;
          if (cl.path) a.src = fileSrc(cl.path);
          else audioDB.get(cl.key || s.id + ':' + p.page).then((b) => { if (b) a.src = URL.createObjectURL(b); else a.outerHTML = '<p class="note" style="margin:12px 0 0">التسجيل غير موجود على هذا الجهاز</p>'; });
        });
      };
      draw();
    });
    tjSid = s.id;
    TJ.clear(); TJ.on((sid, page) => { if (sid !== s.id) return; const p = s.pages.find((x) => x.page === page); const idx = s.pages.indexOf(p); const card = $('pl').children[idx]; const el = card && card.querySelector('[data-tj]'); if (el) el.innerHTML = tjBlock(p, all.find((x) => x.page === page), true); });
    s.pages.forEach((p) => { if (!p.tj && !p.tjBusy && hasAudio(p)) TJ.enqueue(s.id, p.page); });
    $('apAll').onclick = () => { s.pages.forEach((p) => { if (!p.decision) { p.decision = 'approved'; if (DB.settings.autoDel) deleteAudio(s, p); } }); planProgress(s); save(); toast('تم اعتماد الصفحات'); review(id); };
    DB.notes.forEach((n) => { if (n.sessionId === id) n.read = true; }); save();
  }
  const ST_NAME = { 0: 'لم يقرأها', 1: 'صحيحة', 2: 'بتلميح', 3: 'متروكة', 4: 'تعثّر ثم صحّح', 5: 'كُشفت يدويًا', 6: 'خطأ حدده ولي الأمر', 7: 'قرأها خطأ' };
  function wordSheet(p, i, pg, after) {
    const st = p.states[i], h = p.heard && p.heard[i], x = p.extra && p.extra[i];
    openModal('<h2 class="quran" style="font-size:30px;text-align:center;margin-bottom:6px">' + esc(pg.words[i]) + '</h2><p style="text-align:center" class="sub">' + ST_NAME[st] + '</p>' +
      (h ? '<p class="note">' + (st === 4 ? 'قال قبلها: ' : 'سمعه التطبيق: ') + '<b>' + esc(h) + '</b></p>' : '') + (x ? '<p class="note">زاد قبلها: <b>' + esc(x.join(' ')) + '</b></p>' : '') +
      ((p.tj && p.tj.notes || []).filter((n) => n.w === i).map((n) => '<p class="note warn">التجويد: ' + esc(n.msg) + (n.soft ? ' (محتملة)' : '') + '</p>').join('')) +
      '<div class="btns" style="margin-top:12px"><button class="btn sm" id="wOk">' + ic('check', ' style="width:18px;height:18px"') + 'صحيحة</button><button class="btn sm red" id="wBad">خطأ</button><button class="btn sm line" id="wX">إغلاق</button></div>', () => {
      $('wOk').onclick = () => { p.states[i] = 1; if (p.heard) delete p.heard[i]; if (p.extra) delete p.extra[i]; closeModal(); after(); };
      $('wBad').onclick = () => { p.states[i] = 6; closeModal(); after(); };
      $('wX').onclick = closeModal;
    });
  }
  // يحذف الصوت فقط ويُبقي النتيجة
  function deleteAudio(s, p) {
    const had = clipsOf(p);
    had.forEach((cl) => { if (cl.path && Nat) Nat.deleteClip({ path: cl.path }).catch(() => {}); else audioDB.del(cl.key || s.id + ':' + p.page); });
    if (had.length) p.audioDeleted = true;
    delete p.audioPath; delete p.audioKey; delete p.audio; delete p.clips;
  }
  function tPlan(el) {
    if (!DB.kids.length) { el.innerHTML = '<div class="card empty" style="margin-top:10px">' + ic('users') + '<div>أضف ابنًا أولًا من تبويب «الأبناء»</div></div>'; return; }
    const asgs = DB.assignments.filter((a) => !a.archived).sort((a, b) => b.createdAt - a.createdAt);
    el.innerHTML = '<button class="btn block" id="newA" style="margin-top:6px">' + ic('plus') + 'وِرد مراجعة جديد</button><div class="h2">أوراد المراجعة</div>' +
      (asgs.map((a) => {
        const kid = kidById(a.kidId), st = asgStatus(a);
        return '<div class="card"><div class="row">' + avatar(kid, 'sm') + '<div class="grow"><h3>' + esc(a.title) + '</h3><div class="sub">' + esc(a.span || '') + '</div></div><button class="btn sm line" data-ar="' + a.id + '">أرشفة</button></div>' +
          '<div class="mini"><i class="ok" style="width:' + (st.approved / st.total) * 100 + '%"></i><i class="pend" style="width:' + (st.pending / st.total) * 100 + '%"></i></div>' +
          '<div class="legend"><span>' + esc(kid ? kid.name : '') + '</span><span>' + esc(a.date) + '</span><span>' + 'غيبًا' + '</span><span>معتمد ' + ar(st.approved) + ' · بانتظارك ' + ar(st.pending) + ' · من ' + ar(st.total) + '</span></div></div>';
      }).join('') || '<div class="card empty">' + ic('list') + '<div>لا توجد أوراد بعد</div></div>');
    $('newA').onclick = newAsg;
    el.querySelectorAll('[data-pdel]').forEach((b) => (b.onclick = () => { DB.plans.find((x) => x.id === b.dataset.pdel).stopped = true; save(); parent('plan'); }));
    el.querySelectorAll('[data-ar]').forEach((b) => (b.onclick = () => { DB.assignments.find((x) => x.id === b.dataset.ar).archived = true; save(); parent('plan'); }));
  }
  function tHifz(el) {
    if (!DB.kids.length) { el.innerHTML = '<div class="card empty" style="margin-top:10px">' + ic('users') + '<div>أضف ابنًا أولًا من تبويب «الأبناء»</div></div>'; return; }
    const plans = DB.plans.filter((x) => !x.stopped);
    const progs = DB.programs.filter((x) => !x.stopped);
    el.innerHTML = '<div class="two" style="margin-top:6px"><button class="btn gold" id="newH">' + ic('plus') + 'خطة حفظ</button><button class="btn" id="newR">' + ic('plus') + 'خطة مراجعة</button></div>' +
      (progs.length ? '<div class="h2">الخطط الحالية</div>' + progs.map((x) => programCard(x, false)).join('') : '<p class="note" style="margin-top:10px"><b>خطة الحفظ:</b> أدخل ما يحفظه الابن ومدة الختم، ويقترح التطبيق الورد اليومي.<br><b>خطة المراجعة:</b> حدد ما يحفظه، فيراجعه تدريجيًا بورد يزيد بعد كل دورة. من أتمّ الحفظ تكفيه خطة المراجعة.</p>') +
      '<button class="btn soft block" id="newP" style="margin-top:14px">' + ic('plus') + 'خطة حفظ بسيطة (آيات يوميًا)</button><div class="h2">خطط الحفظ البسيطة</div>' +
      (plans.map((x) => planCard(x, false)).join('') || '<div class="card empty">' + ic('book') + '<div>لا توجد خطط حفظ بعد. حدّد للابن من أين يبدأ وكم آية يحفظ كل يوم، وكم مرة يستمع ويقرأ قبل التسميع.</div></div>');
    $('newP').onclick = newPlan;
    $('newH').onclick = hifzWizard; $('newR').onclick = revWizard;
    el.querySelectorAll('[data-pdel]').forEach((b) => (b.onclick = () => { DB.plans.find((x) => x.id === b.dataset.pdel).stopped = true; save(); parent('hifz'); }));
    el.querySelectorAll('[data-prstop]').forEach((b) => (b.onclick = () => { DB.programs.find((x) => x.id === b.dataset.prstop).stopped = true; save(); parent('hifz'); }));
  }
  const reqFields = (lv, rv) => '<div class="field"><label>يستمع للمقطع قبل التسميع</label><div class="seg" id="rqL">' + [0, 1, 2, 3, 5].map((v) => '<button data-v="' + v + '"' + (v === lv ? ' class="on"' : '') + '>' + (v ? ar(v) + ' مرات' : 'لا') + '</button>').join('') + '</div></div>' +
    '<div class="field"><label>يقرؤه نظرًا بصوته قبل التسميع</label><div class="seg" id="rqR">' + [0, 1, 2, 3, 5].map((v) => '<button data-v="' + v + '"' + (v === rv ? ' class="on"' : '') + '>' + (v ? ar(v) + ' مرات' : 'لا') + '</button>').join('') + '</div></div>';
  function bindReq(sh, o) {
    ['rqL', 'rqR'].forEach((id) => sh.querySelectorAll('#' + id + ' button').forEach((b) => (b.onclick = () => { o[id] = +b.dataset.v; sh.querySelectorAll('#' + id + ' button').forEach((x) => x.classList.toggle('on', x === b)); })));
  }
  function newAsg() {
    let kind = 'surah', mode = 'hidden';
    const sOpts = NAMES.map((n, i) => '<option value="' + (i + 1) + '">' + ar(i + 1) + ' – ' + esc(n) + '</option>').join('');
    const nums = (n) => Array.from({ length: n }, (_, i) => '<option value="' + (i + 1) + '">' + ar(i + 1) + '</option>').join('');
    openModal('<h2>وِرد مراجعة جديد</h2><div class="field"><label>الابن</label><select id="aK">' + DB.kids.map((k) => '<option value="' + k.id + '">' + esc(k.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>المقدار</label><div class="seg"><button data-k="surah" class="on">سورة</button><button data-k="juz">جزء</button><button data-k="pages">صفحات</button></div></div><div class="two" id="aR"></div>' +
      '<p class="note">التسميع يكون غيبًا والمصحف مخفي. إن أردت أن يقرأه نظرًا أولًا فاختر عدد مرات القراءة.</p>' +
      reqFields(0, 0) + '<div class="field"><label>التاريخ</label><input type="date" id="aD" value="' + today() + '"></div><p class="note" id="aI"></p><button class="btn block" id="aOk">حفظ الوِرد</button>', (sh) => {
      const rq = { rqL: 0, rqR: 0 }; bindReq(sh, rq);
      const range = () => { const f = +$('aF').value || 1, t = Math.max(f, +$('aT').value || f), mx = kind === 'pages' ? 604 : kind === 'juz' ? 30 : 114; return { kind, from: Math.min(f, mx), to: Math.min(t, mx) }; };
      const info = () => { try { const r = range(); $('aI').textContent = rangeTitle(r) + ' · ' + rangeSpan(r) + ' · ' + ar(buildPages(r).length) + ' صفحة'; } catch (e) {} };
      const draw = () => {
        $('aR').innerHTML = kind === 'pages' ? '<div class="field"><label>من صفحة</label><input type="number" id="aF" min="1" max="604" value="1"></div><div class="field"><label>إلى صفحة</label><input type="number" id="aT" min="1" max="604" value="2"></div>'
          : '<div class="field"><label>من ' + (kind === 'juz' ? 'الجزء' : 'سورة') + '</label><select id="aF">' + (kind === 'juz' ? nums(30) : sOpts) + '</select></div><div class="field"><label>إلى ' + (kind === 'juz' ? 'الجزء' : 'سورة') + '</label><select id="aT">' + (kind === 'juz' ? nums(30) : sOpts) + '</select></div>';
        $('aF').onchange = $('aF').oninput = () => { if (+$('aT').value < +$('aF').value) $('aT').value = $('aF').value; info(); };
        $('aT').onchange = $('aT').oninput = info; info();
      };
      sh.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { kind = b.dataset.k; sh.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
      sh.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; sh.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b)); }));
      draw();
      $('aOk').onclick = () => { const r = range(); DB.assignments.push({ id: uid(), kidId: $('aK').value, range: r, title: rangeTitle(r), span: rangeSpan(r), mode, reqListen: rq.rqL, reqRead: rq.rqR, date: $('aD').value || today(), createdAt: Date.now() }); save(); closeModal(); toast('تم حفظ الوِرد'); parent('plan'); };
    });
  }
  function tKids(el) {
    el.innerHTML = '<div style="height:6px"></div>' + DB.kids.map((k) => {
      const ss = DB.sessions.filter((s) => s.kidId === k.id && s.submitted), n = ss.reduce((a, s) => a + s.pages.length, 0);
      return '<div class="card row">' + avatar(k) + '<div class="grow"><h3>' + esc(k.name) + '</h3><div class="sub">' + ar(ss.length) + ' جلسة · ' + ar(n) + ' صفحة مُسمَّعة</div></div><button class="ibtn light" data-e="' + k.id + '" aria-label="تعديل">' + ic('gear') + '</button><button class="ibtn light" data-x="' + k.id + '" style="color:var(--red)" aria-label="حذف">' + ic('trash') + '</button></div>';
    }).join('') + '<button class="addcard" id="addK">' + ic('plus') + 'إضافة ابن أو ابنة</button>';
    $('addK').onclick = () => kidSheet(null, () => parent('kids'));
    el.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => kidSheet(kidById(b.dataset.e), () => parent('kids'))));
    el.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => {
      const k = kidById(b.dataset.x);
      openModal('<h2>حذف ' + esc(k.name) + '؟</h2><p class="note warn">سيُحذف الابن وكل أوراده وتسجيلاته من هذا الجهاز.</p><div class="btns"><button class="btn red" id="yes">حذف</button><button class="btn line" id="no">إلغاء</button></div>', () => {
        $('no').onclick = closeModal;
        $('yes').onclick = () => {
          DB.sessions.filter((s) => s.kidId === k.id).forEach((s) => s.pages.forEach((p) => deleteAudio(s, p)));
          DB.sessions = DB.sessions.filter((s) => s.kidId !== k.id); DB.assignments = DB.assignments.filter((a) => a.kidId !== k.id); DB.kids = DB.kids.filter((x) => x.id !== k.id);
          save(); closeModal(); parent('kids');
        };
      });
    }));
  }
  const tm = (v) => { const [h, m] = v.split(':').map(Number); return ar((h % 12) || 12) + (m ? ':' + ar(String(m).padStart(2, '0')) : '') + (h < 12 ? ' ص' : h < 17 ? ' ظ' : ' م'); };
  function tSet(el) {
    const S = DB.settings;
    const sw = (id, on, t, d) => '<div class="card row"><div class="grow"><h3 style="font-size:16px">' + t + '</h3><div class="sub">' + d + '</div></div><div class="seg" style="width:118px;flex:none"><button data-sw="' + id + '" data-v="1" class="' + (on ? 'on' : '') + '">نعم</button><button data-sw="' + id + '" data-v="0" class="' + (on ? '' : 'on') + '">لا</button></div></div>';
    el.innerHTML = '<div style="height:6px"></div>' +
      sw('record', S.record, 'تسجيل صوت الطفل', 'لتستمع للمراجعة قبل الاعتماد') +
      sw('showHeard', S.showHeard, 'إظهار ما يسمعه التطبيق', 'سطر صغير أسفل الصفحة لمتابعة دقة التعرف') +
      sw('manual', S.engine === 'manual', 'الوضع اليدوي', 'بدون تعرف على الصوت: يكشف الطفل الكلمات بالضغط ويُسجَّل صوته') +
      sw('pin', S.pin, 'قفل الشاشة أثناء التسميع', 'لا يستطيع الطفل فتح تطبيق آخر حتى ينهي التسميع') +
      sw('tajweed', S.tajweed, 'تصحيح التجويد', 'المدود والغنة والإخفاء والقلقلة والحركات، من التسجيل بعد كل صفحة') +
      sw('tjSoft', S.tjSoft, 'إظهار الملاحظات المحتملة', 'ملاحظات المد الطبيعي، وتظهر لولي الأمر فقط لأن دقتها أقل') +
      '<div class="card"><div class="row"><div class="grow"><h3 style="font-size:16px">التذكيرات</h3><div class="sub">إشعارات على الجهاز حتى والتطبيق مغلق: ورد اليوم، الأيام المتتالية، المراجعة، وملخص الأسبوع</div></div><div class="seg" style="width:118px;flex:none"><button data-sw="remind" data-v="1" class="' + (S.remind ? 'on' : '') + '">نعم</button><button data-sw="remind" data-v="0" class="' + (S.remind ? '' : 'on') + '">لا</button></div></div>' +
      (S.remind ? '<div class="field" style="margin-top:10px"><label>تذكير الطفل بالورد</label>' + segBtns('rK', ['14:00', '16:30', '18:00', '19:30'], S.remKid, tm) + '</div><div class="field"><label>تنبيه المساء إن لم يسمّع</label>' + segBtns('rE', ['20:00', '20:30', '21:30'], S.remEve, tm) + '</div><div class="field" style="margin:0"><label>تنبيه ولي الأمر</label>' + segBtns('rP', ['13:00', '21:00', '22:00'], S.remPar, tm) + '</div>' : '') + '</div>' +
      sw('autoDel', S.autoDel, 'حذف الصوت بعد الاعتماد', 'يُحذف التسجيل تلقائيًا عند اعتماد الصفحة، وتبقى النتيجة') +
      '<div class="card"><h3 style="font-size:16px">اختبار محلل التجويد</h3><div class="sub" id="tjt">يحمّل النموذج ويقيس سرعته على هذا الجهاز.</div><button class="btn sm line" id="tjb" style="margin-top:10px">اختبار</button></div>' +
      '<div class="card"><h3 style="font-size:16px">التسجيلات الصوتية</h3><div class="sub" id="stor">جارٍ الحساب…</div><div class="btns" style="margin-top:10px"><button class="btn sm line" id="dApp">حذف صوت الصفحات المعتمدة</button><button class="btn sm line" id="dOld">حذف الأقدم من ٣٠ يومًا</button><button class="btn sm red" id="dAll">حذف كل التسجيلات</button></div><div class="sub" style="margin-top:8px">الحذف يمسح الصوت فقط؛ نتائج التسميع والسجل يبقيان.</div></div>' +
      '<div class="card"><h3 style="font-size:16px">رمز ولي الأمر</h3><div class="sub" style="margin-bottom:10px">' + (DB.pin ? 'مفعّل: لا يدخل الطفل لوحة ولي الأمر' : 'غير مفعّل') + '</div>' +
      '<div class="btns"><input id="pinIn" inputmode="numeric" maxlength="4" placeholder="٤ أرقام" class="search" style="flex:1;margin:0"><button class="btn sm" id="pinSet">حفظ</button>' + (DB.pin ? '<button class="btn sm red" id="pinDel">إلغاء</button>' : '') + '</div></div>' +
      '<p class="note">البيانات والتسجيلات محفوظة على هذا الجهاز. الإشعارات على موبايل ولي الأمر من جهاز الطفل تأتي في المرحلة التالية.</p>';
    [['rK', 'remKid'], ['rE', 'remEve'], ['rP', 'remPar']].forEach(([id, k]) => el.querySelectorAll('#' + id + ' button').forEach((b) => (b.onclick = () => { S[k] = b.dataset.v; save(); parent('set'); })));
    el.querySelectorAll('[data-sw]').forEach((b) => (b.onclick = async () => { const v = b.dataset.v === '1'; if (b.dataset.sw === 'remind' && v && !(await enableRemind())) return toast('اسمح للتطبيق بالإشعارات من إعدادات الجهاز'); if (b.dataset.sw === 'manual') S.engine = v ? 'manual' : 'auto'; else S[b.dataset.sw] = v; save(); parent('set'); }));
    const withAudio = () => DB.sessions.reduce((a, x) => a.concat(x.pages.filter(hasAudio).map((p) => [x, p])), []);
    const showStor = async () => {
      const list = withAudio(); let txt = ar(list.length) + ' صفحة مسجّلة';
      try { if (Nat) { const r = await Nat.storage(); txt += ' · ' + ar((r.bytes / 1048576).toFixed(1)) + ' ميجابايت على الجهاز'; } else if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); txt += ' · نحو ' + ar(((e.usage || 0) / 1048576).toFixed(1)) + ' ميجابايت'; } } catch (e) {}
      if ($('stor')) $('stor').textContent = txt;
    };
    const bulk = (pred, label) => { const list = withAudio().filter(([x, p]) => pred(x, p)); if (!list.length) return toast('لا توجد تسجيلات مطابقة');
      openModal('<h2>' + label + '؟</h2><p class="note">سيُحذف صوت ' + ar(list.length) + ' صفحة. نتائج التسميع تبقى كما هي.</p><div class="btns"><button class="btn red" id="yes">حذف</button><button class="btn line" id="no">إلغاء</button></div>', () => {
        $('no').onclick = closeModal; $('yes').onclick = () => { list.forEach(([x, p]) => deleteAudio(x, p)); save(); closeModal(); toast('تم الحذف'); showStor(); };
      }); };
    $('dApp').onclick = () => bulk((x, p) => p.decision === 'approved', 'حذف صوت الصفحات المعتمدة');
    $('dOld').onclick = () => bulk((x) => Date.now() - x.startedAt > 30 * 864e5, 'حذف التسجيلات الأقدم من ٣٠ يومًا');
    $('dAll').onclick = () => bulk(() => true, 'حذف كل التسجيلات');
    showStor();
    $('tjb').onclick = async () => { $('tjt').textContent = 'جارٍ التحميل والتجربة…'; try { const r = await TJ.selfTest(); $('tjt').textContent = 'يعمل. استغرق ' + ar((r.ms / 1000).toFixed(1)) + ' ثانية (يشمل تحميل النموذج أول مرة).'; } catch (e) { $('tjt').textContent = 'لا يعمل: ' + String(e.message || e); } };
    $('pinSet').onclick = () => { const v = $('pinIn').value.replace(/[٠-٩]/g, (d) => AR.indexOf(d)).replace(/\D/g, ''); if (v.length !== 4) return toast('الرمز ٤ أرقام'); DB.pin = v; save(); toast('تم حفظ الرمز'); parent('set'); };
    if ($('pinDel')) $('pinDel').onclick = () => { DB.pin = ''; save(); parent('set'); };
  }

  /* ================= التنبيهات والتذكيرات ================= */
  const HADITH = [
    ['«تعاهدوا هذا القرآن، فوالذي نفس محمد بيده لهو أشد تفلّتًا من الإبل في عُقُلها»', 'متفق عليه'],
    ['«من قرأ حرفًا من كتاب الله فله به حسنة، والحسنة بعشر أمثالها»', 'رواه الترمذي'],
    ['«خيركم من تعلّم القرآن وعلّمه»', 'رواه البخاري'],
    ['«الماهر بالقرآن مع السفرة الكرام البررة، والذي يقرأ القرآن ويتتعتع فيه وهو عليه شاق له أجران»', 'متفق عليه'],
    ['«اقرؤوا القرآن، فإنه يأتي يوم القيامة شفيعًا لأصحابه»', 'رواه مسلم'],
  ];
  const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const hadith = (i) => HADITH[(dayNo() + (i || 0)) % HADITH.length];
  const daysSince = (t) => Math.floor((new Date(today()).getTime() - new Date(new Date(t).toDateString()).getTime()) / 864e5);
  function memCount(kidId) {
    const s = new Set();
    DB.programs.filter((x) => x.kidId === kidId && !x.stopped).forEach((pr) => (pr.type === 'hifz' ? fullPages(hifzMem(pr)) : poolPages(pr)).forEach((p) => s.add(p)));
    return s.size;
  }
  // حال الطفل اليوم: ماذا بقي عليه؟
  function kidDay(kidId) {
    const progs = DB.programs.filter((x) => x.kidId === kidId && !x.stopped);
    const hp = progs.find((x) => x.type === 'hifz'), rp = progs.find((x) => x.type === 'rev');
    const h = hp && isActiveDay(hp) && hp.hifz.lastDate !== today() ? nextHifz(hp) : null;
    const r = rp && isActiveDay(rp) && rp.rev.lastDate !== today() ? nextRev(rp) : null;
    const redo = progs.reduce((a, pr) => a + redoPages(pr).length, 0);
    const asgs = DB.assignments.filter((a) => a.kidId === kidId && !a.archived && a.date <= today()).filter((a) => { const st = asgStatus(a); return st.todo + st.redo > 0; });
    const plans = DB.plans.filter((x) => x.kidId === kidId && !x.stopped);
    const ss = DB.sessions.filter((s) => s.kidId === kidId && s.submitted);
    const last = ss.reduce((a, s) => Math.max(a, s.startedAt), 0);
    const partial = ss.filter((s) => s.tkey && !s.tkeyDone && s.pages.some((p) => p.partial && !p.merged) && !DB.sessions.some((x) => x.tkey === s.tkey && x.tkeyDone));
    const todo = [];
    if (h) todo.push('حفظ ' + rangeTitle(h.range));
    if (r) todo.push('مراجعة ' + ar(r.range.pages.length) + ' صفحات');
    if (asgs.length) todo.push(asgs.length === 1 ? asgs[0].title : ar(asgs.length) + ' أوراد');
    if (redo) todo.push('إعادة ' + ar(redo) + ' صفحة');
    return { hp, rp, h, r, redo, asgs, plans, last, partial, todo, mem: memCount(kidId), any: !!(progs.length || plans.length || DB.assignments.some((a) => a.kidId === kidId && !a.archived)), didToday: !!last && daysSince(last) === 0, streak: streak(kidId) };
  }
  // تنبيهات الطفل، الأهم أولًا
  function kidNudges(kid) {
    const d = kidDay(kid.id), out = [], H = hadith();
    if (d.redo) out.push({ key: 'redo', tone: 'red', title: 'ولي أمرك طلب إعادة ' + ar(d.redo) + ' صفحة', text: 'أعدها اليوم وهي ما زالت حاضرة في ذهنك.' });
    if (d.partial.length) out.push({ key: 'part', tone: 'gold', title: 'بدأت وردًا ولم تكمله', text: d.partial[0].title + ' · أكمل من حيث توقفت، لن تبدأ من الأول.' });
    if (d.mem >= 600 && !d.didToday) out.push({ key: 'khatim', tone: 'green', title: 'أنت تحفظ القرآن كله، ما شاء الله', text: 'خذ بالك، القرآن يتفلّت لو لم تراجعه. ' + HADITH[0][0] + ' ' + HADITH[0][1] + '.' });
    else if (d.mem && !d.rp && !d.didToday) out.push({ key: 'norev', tone: 'gold', title: 'راجع ما حفظته', text: 'تحفظ ' + ar(d.mem) + ' صفحة. المراجعة لن تأخذ وقتًا، وكل حرف تقرؤه بعشر حسنات في ميزانك.' });
    if (!d.mem && !d.any) out.push({ key: 'start', tone: 'green', title: 'ابدأ رحلتك مع القرآن', text: 'استمع لسورة قصيرة ثم سمِّعها. ' + HADITH[2][0] + ' ' + HADITH[2][1] + '.', act: 'listen', btn: 'ابدأ الآن' });
    if (d.todo.length && !out.some((x) => x.key === 'redo' && d.todo.length === 1)) {
      const gap = d.last ? daysSince(d.last) : 0;
      if (gap >= 3) out.push({ key: 'gap', tone: 'red', title: 'غبت عن التسميع ' + ar(gap) + ' أيام', text: 'ارجع اليوم ولو بصفحة. ورد اليوم: ' + d.todo.join(' · ') + '.' });
      else if (d.streak >= 2 && !d.didToday) out.push({ key: 'streak', tone: 'gold', title: 'عندك ' + ar(d.streak) + ' أيام متتالية', text: 'لا تقطعها اليوم. ورد اليوم: ' + d.todo.join(' · ') + '.' });
      else out.push({ key: 'today', tone: 'green', title: 'ورد اليوم', text: d.todo.join(' · ') + '. دقائق قليلة، وكل حرف بعشر حسنات.' });
    } else if (d.any && d.didToday && !d.redo && !d.partial.length) out.push({ key: 'done', tone: 'green', title: 'أتممت ورد اليوم، بارك الله فيك', text: H[0] + ' ' + H[1] + '.' });
    return out;
  }
  // تنبيهات ولي الأمر
  function parentNudges() {
    const out = [];
    if (!DB.kids.length) return [{ key: 'nokid', tone: 'gold', title: 'لم تضف أبناءك بعد', text: 'أضف اسم ابنك أو ابنتك لتبدأ تحديد الورد ومتابعة التسميع.', act: 'addkid', btn: 'إضافة' }];
    const pend = pendingReviews();
    if (pend) out.push({ key: 'pend', tone: 'gold', title: ar(pend) + ' تسميع بانتظار اعتمادك', text: 'استمع واعتمد، أو اطلب الإعادة؛ متابعتك تشجّعه.', act: 'review', btn: 'راجع' });
    DB.kids.forEach((k) => {
      const d = kidDay(k.id);
      if (!d.any) out.push({ key: 'noplan:' + k.id, tone: 'red', title: 'لم تحدد وردًا لـ' + k.name + ' بعد', text: 'اعمل له خطة حفظ أو خطة مراجعة، أو وردًا ليوم واحد.', act: 'hifz', btn: 'خطة' });
      else if (d.mem && !d.rp) out.push({ key: 'norev:' + k.id, tone: 'gold', title: k.name + ' يحفظ ' + ar(d.mem) + ' صفحة بلا خطة مراجعة', text: 'الحفظ بلا مراجعة يتفلّت. خطة المراجعة تبدأ بصفحات قليلة وتزيد تدريجيًا.', act: 'rev', btn: 'خطة مراجعة' });
      if (d.any && d.last && daysSince(d.last) >= 3) out.push({ key: 'gap:' + k.id, tone: 'red', title: k.name + ' لم يسمّع منذ ' + ar(daysSince(d.last)) + ' أيام', text: 'شجّعه يرجع اليوم ولو بصفحة واحدة.' });
    });
    if (DB.kids.length && !DB.pin) out.push({ key: 'pin', tone: 'blue', title: 'ضع رمزًا للوحة ولي الأمر', text: 'حتى لا يعتمد الطفل تسميعه بنفسه.', act: 'set', btn: 'الإعدادات' });
    return out;
  }
  const dismissed = (k) => (DB.dismiss || {})[k] === today();
  function nudgesHTML(list) {
    list = list.filter((n) => !dismissed(n.key)).slice(0, 3);
    return list.map((n) => '<div class="nudge ' + n.tone + '"><div class="grow"><b>' + esc(n.title) + '</b><div>' + esc(n.text) + '</div>' + (n.act ? '<button class="btn sm" data-nact="' + n.act + '" style="margin-top:8px">' + esc(n.btn) + '</button>' : '') + '</div><button class="x" data-ndis="' + esc(n.key) + '" aria-label="إخفاء اليوم">×</button></div>').join('');
  }
  function bindNudges(root, acts, redraw) {
    root.querySelectorAll('[data-ndis]').forEach((b) => (b.onclick = () => { DB.dismiss = DB.dismiss || {}; DB.dismiss[b.dataset.ndis] = today(); save(); redraw(); }));
    root.querySelectorAll('[data-nact]').forEach((b) => (b.onclick = () => acts[b.dataset.nact] && acts[b.dataset.nact]()));
  }

  // إشعارات الجهاز المجدولة (تظهر والتطبيق مغلق)
  const LN = () => (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins.LocalNotifications) || null;
  const at = (dayOff, hm) => { const [h, m] = hm.split(':').map(Number); const d = new Date(); d.setDate(d.getDate() + dayOff); d.setHours(h, m, 0, 0); return d; };
  let schedT = 0;
  function reschedule() { clearTimeout(schedT); schedT = setTimeout(doSchedule, 1500); }
  async function doSchedule() {
    const L = LN(); if (!L || !Q) return;
    try {
      const pend = await L.getPending(); if (pend.notifications.length) await L.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
      const S = DB.settings; if (!S.remind) return;
      const list = [], now = Date.now();
      const push = (id, when, title, body, extra) => { if (when.getTime() > now + 6e4) list.push({ id, title, body, schedule: { at: when, allowWhileIdle: true }, extra, smallIcon: 'ic_stat_tasmee', iconColor: '#17835f' }); };
      DB.kids.forEach((k, ki) => {
        const d = kidDay(k.id);
        for (let off = 0; off < 7; off++) {
          const H = hadith(off), base = 1000 + ki * 100 + off * 3;
          if (off === 0 && d.didToday && !d.redo && !d.partial.length) continue;
          let title, body;
          if (!d.any && !d.mem) { title = k.name + '، ابدأ رحلتك مع القرآن'; body = 'سورة قصيرة اليوم تستمع لها ثم تسمّعها. ' + H[0]; }
          else if (d.mem >= 600) { title = k.name + '، لا تنسَ مراجعة اليوم'; body = 'القرآن يتفلّت لو لم تراجعه، والمراجعة دقائق تُكتب في ميزان حسناتك.'; }
          else if (off === 0 && d.todo.length) { title = k.name + '، ورد اليوم في انتظارك'; body = d.todo.join(' · ') + '. دقائق قليلة، وكل حرف بعشر حسنات.'; }
          else { title = k.name + '، حان وقت وردك'; body = (d.rp || d.mem ? 'راجع ما حفظته؛ ' : '') + H[0] + ' ' + H[1]; }
          push(base, at(off, S.remKid), title, body, { kidId: k.id });
          if (off === 0 && !d.didToday && d.any) push(base + 1, at(0, S.remEve), d.streak >= 2 ? k.name + '، لا تقطع ' + ar(d.streak) + ' أيام متتالية' : k.name + '، لم تسمّع اليوم بعد', 'باقٍ من اليوم وقت يكفي لورد قصير.', { kidId: k.id });
        }
      });
      const pn = parentNudges().filter((n) => n.key !== 'pin');
      if (pn.length) push(900, at(new Date().getHours() >= +S.remPar.split(':')[0] ? 1 : 0, S.remPar), 'ولي الأمر · ' + pn[0].title, pn.slice(1).map((n) => n.title).join(' · ') || pn[0].text, { parent: 1 });
      // ملخص أسبوعي يوم الجمعة
      const fri = (5 - new Date().getDay() + 7) % 7 || 7;
      const sum = DB.kids.map((k) => { const n = DB.sessions.filter((s) => s.kidId === k.id && s.submitted && !s.noReview && now - s.startedAt < 7 * 864e5).reduce((a, s) => a + s.pages.filter((p) => !p.partial).length, 0); return k.name + ': ' + ar(n) + ' صفحة'; }).join(' · ');
      if (DB.kids.length) push(901, at(fri, '12:30'), 'ملخص أسبوع التسميع', sum, { parent: 1 });
      if (list.length) await L.schedule({ notifications: list });
    } catch (e) { console.warn('schedule', e); }
  }
  async function enableRemind() {
    const L = LN(); if (!L) return true;
    try { let p = await L.checkPermissions(); if (p.display !== 'granted') p = await L.requestPermissions(); return p.display === 'granted'; } catch (e) { return false; }
  }
  // تهنئة عند إتمام جزء
  function juzCheck(pr, before) {
    const kid = kidById(pr.kidId); if (!kid) return;
    const fp = new Set(fullPages(hifzMem(pr)));
    for (let j = 1; j <= 30; j++) {
      const ps = juzPages(j); if (!ps.every((p) => fp.has(p)) || ps.every((p) => before.has(p))) continue;
      const t = fp.size >= 604 ? 'أتمّ ' + kid.name + ' حفظ القرآن الكريم كاملًا، ما شاء الله تبارك الله' : 'أتمّ ' + kid.name + ' حفظ الجزء ' + ar(j) + '، بارك الله فيه';
      DB.notes.unshift({ id: uid(), text: t, at: Date.now(), read: false }); toast(t);
    }
  }

  /* ================= البدء ================= */
  loadQuran().then(() => {
    DB.assignments.forEach((a) => { if (!a.span) a.span = rangeSpan(a.range); });
    DB.sessions.forEach((s) => s.pages.forEach((p) => { if (!p.segs) { const pg = buildPages(s.range).find((x) => x.page === p.page); if (pg) p.segs = pg.segs; } }));
    save(); home();
    const L = LN();
    if (L) {
      try { L.addListener('localNotificationActionPerformed', (a) => { const x = (a.notification && a.notification.extra) || {}; if (R && R.session) return; if (x.kidId && kidById(x.kidId)) kidHome(x.kidId); else if (x.parent) withPin(() => parent('review')); }); } catch (e) {}
      if (DB.settings.remind && !DB.settings.remAsked) { DB.settings.remAsked = true; enableRemind().then(() => save()); }
      try { Capacitor.Plugins.App.addListener('appStateChange', (st) => { if (st.isActive) reschedule(); }); } catch (e) {}
    }
    reschedule();
  }).catch(() => { app.innerHTML = '<div class="boot">تعذّر تحميل نص المصحف.</div>'; });
})();

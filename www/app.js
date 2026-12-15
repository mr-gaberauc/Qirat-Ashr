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
    send: '<path d="M21 3L3 10.5l7 2.5 2.5 7z"/><path d="M10 13l11-10"/>',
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
  let Q = null, NAMES = [], IML = null, RUB = [], RUBSET = new Set(), OFF = [];
  const surahName = (s) => NAMES[s - 1] || String(s);
  async function loadQuran() {
    const [q, n, im, rb] = await Promise.all(['data/hafs.json', 'data/surahs.json', 'data/imlaei.json', 'data/rub.json'].map((u) => fetch(u).then((r) => r.json())));
    Q = q; NAMES = n; IML = im; RUB = rb; RUBSET = new Set(rb);
    let o = 0; OFF = Q.map((ay) => { const x = o; o += ay.length; return x; });
  }
  // رقم الآية في المصحف كله (من ٠)، وعكسه
  const gi = (s, a) => OFF[s - 1] + Math.max(1, Math.min(a, Q[s - 1].length)) - 1;
  function sa(g) { let s = 1; while (s < 114 && OFF[s] <= g) s++; return [s, g - OFF[s - 1] + 1]; }
  const ayText = (g) => { const [s, a] = sa(g); return Q[s - 1][a - 1][1].replace(/\xa0[٠-٩]+$/, ''); };
  const firstWords = (g, n) => ayText(g).replace(/۞\s*/g, '').split(/[\s\xa0]+/).slice(0, n || 2).join(' ');
  const rubOf = (g) => { let k = 0; while (k + 1 < RUB.length && RUB[k + 1] <= g) k++; return k; }; // ٠..٢٣٩
  const rubName = (k) => '«' + firstWords(RUB[k]) + '»';
  function toSegs(list) { const out = []; list.forEach((g) => { const l = out[out.length - 1]; if (l && g === l[1] + 1) l[1] = g; else out.push([g, g]); }); return out; }
  function spanText(f, t) {
    const [s1, a1] = sa(f), [s2, a2] = sa(t);
    return s1 === s2 ? 'سورة ' + surahName(s1) + ' ' + ar(a1) + (a2 > a1 ? '–' + ar(a2) : '') : 'من ' + surahName(s1) + ' ' + ar(a1) + ' إلى ' + surahName(s2) + ' ' + ar(a2);
  }
  function ayatOf(r) {
    const out = [];
    let g = -1;
    Q.forEach((ayat, si) => ayat.forEach(([a, t, pg, jz]) => {
      const s = si + 1; g++;
      const ok = r.kind === 'ay' ? r.segs.some((x) => g >= x[0] && g <= x[1]) : r.kind === 'plist' ? r.pages.includes(pg) : r.kind === 'ayat' ? s === r.s && a >= r.from && a <= r.to : r.kind === 'surah' ? s >= r.from && s <= (r.to || r.from) : r.kind === 'juz' ? jz >= r.from && jz <= (r.to || r.from) : pg >= r.from && pg <= (r.to || r.from);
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
    if (r.kind === 'ay') return r.segs.length <= 2 ? r.segs.map((x) => spanText(x[0], x[1])).join('، ') : 'مراجعة من ' + ar(r.segs.length) + ' مواضع';
    if (r.kind === 'plist') { const p = r.pages, c = p.every((x, i) => !i || x === p[i - 1] + 1); return p.length === 1 ? 'الصفحة ' + ar(p[0]) : c ? 'الصفحات ' + ar(p[0]) + '–' + ar(p[p.length - 1]) : ar(p.length) + ' صفحات للمراجعة'; }
    if (r.kind === 'ayat') return 'سورة ' + surahName(r.s) + ' ' + ar(r.from) + (r.to > r.from ? '–' + ar(r.to) : '');
    if (r.kind === 'surah') return r.to && r.to !== r.from ? 'من سورة ' + surahName(r.from) + ' إلى سورة ' + surahName(r.to) : 'سورة ' + surahName(r.from);
    if (r.kind === 'juz') return r.to && r.to !== r.from ? 'الأجزاء ' + ar(r.from) + '–' + ar(r.to) : 'الجزء ' + ar(r.from);
    return r.to && r.to !== r.from ? 'الصفحات ' + ar(r.from) + '–' + ar(r.to) : 'الصفحة ' + ar(r.from);
  }
  function rangeSpan(r) {
    const ay = ayatOf(r); if (!ay.length) return '';
    if (r.kind === 'ayat') return ar(ay.length) + ' آيات';
    if (r.kind === 'ay') {
      const f = r.segs[0][0], t = r.segs[r.segs.length - 1][1], w = ay.reduce((a, x) => a + (IML[x.s - 1][x.a - 1] || '').split(' ').length, 0);
      const rubs = r.segs.length === 1 && RUBSET.has(f) && (t + 1 >= 6236 || RUBSET.has(t + 1)) ? rubOf(t) - rubOf(f) + 1 : 0;
      return (rubs ? (rubs === 1 ? 'ربع ' : rubs === 2 ? 'ربعان من ' : rubs === 4 ? 'حزب من ' : ar(rubs) + ' أرباع من ') + rubName(rubOf(f)) + ' · ' : '') + 'نحو ' + fmtPages(Math.max(0.25, Math.round((w / 128.2) * 4) / 4));
    }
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
    if (isKidDev()) return kidHome(DB.me);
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
    stopRecite(); BACK = isKidDev() ? null : home;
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
    const kctx = kidCtx(kidId);
    const log = ss.slice().sort((a, b) => b.startedAt - a.startedAt).slice(0, 25).map((x) =>
      '<button class="logrow" data-sv="' + x.id + '"><div class="grow"><b>' + esc(segsText(sessionSegs(x), true)) + '</b><div class="sub">' + esc(whenText(x.startedAt)) + ' · ' + ar(x.pages.length) + ' صفحة' + (x.noReview ? '' : ' · ' + ar(avgScore(x)) + '٪') + '</div></div>' + statusIcon(x) + '</button>').join('');
    app.innerHTML =
      '<div class="hero"><div class="bar"><button class="ibtn" id="back">' + ic(isKidDev() ? 'gear' : 'back') + '</button><div class="grow"><p style="margin:0">السلام عليكم</p><h1>' + esc(kid.name) + '</h1></div>' + avatar(kid, 'lg') + '</div>' +
      '<div class="stats"><div class="stat"><b>' + ar(week) + '</b><span>صفحة هذا الأسبوع</span></div><div class="stat"><b>' + ar(streak(kidId)) + '</b><span>أيام متتالية</span></div><div class="stat"><b>' + (acc ? ar(acc) + '٪' : '—') + '</b><span>متوسط الدقة</span></div></div></div>' +
      '<div class="wrap"><div id="nud">' + nudgesHTML(kidNudges(kid)) + '</div>' + (progs.length ? '<div class="h2">ورد اليوم</div>' + progs.sort((a, b) => (a.type === 'hifz' ? -1 : 1)).map((x) => programCard(x, true)).join('') : '') +
      (isKidDev() ? (() => { const n = unsentSessions(kidId).length; return '<div class="card row link"><div class="grow"><b>ولي الأمر</b><div class="sub">' + (n ? ar(n) + ' تسميع لم يصل لولي أمرك بعد' : 'كل تسميعك وصل لولي أمرك') + (DB.lastRecvParent ? ' · آخر ورد منه ' + esc(whenText(DB.lastRecvParent)) : '') + '</div></div><button class="btn sm' + (n ? '' : ' soft') + '" id="toP">' + ic('send', ' style="width:18px;height:18px"') + 'ابعت</button></div>'; })() : '') +
      '<div class="h2">نجومي وأوسمتي</div>' + badgesHTML(kidId, kctx) +
      (plans.length || !progs.length ? '<div class="h2">خطة الحفظ</div>' + (plans.map((x) => planCard(x, true)).join('') || '<div class="card empty" style="padding:18px">' + ic('book') + '<div>لا توجد خطة حفظ بعد. يضيفها ولي أمرك من لوحته ← «الحفظ».</div></div>') : '') +
      '<div class="h2">أوراد المراجعة</div>' + (open.map(card).join('') || '<div class="card empty" style="padding:18px">' + ic('list') + '<div>لا يوجد وِرد مراجعة الآن.</div></div>') +
      (done.length ? '<details class="card"><summary>' + ic('check') + 'أوراد منجزة (' + ar(done.length) + ')</summary>' + done.map(card).join('') + '</details>' : '') +
      '<div class="h2">تسميع حر واستماع</div><div class="two"><button class="btn soft" id="free">' + ic('mic') + 'سمِّع سورة</button><button class="btn soft" id="lis">' + ic('head') + 'استمع واحفظ</button></div>' +
      '<div class="h2">سجلّي</div>' + (log ? '<div class="card" style="padding:4px 12px">' + log + '</div>' : '<div class="card empty" style="padding:18px">لم تسمّع شيئًا بعد.</div>') + '</div>';
    $('back').onclick = isKidDev() ? () => withPin(() => parent('set')) : home;
    if ($('toP')) $('toP').onclick = sendToParent;
    bindNudges($('nud'), { listen: () => pickListen(kidId), sendp: sendToParent }, () => kidHome(kidId));
    $('allB').onclick = () => allBadges(kctx);
    app.querySelectorAll('[data-cert]').forEach((b) => (b.onclick = () => certificate(kid, +b.dataset.cert)));
    celebrate(kid, kctx);
    $('lis').onclick = () => pickListen(kidId);
    $('free').onclick = () => pickSurah((s) => pickAyah(s, (a) => startRecite({ kidId, range: a > 1 ? { kind: 'ayat', s, from: a, to: Q[s - 1].length } : { kind: 'surah', from: s }, free: true, title: 'سورة ' + surahName(s) + (a > 1 ? ' من الآية ' + ar(a) : ''), tkey: 'free:' + kidId + ':' + s + ':' + a + ':' + Date.now() })), true);
    app.querySelectorAll('[data-prr]').forEach((b) => (b.onclick = () => { const pr = DB.programs.find((x) => x.id === b.dataset.prr), r = nextRev(pr); if (r) startRecite({ kidId, range: r.range, title: 'مراجعة: ' + rangeTitle(r.range), programId: pr.id, part: 'rev', revWraps: r.wraps, revSeqLast: r.seqLast, tkey: revKey(pr, r) }); }));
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

  // من أين يبدأ؟ (أزرار سريعة لبدايات الأرباع والصفحات + رقم آية)
  function pickAyah(s, cb) {
    const n = Q[s - 1].length;
    if (n <= 8) return cb(1);
    const marks = [];
    Q[s - 1].forEach(([a, t, pg], i) => { const g = gi(s, a); if (a > 1 && (RUBSET.has(g) || (i && Q[s - 1][i - 1][2] !== pg))) marks.push({ a, rub: RUBSET.has(g), pg }); });
    openModal('<h2>سورة ' + esc(surahName(s)) + '</h2><button class="btn block" id="a1">' + ic('mic') + 'من أول السورة</button>' +
      '<div class="field" style="margin-top:14px"><label>أو من آية</label><div class="two" style="grid-template-columns:1fr auto"><input type="number" inputmode="numeric" id="aN" min="1" max="' + n + '" placeholder="رقم الآية (١–' + ar(n) + ')"><button class="btn" id="aGo">ابدأ</button></div><div class="sub" id="aI" style="margin-top:4px"></div></div>' +
      (marks.length ? '<div class="h3" style="margin:10px 0 6px">بدايات الأرباع والصفحات</div><div class="sl" style="max-height:38vh">' + marks.map((m) => '<button data-a="' + m.a + '"><span class="n">' + ar(m.a) + '</span>' + (m.rub ? '<b>ربع</b> ' : '') + '«' + esc(firstWords(gi(s, m.a), 3)) + '»<span class="meta">ص ' + ar(m.pg) + '</span></button>').join('') + '</div>' : ''), (sh) => {
      const go = (a) => { closeModal(); cb(Math.max(1, Math.min(n, a || 1))); };
      $('a1').onclick = () => go(1);
      $('aN').oninput = () => { const a = Math.min(n, +$('aN').value || 1); $('aI').textContent = '«' + firstWords(gi(s, a), 4) + '» · ص ' + ar(Q[s - 1][a - 1][2]); };
      $('aGo').onclick = () => go(+$('aN').value);
      sh.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => go(+b.dataset.a)));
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
    const session = { id: uid(), kidId: o.kidId, tkey: o.tkey || null, programId: o.programId || null, part: o.part || null, portionEnd: o.portionEnd, revWraps: o.revWraps || undefined, revSeqLast: o.revSeqLast, purpose: o.purpose || 'recite', target: o.target || null, noReview: o.purpose === 'read' || undefined, planId: o.planId || null, assignmentId: o.assignmentId || null, title: o.title, range: o.range, free: o.free || undefined, startedAt: Date.now(), pages: [], submitted: false };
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
    const page = R.pages[R.pi], from = R.clipFrom || 0, to = Math.min(R.matcher.hi, page.words.length) - 1, id = R.curClip;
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
      $('trk').style.width = ((pi + R.matcher.hi / page.words.length) / R.pages.length) * 100 + '%';
    };
    const cuts = surahCuts(page);
    const cur = () => {
      spans.forEach((s) => s.classList.remove('cur'));
      const c = spans[R.matcher.pos];
      if (c) { c.classList.add('cur'); const r = c.getBoundingClientRect(); if (r.bottom > innerHeight - 200 || r.top < 110) scrollBy({ top: r.top - innerHeight / 3, behavior: 'smooth' }); }
      meta();
      // انتهت سورة داخل الصفحة: نغلق ملفها ونبدأ ملف السورة التالية
      const k = cuts.find((i) => i >= (R.clipFrom || 0) && R.matcher.hi > i);
      if (k != null && !R.matcher.done && !R.cutting) { R.cutting = true; cutClip(nextClipId(page.page)).then((cl) => { if (R) { if (cl) R.pageClips.push(cl); R.cutting = false; } }); }
    };
    R.matcher = new E.Matcher(page.words, page.keys, {
      onChange: (i, st) => { const el = spans[i]; if (!el) return; R.matcherTouched = true; if (st === 'doubt-pending') return el.classList.add('dp'); el.className = 'w s' + st; cur(); },
      onDone: () => pageDone(),
      onJump: () => cur(),
      free: !!R.session.free,
    });
    // الضغط على كلمة أو رقم آية: يبدأ القارئ من هناك
    q.onclick = (e) => {
      const el = e.target.closest('.w, .num'); if (!el || !R || !R.matcher) return;
      let wi;
      if (el.classList.contains('num')) { const s = +el.dataset.s, a = +el.dataset.a; wi = page.wordAyah.findIndex((x) => x[0] === s && x[1] > a || x[0] > s); if (wi < 0) return; }
      else wi = +el.dataset.i;
      const ay = page.wordAyah[wi], first = page.wordAyah.findIndex((x) => x[0] === ay[0] && x[1] === ay[1]);
      const back = wi < R.matcher.pos;
      openModal('<h2>' + (back ? 'تعيد من هنا؟' : 'تبدأ من هنا؟') + '</h2><p class="note">' + esc(surahName(ay[0])) + ' · الآية ' + ar(ay[1]) + (back ? '<br>ما قرأته قبل كده يفضل محفوظ، ولو صحّحت كلمة غلطت فيها هتتعلّم إنك صحّحتها.' : R.session.free ? '' : '<br>الكلمات اللي هتتخطاها هتتحسب غير مقروءة.') + '</p>' +
        '<div class="btns"><button class="btn" id="jA">من أول الآية</button>' + (first !== wi ? '<button class="btn soft" id="jW">من هذه الكلمة</button>' : '') + '<button class="btn line" id="jN">إلغاء</button></div>', () => {
        const go = (w) => { closeModal(); R.matcher.jump(w); toast(back ? 'رجعنا، كمّل من هنا' : 'ابدأ من هنا'); };
        $('jA').onclick = () => go(first); if ($('jW')) $('jW').onclick = () => go(wi); $('jN').onclick = closeModal;
      });
    };
    if (prev) R.matcher.consumed = Object.assign({}, prev.consumed);
    R.pageClips = []; R.clipFrom = 0; R.curClip = nextClipId(page.page); R.prevPart = null;
    // إكمال صفحة بدأها في جلسة سابقة
    const pp = R.resume && R.resume[page.page];
    if (pp && pp.states && pp.pos) {
      R.prevPart = pp; R.resumed = true;
      R.matcher.state = pp.states.slice(); R.matcher.pos = pp.pos; R.matcher.hi = pp.hi || pp.pos; R.matcher.from = pp.from || 0; R.matcher.heard = Object.assign({}, pp.heard || {}); R.matcher.extra = Object.assign({}, pp.extra || {});
      R.matcher.state.forEach((st, i) => { if (spans[i]) spans[i].className = 'w s' + st; });
      R.clipFrom = pp.pos;
    }
    cur();
    scrollTo({ top: 0 });
  }
  function pageResult(partial) {
    const page = R.pages[R.pi];
    const upto = partial ? R.matcher.hi - 1 : page.words.length - 1;
    const r = { page: page.page, at: Date.now(), pos: R.matcher.hi, hi: R.matcher.hi, from: R.matcher.from || undefined, states: R.matcher.state.slice(), heard: Object.assign({}, R.matcher.heard), extra: Object.assign({}, R.matcher.extra), summary: R.matcher.summary(), engine: R.engine, segs: readSegs(page, upto) };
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
    const resumedNoNew = R.prevPart && R.matcher.hi === R.prevPart.pos;
    const partial = !allDone && R.matcher && R.matcher.hi > 0 && !R.matcher.done && !resumedNoNew;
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
  function poolSet(pr) {
    const m = setOfPages(pr.memPages);
    (pr.memAyat || []).forEach(([f, t]) => { for (let i = f; i <= t; i++) m.add(i); });
    if (pr.rev.linkHifz) { const h = kidHifz(pr.kidId); if (h) hifzMem(h).forEach((i) => m.add(i)); }
    return m;
  }
  const poolPages = (pr) => fullPages(poolSet(pr));
  const poolAyat = (pr) => [...poolSet(pr)].sort((a, b) => a - b);
  // يبدأ ورد المراجعة من أي آية، وينتهي عند آخر صفحة أو آخر ربع أو آخر آية حسب اختيار ولي الأمر
  const unitEnd = (unit, i) => unit === 'ayah' || i + 1 >= 6236 || (unit === 'rub' ? RUBSET.has(i + 1) : ayList()[i + 1].pg !== ayList()[i].pg);
  function revPos(pr) { if (pr.rev.pos === undefined) { const L = ayList(), i = L.findIndex((x) => x.pg >= (pr.rev.next || 0)); pr.rev.pos = i < 0 ? 0 : i; } return pr.rev.pos; }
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
    const pool = poolAyat(pr); if (!pool.length) return null;
    const L = ayList(), unit = pr.rev.unit || 'page', target = Math.max(0.25, pr.rev.per) * WPP;
    let k = pool.findIndex((i) => i >= revPos(pr)); if (k < 0) k = 0;
    let words = 0, j = k;
    for (; j < pool.length; j++) { words += L[pool[j]].w; if (words >= target * 0.85 && unitEnd(unit, pool[j])) break; if (words >= target * 2.2) break; }
    if (j >= pool.length) j = pool.length - 1;
    const seq = pool.slice(k, j + 1), seqPages = [...new Set(seq.map((i) => L[i].pg))];
    const weak = weakDue(pr, seqPages), weakAy = pool.filter((i) => weak.includes(L[i].pg) && (i < pool[k] || i > pool[j]));
    return { range: { kind: 'ay', segs: toSegs([...new Set(seq.concat(weakAy))].sort((a, b) => a - b)) }, weak, seqLast: pool[j], wraps: j >= pool.length - 1, pool: pool.length };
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
      pr.rev.lastDate = today();
      if (sess.revWraps) { pr.rev.pos = 0; pr.rev.cycle = (pr.rev.cycle || 1) + 1; pr.rev.per = Math.min(pr.rev.max, pr.rev.per * (1 + pr.rev.growth)); }
      else pr.rev.pos = (sess.revSeqLast !== undefined ? sess.revSeqLast : revPos(pr)) + 1;
    } else if (sess.part === 'redo') {
      DB.sessions.filter((x) => x.programId === pr.id).forEach((x) => x.pages.forEach((p) => { if (p.decision === 'redo' && sess.range.pages.includes(p.page)) p.redoneAt = Date.now(); }));
    }
  }
  const fmtPages = (n) => { const w = Math.floor(n), f = n - w; const fr = f >= 0.7 ? 'ثلاثة أرباع' : f >= 0.45 ? 'نصف' : f >= 0.2 ? 'ربع' : ''; if (!w) return fr ? fr + ' صفحة' : 'صفحة'; return (w === 1 ? 'صفحة' : w === 2 ? 'صفحتان' : ar(w) + ' صفحات') + (fr ? ' و' + fr : ''); };
  const doneMark = (t) => '<b>' + ic('check', ' style="width:16px;height:16px;vertical-align:-3px;color:#17835f"') + ' ' + t + '</b>';
  const hifzKey = (pr, h) => 'prh:' + pr.id + ':' + h.start;
  const revKey = (pr, r) => 'prr:' + pr.id + ':' + r.range.segs.map((x) => x.join('-')).join('_');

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
        else { const cont = hasPartial(revKey(pr, r)); body += '<div class="row"><div class="grow"><h3>' + esc(rangeTitle(r.range)) + '</h3><div class="sub">' + esc(rangeSpan(r.range)) + '</div>' + (r.weak.length ? '<div class="sub" style="color:#b0832c">ومعها ' + (r.weak.length === 1 ? 'صفحة تثبيت' : ar(r.weak.length) + ' صفحات تثبيت') + ' (' + r.weak.map(ar).join('، ') + ') أخطأت فيها من قبل</div>' : '') + '</div><button class="btn sm" data-prr="' + pr.id + '">' + ic('mic', ' style="width:18px;height:18px"') + (cont ? 'أكمل' : 'سمِّع') + '</button></div>' + (cont ? '<p class="sub" style="margin:6px 0 0">بدأت هذه المراجعة، وستكمل من حيث توقفت.</p>' : ''); }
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
    return '<div class="card plan"><div class="row">' + avatar(kid, 'sm') + '<div class="grow"><h3>خطة مراجعة · ' + esc(kid ? kid.name : '') + '</h3><div class="sub">يراجع ' + ar(pool) + ' صفحة · ' + ar(daysW) + ' أيام أسبوعيًا' + (pr.rev.linkHifz ? ' · يضاف إليها ما يحفظه' : '') + (pr.rev.smart === false ? '' : ' · ذكية') + '</div></div></div>' +
      '<div class="pline">' + (pr.rev.unit === 'rub' ? 'نحو ' + ar(Math.max(1, Math.round(pr.rev.per / 2.52))) + ' أرباع' : fmtPages(pr.rev.per)) + ' يوميًا' + (pr.rev.unit === 'rub' ? ' (ينتهي بآخر ربع)' : pr.rev.unit === 'ayah' ? '' : ' (ينتهي بآخر صفحة)') + ' · الدورة ' + ar(pr.rev.cycle || 1) + ' · تزيد ' + ar(Math.round(pr.rev.growth * 100)) + '٪ بعد كل دورة حتى ' + ar(Math.round(pr.rev.max)) + ' صفحة' + (r ? ' · التالي: ' + esc(rangeTitle(r.range)) : '') + '</div>' +
      '<div class="btns" style="margin-top:8px"><button class="btn sm soft" data-rpos="' + pr.id + '">تغيير موضع البداية</button></div>' +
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
  // اختيار موضع: سورة + آية
  const sOptsHTML = (sel) => NAMES.map((n, i) => '<option value="' + (i + 1) + '"' + (i + 1 === sel ? ' selected' : '') + '>' + ar(i + 1) + ' – ' + esc(n) + '</option>').join('');
  const posFields = (id, lab, s, a, end) => '<div class="field"><label>' + lab + '</label><div class="two" style="grid-template-columns:1fr 92px"><select id="' + id + 'S">' + sOptsHTML(s || 1) + '</select><input type="number" inputmode="numeric" id="' + id + 'A" min="1" value="' + (a || '') + '" placeholder="' + (end ? 'آخرها' : 'آية ١') + '"></div><div class="sub" id="' + id + 'I" style="margin-top:4px"></div></div>';
  function bindPos(id, cb) {
    const end = $(id + 'A').placeholder === 'آخرها';
    const val = () => { const s = +$(id + 'S').value, mx = Q[s - 1].length, v = +$(id + 'A').value; return Math.min(mx, v || (end ? mx : 1)); };
    const f = () => { const s = +$(id + 'S').value, mx = Q[s - 1].length, a = val(); $(id + 'A').max = mx; const bad = +$(id + 'A').value > mx; const g = gi(s, a); $(id + 'I').innerHTML = (bad ? '<b style="color:var(--red)">سورة ' + esc(surahName(s)) + ' ' + ar(mx) + ' آية فقط</b> · ' : '') + 'آية ' + ar(a) + ' · الصفحة ' + ar(ayList()[g].pg) + ' · «' + esc(firstWords(g, 4)) + '»' + (RUBSET.has(g) ? ' · بداية ربع' : ''); cb && cb(g); };
    $(id + 'S').onchange = f; $(id + 'A').oninput = f; $(id + 'A').onfocus = () => $(id + 'A').select(); f();
    return () => gi(+$(id + 'S').value, val());
  }
  const memPagesOf = (st) => { const s = new Set(); st.mem.forEach((j) => juzPages(j).forEach((p) => s.add(p))); return [...s].sort((a, b) => a - b); };

  // خطة الحفظ: ما يحفظه الآن، اتجاه الحفظ، ومدة الختم ← الورد اليومي
  function hifzWizard() {
    const st = { kid: DB.kids[0].id, mem: new Set(), dir: 'back', days: 6, goal: 12, per: null, rl: 3, rr: 3 };
    openModal('<h2>خطة حفظ</h2><div class="field"><label>الابن</label><select id="wK">' + DB.kids.map((k) => '<option value="' + k.id + '">' + esc(k.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>ماذا يحفظ الآن؟ (لن تُكرَّر في الحفظ الجديد)</label>' + juzPicker() + '</div>' +
      '<div class="field"><label>يبدأ الحفظ الجديد</label>' + segBtns('wDir', ['back', 'fwd'], st.dir, (v) => (v === 'back' ? 'من الناس صعودًا' : 'من الفاتحة للأمام')) + '</div>' +
      '<div class="field"><label>موضع بداية الحفظ الجديد</label>' + segBtns('hB', ['0', '1'], '0', (v) => (v === '1' ? 'آية أحددها' : 'تلقائي')) + '</div><div id="hBb" style="display:none">' + posFields('hP0', 'يبدأ من', 78, 1) + '</div>' +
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
      let getB = null;
      sh.querySelectorAll('#hB button').forEach((b) => (b.onclick = () => { st.start = b.dataset.v === '1'; sh.querySelectorAll('#hB button').forEach((x) => x.classList.toggle('on', x === b)); $('hBb').style.display = st.start ? '' : 'none'; if (st.start && !getB) getB = bindPos('hP0'); }));
      bind('wDir', 'dir'); bind('wD', 'days'); bind('wRl', 'rl'); bind('wRr', 'rr');
      bind('wG', 'goal', () => { st.per = null; sh.querySelectorAll('#wP button').forEach((x) => x.classList.remove('on')); });
      bind('wP', 'per', () => sh.querySelectorAll('#wG button').forEach((x) => x.classList.remove('on')));
      sum();
      $('wOk').onclick = () => {
        DB.programs.forEach((x) => { if (x.type === 'hifz' && x.kidId === st.kid && !x.stopped) { x.stopped = true; x.stoppedAt = Date.now(); } });
        DB.programs.push({ id: uid(), type: 'hifz', kidId: st.kid, createdAt: Date.now(), memPages: memPagesOf(st), days: [0, 1, 2, 3, 4, 5, 6].filter((d) => !daysOff(st.days).includes(d)),
          hifz: { dir: st.dir, idx: st.start && getB ? Math.max(0, order(st.dir).indexOf(getB())) : 0, per: st.perUsed, reqListen: st.rl, reqRead: st.rr } });
        save(); closeModal(); toast('تم اعتماد خطة الحفظ'); parent('hifz');
      };
    });
  }

  // خطة المراجعة: المحفوظ، وورد يومي يزيد بعد كل دورة
  function revWizard() {
    const st = { kid: DB.kids[0].id, mem: new Set(), days: 7, rev: 10, growth: 0.2, max: 20, link: true, unit: 'page', rubs: 4, extra: false, start: false };
    const prefill = () => { st.mem = new Set(); const h = kidHifz(st.kid); if (h) { const fp = new Set(fullPages(hifzMem(h))); for (let j = 1; j <= 30; j++) if (juzPages(j).every((p) => fp.has(p))) st.mem.add(j); } };
    prefill();
    openModal('<h2>خطة مراجعة</h2><div class="field"><label>الابن</label><select id="wK">' + DB.kids.map((k) => '<option value="' + k.id + '">' + esc(k.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>ما الذي يراجعه؟ (الأجزاء التي يحفظها)</label>' + juzPicker() + '</div>' +
      '<div class="field"><label>يحفظ أيضًا جزءًا غير كامل؟</label>' + segBtns('wX', ['0', '1'], '0', (v) => (v === '1' ? 'نعم، حدد من آية إلى آية' : 'لا')) + '</div><div id="wXb" style="display:none">' + posFields('wX1', 'من سورة', 1, '') + posFields('wX2', 'إلى سورة', 1, '', true) + '</div>' +
      '<div class="field"><label>تقسيم ورد المراجعة</label>' + segBtns('wU', ['page', 'rub', 'ayah'], st.unit, (v) => (v === 'page' ? 'ينتهي بآخر صفحة' : v === 'rub' ? 'بالأرباع' : 'بالآيات')) + '</div>' +
      '<div class="field" id="wRp"><label>يبدأ بكم صفحة يوميًا؟</label>' + segBtns('wR', [0.5, 1, 2, 3, 5, 10, 15, 20], st.rev, (v) => (v === 0.5 ? 'نصف' : ar(v))) + '</div>' +
      '<div class="field" id="wRr" style="display:none"><label>يبدأ بكم ربع يوميًا؟</label>' + segBtns('wRb', [1, 2, 3, 4, 8], st.rubs, (v) => (v === 1 ? 'ربع' : v === 2 ? 'ربعان' : v === 4 ? 'حزب' : v === 8 ? 'حزبان' : ar(v) + ' أرباع')) + '</div>' +
      '<div class="field"><label>تبدأ المراجعة من</label>' + segBtns('wB', ['0', '1'], '0', (v) => (v === '1' ? 'آية أحددها' : 'أول المحفوظ')) + '</div><div id="wBb" style="display:none">' + posFields('wP0', 'من', 9, 93) + '</div>' +
      '<div class="two"><div class="field"><label>زيادة بعد كل دورة</label>' + segBtns('wGr', [0, 0.1, 0.2, 0.3], st.growth, (v) => (v ? ar(v * 100) + '٪' : 'لا')) + '</div><div class="field"><label>حد أقصى يوميًا</label>' + segBtns('wM', [10, 20, 30, 40], st.max, (v) => ar(v)) + '</div></div>' +
      '<div class="field"><label>أيام المراجعة في الأسبوع</label>' + segBtns('wD', [5, 6, 7], st.days, (v) => ar(v) + ' أيام') + '</div>' +
      '<div class="field"><label>المراجعة الذكية</label>' + segBtns('wS', ['1', '0'], '1', (v) => (v === '1' ? 'الصفحات الضعيفة ترجع أسرع' : 'بالترتيب فقط')) + '</div>' +
      '<div class="field"><label>ما يحفظه في خطة الحفظ</label>' + segBtns('wL', ['1', '0'], '1', (v) => (v === '1' ? 'يدخل المراجعة تلقائيًا' : 'لا يدخل')) + '</div>' +
      '<div class="note" id="wSum"></div><button class="btn block" id="wOk" style="margin-top:12px">اعتماد خطة المراجعة</button>', (sh) => {
      const sum = () => {
        const n = memPagesOf(st).length + (st.extra && getX ? Math.round((ayList().slice(getX[0](), getX[1]() + 1).reduce((a, x) => a + x.w, 0)) / WPP) : 0);
        $('wJs').textContent = st.mem.size ? ar(st.mem.size) + ' جزءًا (' + ar(n) + ' صفحة)' : 'لم تحدد أجزاء';
        let per = st.unit === 'rub' ? st.rubs * 2.52 : st.rev, left = n, days = 0, cyc = 0;
        const lines = [];
        while (n && cyc < 4) { const d = Math.ceil(left / per); days += d; cyc++; lines.push('الدورة ' + ar(cyc) + ': ' + (st.unit === 'rub' ? 'نحو ' + ar(Math.max(1, Math.round(per / 2.52))) + ' أرباع' : fmtPages(per)) + ' يوميًا ← ' + ar(d) + ' يومًا'); per = Math.min(st.max, per * (1 + st.growth)); }
        $('wSum').innerHTML = n ? '<b>المقترح:</b> يراجع ' + ar(n) + ' صفحة<br>' + lines.join('<br>') + (st.link ? '<br>وكل صفحة يتمّ حفظها تدخل المراجعة تلقائيًا.' : '') : 'اختر الأجزاء التي يحفظها، أو اترك الربط بخطة الحفظ لتبدأ المراجعة مع أول صفحة يحفظها.';
      };
      const bind = wizardBase(sh, st, sum);
      st.smart = true; sh.querySelectorAll('#wS button').forEach((b) => (b.onclick = () => { st.smart = b.dataset.v === '1'; sh.querySelectorAll('#wS button').forEach((x) => x.classList.toggle('on', x === b)); }));
      bind('wR', 'rev'); bind('wRb', 'rubs'); bind('wGr', 'growth'); bind('wM', 'max'); bind('wD', 'days');
      let getX = null, getB = null;
      bind('wU', 'unit', () => { $('wRp').style.display = st.unit === 'rub' ? 'none' : ''; $('wRr').style.display = st.unit === 'rub' ? '' : 'none'; });
      sh.querySelectorAll('#wX button').forEach((b) => (b.onclick = () => { st.extra = b.dataset.v === '1'; sh.querySelectorAll('#wX button').forEach((x) => x.classList.toggle('on', x === b)); $('wXb').style.display = st.extra ? '' : 'none'; if (st.extra && !getX) getX = [bindPos('wX1', sum), bindPos('wX2', sum)]; sum(); }));
      sh.querySelectorAll('#wB button').forEach((b) => (b.onclick = () => { st.start = b.dataset.v === '1'; sh.querySelectorAll('#wB button').forEach((x) => x.classList.toggle('on', x === b)); $('wBb').style.display = st.start ? '' : 'none'; if (st.start && !getB) getB = bindPos('wP0'); }));
      sh.querySelectorAll('#wL button').forEach((b) => (b.onclick = () => { st.link = b.dataset.v === '1'; sh.querySelectorAll('#wL button').forEach((x) => x.classList.toggle('on', x === b)); sum(); }));
      $('wK').onchange = () => { st.kid = $('wK').value; prefill(); sh.querySelectorAll('#wJ button').forEach((b) => b.classList.toggle('on', st.mem.has(+b.dataset.j))); sum(); };
      sum();
      $('wOk').onclick = () => {
        DB.programs.forEach((x) => { if (x.type === 'rev' && x.kidId === st.kid && !x.stopped) { x.stopped = true; x.stoppedAt = Date.now(); } });
        const memAyat = st.extra && getX ? [[Math.min(getX[0](), getX[1]()), Math.max(getX[0](), getX[1]())]] : [];
        DB.programs.push({ id: uid(), type: 'rev', kidId: st.kid, createdAt: Date.now(), memPages: memPagesOf(st), memAyat, days: [0, 1, 2, 3, 4, 5, 6].filter((d) => !daysOff(st.days).includes(d)),
          rev: { per: st.unit === 'rub' ? st.rubs * 2.52 : st.rev, growth: st.growth, max: Math.max(st.max, st.unit === 'rub' ? st.rubs * 2.52 : st.rev), unit: st.unit, pos: st.start && getB ? getB() : 0, posSetAt: Date.now(), cycle: 1, linkHifz: st.link, smart: st.smart } });
        save(); closeModal(); toast('تم اعتماد خطة المراجعة'); parent('hifz');
      };
    });
  }

  /* ================= ولي الأمر ================= */
  let tab = 'review';
  function parent(t) {
    stopRecite(); BACK = home;
    if (t) tab = t;
    if (isKidDev()) tab = 'set';
    const pend = pendingReviews();
    app.innerHTML =
      '<div class="hero" style="padding-bottom:42px"><div class="bar"><button class="ibtn" id="back">' + ic('back') + '</button><div class="grow"><h1>ولي الأمر</h1><p>تابع مراجعة أبنائك واعتمدها</p></div>' +
      '<button class="ibtn" id="bell">' + ic('bell') + (unread() ? '<span class="badge">' + ar(unread()) + '</span>' : '') + '</button></div></div>' +
      '<div class="seg tabs"><button data-t="review">' + ic('head', ' style="width:18px;height:18px"') + 'المراجعة' + (pend ? '<span class="badge">' + ar(pend) + '</span>' : '') + '</button><button data-t="plan">' + ic('list', ' style="width:18px;height:18px"') + 'الأوراد</button><button data-t="hifz">' + ic('book', ' style="width:18px;height:18px"') + 'الحفظ</button><button data-t="kids">' + ic('users', ' style="width:18px;height:18px"') + 'الأبناء</button><button data-t="set" aria-label="الإعدادات">' + ic('gear', ' style="width:18px;height:18px"') + '</button></div>' +
      '<div class="wrap">' + (tab === 'review' ? '<div id="nud">' + nudgesHTML(parentNudges()) + '</div>' : '') + '<div id="pb"></div></div>';
    $('back').onclick = home; $('bell').onclick = notes;
    if ($('nud')) bindNudges($('nud'), { addkid: () => kidSheet(null, () => parent('kids')), review: () => $('pb').scrollIntoView({ behavior: 'smooth' }), hifz: () => parent('hifz'), rev: revWizard, set: () => parent('set') }, () => parent('review'));
    app.querySelectorAll('[data-t]').forEach((b) => { b.classList.toggle('on', b.dataset.t === tab); b.onclick = () => parent(b.dataset.t); if (isKidDev() && b.dataset.t !== 'set') b.style.display = 'none'; });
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
    el.innerHTML = (DB.kids.length ? '<div class="h2">تقرير الأسبوع</div><div class="btns">' + DB.kids.map((k) => '<button class="kchip" data-rep="' + k.id + '">' + avatar(k, 'sm') + esc(k.name) + '</button>').join('') + '</div>' : '') + '<div class="h2">بانتظار اعتمادك</div>' + (pend.map(sessCard).join('') || '<div class="card empty">' + ic('check') + '<div>لا توجد مراجعات جديدة</div></div>') + (done.length ? '<div class="h2">تمت مراجعتها</div>' + done.map(sessCard).join('') : '');
    el.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => review(b.dataset.s)));
    el.querySelectorAll('[data-rep]').forEach((b) => (b.onclick = () => report(b.dataset.rep)));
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
        c.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { p.decision = b.dataset.d || undefined; p.decidedAt = Date.now(); if (p.decision === 'approved' && DB.settings.autoDel) deleteAudio(s, p); planProgress(s); save(); draw(); }));
        c.querySelectorAll('.rv .w').forEach((w) => (w.onclick = () => wordSheet(p, +w.dataset.i, pg, () => { recalc(p); p.edited = true; p.decidedAt = Date.now(); save(); open = true; draw(); })));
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
    $('apAll').onclick = () => { s.pages.forEach((p) => { if (!p.decision) { p.decision = 'approved'; p.decidedAt = Date.now(); if (DB.settings.autoDel) deleteAudio(s, p); } }); planProgress(s); save(); toast('تم اعتماد الصفحات'); review(id); };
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
    el.querySelectorAll('[data-pdel]').forEach((b) => (b.onclick = () => { Object.assign(DB.plans.find((x) => x.id === b.dataset.pdel), { stopped: true, stoppedAt: Date.now() }); save(); parent('plan'); }));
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
    el.querySelectorAll('[data-pdel]').forEach((b) => (b.onclick = () => { Object.assign(DB.plans.find((x) => x.id === b.dataset.pdel), { stopped: true, stoppedAt: Date.now() }); save(); parent('hifz'); }));
    el.querySelectorAll('[data-rpos]').forEach((b) => (b.onclick = () => { const pr = DB.programs.find((x) => x.id === b.dataset.rpos), [s0, a0] = sa(revPos(pr));
      openModal('<h2>من أين يكمل المراجعة؟</h2>' + posFields('cp', 'يبدأ ورد المراجعة القادم من', s0, a0) + '<button class="btn block" id="cpOk">حفظ</button>', () => { const g = bindPos('cp'); $('cpOk').onclick = () => { pr.rev.pos = g(); pr.rev.posSetAt = Date.now(); pr.updatedAt = Date.now(); pr.rev.lastDate = null; save(); closeModal(); toast('سيبدأ من ' + spanText(pr.rev.pos, pr.rev.pos)); parent('hifz'); }; }); }));
    el.querySelectorAll('[data-prstop]').forEach((b) => (b.onclick = () => { Object.assign(DB.programs.find((x) => x.id === b.dataset.prstop), { stopped: true, stoppedAt: Date.now() }); save(); parent('hifz'); }));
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
      '<div class="field"><label>المقدار</label><div class="seg wrap"><button data-k="surah" class="on">سورة</button><button data-k="ayah">من آية لآية</button><button data-k="rub">أرباع</button><button data-k="juz">جزء</button><button data-k="pages">صفحات</button></div></div><div class="two" id="aR"></div>' +
      '<p class="note">التسميع يكون غيبًا والمصحف مخفي. إن أردت أن يقرأه نظرًا أولًا فاختر عدد مرات القراءة.</p>' +
      reqFields(0, 0) + '<div class="field"><label>التاريخ</label><input type="date" id="aD" value="' + today() + '"></div><p class="note" id="aI"></p><button class="btn block" id="aOk">حفظ الوِرد</button>', (sh) => {
      const rq = { rqL: 0, rqR: 0 }; bindReq(sh, rq);
      let gF = null, gT = null;
      const range = () => { if (kind === 'ayah') { const a = gF(), b = gT(); return { kind: 'ay', segs: [[Math.min(a, b), Math.max(a, b)]] }; } if (kind === 'rub') { const a = +$('aF').value, b = Math.max(a, +$('aT').value); return { kind: 'ay', segs: [[RUB[a], b + 1 < RUB.length ? RUB[b + 1] - 1 : 6235]] }; } const f = +$('aF').value || 1, t = Math.max(f, +$('aT').value || f), mx = kind === 'pages' ? 604 : kind === 'juz' ? 30 : 114; return { kind, from: Math.min(f, mx), to: Math.min(t, mx) }; };
      const info = () => { try { const r = range(); $('aI').textContent = rangeTitle(r) + ' · ' + rangeSpan(r) + ' · ' + ar(buildPages(r).length) + ' صفحة'; } catch (e) {} };
      const rubOpts = () => RUB.map((g, k) => { const [s1, a1] = sa(g); return '<option value="' + k + '">' + ar(k + 1) + ' · ' + esc(surahName(s1)) + ' ' + ar(a1) + ' «' + esc(firstWords(g)) + '»</option>'; }).join('');
      const draw = () => {
        $('aR').style.display = kind === 'ayah' ? 'block' : '';
        if (kind === 'ayah') { $('aR').innerHTML = posFields('aF', 'من سورة', 1, '') + posFields('aT', 'إلى سورة', 1, '', true); gF = bindPos('aF', info); gT = bindPos('aT', info); $('aFS').addEventListener('change', () => { if (+$('aTS').value < +$('aFS').value) { $('aTS').value = $('aFS').value; $('aTS').onchange(); } info(); }); return info(); }
        if (kind === 'rub') { $('aR').innerHTML = '<div class="field"><label>من ربع</label><select id="aF">' + rubOpts() + '</select></div><div class="field"><label>إلى ربع</label><select id="aT">' + rubOpts() + '</select></div>'; }
        else $('aR').innerHTML = kind === 'pages' ? '<div class="field"><label>من صفحة</label><input type="number" id="aF" min="1" max="604" value="1"></div><div class="field"><label>إلى صفحة</label><input type="number" id="aT" min="1" max="604" value="2"></div>'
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
      return '<div class="card"><div class="row">' + avatar(k) + '<div class="grow"><h3>' + esc(k.name) + '</h3><div class="sub">' + ar(ss.length) + ' جلسة · ' + ar(n) + ' صفحة مُسمَّعة</div></div><button class="btn sm soft" data-rep="' + k.id + '">التقرير</button><button class="ibtn light" data-e="' + k.id + '" aria-label="تعديل">' + ic('gear') + '</button><button class="ibtn light" data-x="' + k.id + '" style="color:var(--red)" aria-label="حذف">' + ic('trash') + '</button></div>' +
        '<div class="row linkrow"><div class="grow sub">' + (k.linked ? '📱 على موبايله' + (k.lastRecv ? ' · آخر تسميع وصل ' + esc(whenText(k.lastRecv)) : ' · لم يصل منه تسميع بعد') : 'يسمّع على هذا الموبايل') + '</div><button class="btn sm' + (k.linked && !parentChanges(k).any ? ' line' : '') + '" data-lnk="' + k.id + '">' + ic('send', ' style="width:16px;height:16px"') + (k.linked ? 'ابعت الورد' : 'ربط موبايله') + '</button></div></div>';
    }).join('') + '<button class="addcard" id="addK">' + ic('plus') + 'إضافة ابن أو ابنة</button>';
    $('addK').onclick = () => kidSheet(null, () => parent('kids'));
    el.querySelectorAll('[data-rep]').forEach((b) => (b.onclick = () => report(b.dataset.rep)));
    el.querySelectorAll('[data-lnk]').forEach((b) => (b.onclick = () => { const k = kidById(b.dataset.lnk); if (k.linked) return sendToKid(k, false);
      openModal('<h2>ربط موبايل ' + esc(k.name) + '</h2><p class="note">هيتبعت لـ' + esc(k.name) + ' على واتساب رسالة فيها رابط التطبيق وملف ورده. يفتح الملف بتطبيق «تسميع»، فيصله ورده على موبايله.<br><br>وبعد ما يسمّع، يبعت لك ملف تسميعه على واتساب، تفتحه بالتطبيق فتسمع تسجيله وتراجعه هنا. ولما تراجع أو تغيّر الورد، اضغط «ابعت الورد».</p><button class="btn block" id="go">' + ic('send') + 'ابعت الدعوة على واتساب</button>', () => { $('go').onclick = () => { closeModal(); sendToKid(k, true).then(() => parent('kids')); }; }); }));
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
      (isKidDev() ? '<div class="card"><h3 style="font-size:16px">موبايل ' + esc(kidById(DB.me).name) + '</h3><div class="sub">هذا الجهاز مربوط بولي الأمر: يصله الورد، ويرسل التسميع على واتساب.</div><button class="btn sm red" id="unl" style="margin-top:10px">إلغاء الربط</button></div>' : '') +
      '<p class="note">البيانات والتسجيلات محفوظة على هذا الجهاز. لربط موبايل ابنك: «الأبناء» ← «ربط موبايله».</p>';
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
    if ($('unl')) $('unl').onclick = unlinkKidDevice;
    if ($('pinDel')) $('pinDel').onclick = () => { DB.pin = ''; save(); parent('set'); };
  }

  /* ================= المشاركة ================= */
  async function shareText(text) {
    if (Nat && Nat.shareText) { try { await Nat.shareText({ text }); return; } catch (e) {} }
    if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { return; } }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
  }
  async function shareImage(dataUrl, name, text) {
    if (Nat && Nat.shareFile) { try { await Nat.shareFile({ b64: dataUrl.split(',')[1], name, text: text || '' }); return; } catch (e) {} }
    const a = document.createElement('a'); a.href = dataUrl; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ================= إحصاءات الصفحات ================= */
  const pageObj = (pg) => buildPages({ kind: 'pages', from: pg })[0];
  const ERR_ST = { 7: 'خطأ', 3: 'نسيان', 2: 'تلقين', 6: 'خطأ' };
  // آخر نتيجة لكل صفحة سمّعها الطفل (للمراجعة الذكية وللتقرير)
  function pageStats(kidId) {
    const m = {};
    DB.sessions.filter((s) => s.kidId === kidId && s.submitted && !s.noReview).forEach((s) => s.pages.forEach((p) => {
      if (p.merged || p.partial) return;
      const e = m[p.page] || (m[p.page] = { page: p.page, n: 0, at: 0, score: 0, errs: 0, redo: false });
      e.n++;
      if (p.at >= e.at) { e.at = p.at; e.score = p.summary.score; e.errs = p.states.filter((x) => ERR_ST[x]).length; e.redo = p.decision === 'redo' && !p.redoneAt; }
    }));
    return m;
  }

  /* ================= ١) تقرير ولي الأمر ================= */
  function kidReport(kidId, days) {
    const now = Date.now(), from = now - days * 864e5, prevFrom = from - days * 864e5;
    const ss = DB.sessions.filter((s) => s.kidId === kidId && s.submitted && !s.noReview);
    const cur = ss.filter((s) => s.startedAt >= from), prev = ss.filter((s) => s.startedAt >= prevFrom && s.startedAt < from);
    const pagesIn = (list) => list.reduce((a, s) => a.concat(s.pages.filter((p) => !p.merged)), []);
    const P = pagesIn(cur), PP = pagesIn(prev);
    const acc = (ps) => { const f = ps.filter((p) => !p.partial); return f.length ? Math.round(f.reduce((a, p) => a + p.summary.score, 0) / f.length) : 0; };
    const words = {}, tj = {}, byPage = {};
    let errs = 0, startErrs = 0, hints = 0;
    P.forEach((p) => {
      const pg = pageObj(p.page); if (!pg) return;
      const bp = byPage[p.page] || (byPage[p.page] = { page: p.page, scores: [], errs: 0 });
      if (!p.partial) bp.scores.push(p.summary.score);
      p.states.forEach((st, wi) => {
        if (!ERR_ST[st]) return;
        errs++; bp.errs++; if (st === 2) hints++;
        if (wi === 0 || pg.ayahEnd[wi - 1]) startErrs++;
        const k = p.page + ':' + wi, w = words[k] || (words[k] = { page: p.page, wi, word: pg.words[wi], sa: pg.wordAyah[wi], n: 0, kinds: {}, heard: [] });
        w.n++; w.kinds[ERR_ST[st]] = (w.kinds[ERR_ST[st]] || 0) + 1;
        const h = p.heard && p.heard[wi]; if (h && !w.heard.includes(h)) w.heard.push(h);
      });
      ((p.tj && p.tj.notes) || []).forEach((n) => { if (n.soft) return; const name = (n.msg || '').split(':')[0].trim() || n.rule; tj[name] = (tj[name] || 0) + 1; });
    });
    const dayset = new Set(cur.map((s) => new Date(s.startedAt).toDateString()));
    const weak = Object.values(byPage).map((b) => ({ page: b.page, score: b.scores.length ? Math.round(b.scores.reduce((a, x) => a + x, 0) / b.scores.length) : 0, errs: b.errs })).filter((b) => b.score < 90 || b.errs >= 3).sort((a, b) => a.score - b.score || b.errs - a.errs).slice(0, 6);
    const top = Object.values(words).sort((a, b) => b.n - a.n || a.page - b.page).slice(0, 10);
    const tjTop = Object.entries(tj).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const done = P.filter((p) => !p.partial).length, a1 = acc(P), a0 = acc(PP);
    const tips = [];
    if (dayset.size < Math.min(days, 7) * 0.6 && days === 7) tips.push('سمّع ' + ar(dayset.size) + ' أيام من ٧. الانتظام كل يوم ولو بقليل أنفع من كثير متقطع.');
    if (errs >= 5 && startErrs / errs >= 0.4) tips.push('أغلب أخطائه في أول الآيات. درّبه على ربط آخر الآية بأول التي بعدها: يقرأ آخر كلمتين ثم يكمل.');
    if (top.length && top[0].n >= 2) tips.push('بعض المواضع تكررت أخطاؤها؛ تكرارها ٥ مرات نظرًا قبل التسميع يثبّتها.');
    if (hints >= 5) tips.push('استعان بالتلميح ' + ar(hints) + ' مرة. اطلب منه سماع هذه الصفحات من القارئ قبل تسميعها.');
    if (a0 && a1 && a1 < a0 - 4) tips.push('الدقة نزلت عن الفترة السابقة (' + ar(a0) + '٪ ← ' + ar(a1) + '٪). ربما الورد زاد عليه؛ خفّفه قليلًا حتى يثبت.');
    if (tjTop.length) tips.push('أكثر ملاحظات التجويد: ' + tjTop[0][0] + '. استمع معه لتلاوة الحصري المعلّم في هذه المواضع.');
    if (!tips.length && done) tips.push('أداء ثابت، ما شاء الله. شجّعه وزد الورد تدريجيًا.');
    return { cur, done, days: dayset.size, a1, a0, errs, top, weak, tjTop, tips, pagesPrev: PP.filter((p) => !p.partial).length };
  }
  function report(kidId, days) {
    days = days || 7;
    const kid = kidById(kidId); if (!kid) return parent('review');
    const back = BACK; BACK = () => parent('review');
    const r = kidReport(kidId, days);
    const delta = r.a0 && r.a1 ? (r.a1 >= r.a0 ? '<span style="color:#17835f">▲ ' + ar(r.a1 - r.a0) + '</span>' : '<span style="color:var(--red)">▼ ' + ar(r.a0 - r.a1) + '</span>') : '';
    app.innerHTML = '<div class="hero"><div class="bar"><button class="ibtn" id="back">' + ic('back') + '</button><div class="grow"><p style="margin:0">تقرير</p><h1>' + esc(kid.name) + '</h1></div>' + avatar(kid, 'lg') + '</div>' +
      '<div class="seg" style="margin-top:14px;background:rgba(255,255,255,.12)" id="rd"><button data-d="7"' + (days === 7 ? ' class="on"' : '') + '>آخر أسبوع</button><button data-d="30"' + (days === 30 ? ' class="on"' : '') + '>آخر شهر</button></div>' +
      '<div class="stats"><div class="stat"><b>' + ar(r.done) + '</b><span>صفحة سمّعها</span></div><div class="stat"><b>' + ar(r.days) + '</b><span>' + (days === 7 ? 'أيام من ٧' : 'يومًا') + '</span></div><div class="stat"><b>' + (r.a1 ? ar(r.a1) + '٪' : '—') + '</b><span>الدقة ' + delta + '</span></div></div></div>' +
      '<div class="wrap">' + (r.cur.length ? '' : '<div class="card empty">' + ic('list') + '<div>لا يوجد تسميع في هذه الفترة.</div></div>') +
      (r.tips.length ? '<div class="h2">نصائح لولي الأمر</div><div class="card">' + r.tips.map((t) => '<div class="tip">' + esc(t) + '</div>').join('') + '</div>' : '') +
      (r.top.length ? '<div class="h2">مواضع تتكرر فيها الأخطاء</div><div class="card" style="padding:6px 14px">' + r.top.map((w) =>
        '<div class="erow"><div class="grow"><span class="qw">' + esc(w.word) + '</span><div class="sub">' + esc(surahName(w.sa[0])) + ' · آية ' + ar(w.sa[1]) + ' · ص ' + ar(w.page) + (w.heard.length ? ' · قال: «' + esc(w.heard.slice(0, 2).join('، ')) + '»' : '') + '</div></div><div class="btns" style="justify-content:flex-end">' + Object.entries(w.kinds).map(([k, n]) => '<span class="chip ' + (k === 'تلقين' ? 'y' : 'r') + '">' + k + (n > 1 ? ' ×' + ar(n) : '') + '</span>').join('') + '</div></div>').join('') + '</div>' : '') +
      (r.weak.length ? '<div class="h2">الصفحات الأضعف</div><div class="card" style="padding:6px 14px">' + r.weak.map((w) => { const pg = pageObj(w.page); return '<div class="erow"><div class="grow"><b>الصفحة ' + ar(w.page) + '</b><div class="sub">' + esc(segsText(pg.segs, true)) + ' · ' + ar(w.errs) + ' خطأ</div></div><div class="ps" style="color:' + (w.score < 80 ? 'var(--red)' : '#b0832c') + '">' + ar(w.score) + '٪</div></div>'; }).join('') +
        '<button class="btn block" id="fix" style="margin:10px 0 8px">' + ic('plus') + 'ورد تثبيت لهذه الصفحات اليوم</button></div>' : '') +
      (r.tjTop.length ? '<div class="h2">ملاحظات التجويد الأكثر تكرارًا</div><div class="card">' + r.tjTop.map(([k, n]) => '<div class="tjrow"><span>' + esc(k) + '</span><div class="mini" style="flex:1"><i class="pend" style="width:' + Math.round((n / r.tjTop[0][1]) * 100) + '%"></i></div><b>' + ar(n) + '</b></div>').join('') + '</div>' : '') +
      (r.cur.length ? '<button class="btn soft block" id="shr" style="margin-top:14px">' + ic('send') + 'مشاركة التقرير على واتساب</button>' : '') + '</div>';
    $('back').onclick = () => { BACK = back; parent('review'); };
    app.querySelectorAll('#rd button').forEach((b) => (b.onclick = () => report(kidId, +b.dataset.d)));
    if ($('fix')) $('fix').onclick = () => {
      const pages = r.weak.map((w) => w.page).sort((a, b) => a - b), range = { kind: 'plist', pages };
      DB.assignments.push({ id: uid(), kidId, range, title: 'تثبيت: ' + rangeTitle(range), span: rangeSpan(range), date: today(), mode: 'hidden', reqRead: 1, reqListen: 1, createdAt: Date.now() });
      save(); toast('أُضيف ورد التثبيت لـ' + kid.name);
    };
    if ($('shr')) $('shr').onclick = () => shareText('📖 تقرير تسميع ' + kid.name + ' (' + (days === 7 ? 'آخر أسبوع' : 'آخر شهر') + ')\n' +
      '• سمّع ' + ar(r.done) + ' صفحة في ' + ar(r.days) + ' أيام\n• الدقة ' + ar(r.a1) + '٪' + (r.a0 ? ' (قبلها ' + ar(r.a0) + '٪)' : '') + '\n' +
      (r.top.length ? '• مواضع يراجعها: ' + r.top.slice(0, 4).map((w) => w.word + ' (' + surahName(w.sa[0]) + ' ' + ar(w.sa[1]) + ')').join('، ') + '\n' : '') +
      (r.tjTop.length ? '• تجويد: ' + r.tjTop.slice(0, 2).map((x) => x[0]).join('، ') + '\n' : '') + '\n— تطبيق تسميع');
    window.scrollTo(0, 0);
  }

  /* ================= ٢) النجوم والأوسمة والشهادات ================= */
  const JUZ_ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر', 'العشرون', 'الحادي والعشرون', 'الثاني والعشرون', 'الثالث والعشرون', 'الرابع والعشرون', 'الخامس والعشرون', 'السادس والعشرون', 'السابع والعشرون', 'الثامن والعشرون', 'التاسع والعشرون', 'الثلاثون'];
  const juzName = (j) => 'الجزء ' + JUZ_ORD[j - 1] + (j === 30 ? ' (جزء عمّ)' : j === 29 ? ' (جزء تبارك)' : j === 28 ? ' (جزء قد سمع)' : '');
  const starsOf = (p) => (p.partial || p.merged ? 0 : (p.summary.score >= 95 ? 3 : p.summary.score >= 85 ? 2 : 1) + (p.decision === 'approved' ? 1 : 0));
  function memSet(kidId) {
    const s = new Set();
    DB.programs.filter((x) => x.kidId === kidId && !x.stopped).forEach((pr) => (pr.type === 'hifz' ? fullPages(hifzMem(pr)) : poolPages(pr)).forEach((p) => s.add(p)));
    return s;
  }
  const juzDone = (kidId) => { const m = memSet(kidId); return Array.from({ length: 30 }, (_, i) => i + 1).filter((j) => juzPages(j).every((p) => m.has(p))); };
  function maxStreak(kidId) {
    const days = [...new Set(DB.sessions.filter((s) => s.kidId === kidId && s.submitted).map((s) => Math.floor((s.startedAt - new Date(s.startedAt).getTimezoneOffset() * 6e4) / 864e5)))].sort((a, b) => a - b);
    let best = 0, run = 0; days.forEach((d, i) => { run = i && d === days[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); });
    return best;
  }
  function kidCtx(kidId) {
    const ss = DB.sessions.filter((s) => s.kidId === kidId && s.submitted && !s.noReview);
    const ps = ss.reduce((a, s) => a.concat(s.pages.filter((p) => !p.partial && !p.merged)), []);
    return { sessions: ss.length, pages: ps.length, perfect: ps.filter((p) => p.summary.score === 100 && !p.summary.hint).length, stars: ps.reduce((a, p) => a + starsOf(p), 0),
      streak: maxStreak(kidId), juz: juzDone(kidId), cycles: DB.programs.filter((x) => x.kidId === kidId && x.type === 'rev').reduce((a, x) => a + ((x.rev.cycle || 1) - 1), 0), approved: ps.filter((p) => p.decision === 'approved').length };
  }
  const BADGES = [
    ['first', '🌱', 'أول تسميع', 'سمّعت لأول مرة', (c) => c.sessions >= 1, (c) => [c.sessions, 1]],
    ['s3', '🔥', 'مواظب', '٣ أيام متتالية', (c) => c.streak >= 3, (c) => [c.streak, 3]],
    ['s7', '🏅', 'أسبوع كامل', '٧ أيام متتالية', (c) => c.streak >= 7, (c) => [c.streak, 7]],
    ['s30', '👑', 'شهر بلا انقطاع', '٣٠ يومًا متتالية', (c) => c.streak >= 30, (c) => [c.streak, 30]],
    ['p10', '📖', '١٠ صفحات', 'سمّعت ١٠ صفحات', (c) => c.pages >= 10, (c) => [c.pages, 10]],
    ['p50', '📚', '٥٠ صفحة', 'سمّعت ٥٠ صفحة', (c) => c.pages >= 50, (c) => [c.pages, 50]],
    ['p100', '🌟', '١٠٠ صفحة', 'سمّعت ١٠٠ صفحة', (c) => c.pages >= 100, (c) => [c.pages, 100]],
    ['p604', '🕋', 'ختمة تسميع', 'سمّعت ٦٠٤ صفحات', (c) => c.pages >= 604, (c) => [c.pages, 604]],
    ['perf1', '💎', 'صفحة متقنة', 'صفحة بلا أي خطأ', (c) => c.perfect >= 1, (c) => [c.perfect, 1]],
    ['perf10', '💠', 'متقن', '١٠ صفحات بلا خطأ', (c) => c.perfect >= 10, (c) => [c.perfect, 10]],
    ['juz1', '🎓', 'حافظ جزء', 'أتممت حفظ جزء كامل', (c) => c.juz.length >= 1, (c) => [c.juz.length, 1]],
    ['juz5', '🏆', 'خمسة أجزاء', 'تحفظ ٥ أجزاء', (c) => c.juz.length >= 5, (c) => [c.juz.length, 5]],
    ['khatm', '🌙', 'حافظ القرآن', 'تحفظ القرآن كاملًا', (c) => c.juz.length >= 30, (c) => [c.juz.length, 30]],
    ['cyc', '🔄', 'مراجع', 'أتممت دورة مراجعة', (c) => c.cycles >= 1, (c) => [c.cycles, 1]],
    ['st100', '⭐', '١٠٠ نجمة', 'جمعت ١٠٠ نجمة', (c) => c.stars >= 100, (c) => [c.stars, 100]],
    ['st500', '✨', '٥٠٠ نجمة', 'جمعت ٥٠٠ نجمة', (c) => c.stars >= 500, (c) => [c.stars, 500]],
  ];
  function badgesHTML(kidId, c) {
    const got = BADGES.filter((b) => b[4](c)), next = BADGES.filter((b) => !b[4](c)).slice(0, 3);
    return '<div class="card"><div class="row"><div class="grow"><b style="font-size:17px">⭐ ' + ar(c.stars) + ' نجمة</b><div class="sub">٣ نجوم لكل صفحة متقنة، ونجمة إضافية عند اعتماد ولي أمرك</div></div><button class="btn sm soft" id="allB">كل الأوسمة</button></div>' +
      '<div class="badges">' + got.slice(-6).reverse().map((b) => '<div class="bd"><i>' + b[1] + '</i><span>' + b[2] + '</span></div>').join('') + next.map((b) => { const [v, t] = b[5](c); return '<div class="bd off"><i>' + b[1] + '</i><span>' + b[2] + '</span><div class="mini"><i class="ok" style="width:' + Math.min(100, (v / t) * 100) + '%"></i></div></div>'; }).join('') + '</div>' +
      (c.juz.length ? '<div class="h3" style="margin-top:12px">شهاداتي</div><div class="btns">' + c.juz.map((j) => '<button class="btn sm gold" data-cert="' + j + '">🎓 ' + esc(juzName(j).replace(/ \(.+\)/, '')) + '</button>').join('') + '</div>' : '') + '</div>';
  }
  function allBadges(c) {
    openModal('<h2>أوسمتي</h2><div class="badges grid">' + BADGES.map((b) => { const ok = b[4](c), [v, t] = b[5](c); return '<div class="bd' + (ok ? '' : ' off') + '"><i>' + b[1] + '</i><span>' + b[2] + '</span><small>' + b[3] + '</small>' + (ok ? '' : '<div class="mini"><i class="ok" style="width:' + Math.min(100, (v / t) * 100) + '%"></i></div><small>' + ar(Math.min(v, t)) + ' / ' + ar(t) + '</small>') + '</div>'; }).join('') + '</div>');
  }
  // وسام جديد؟ احتفال مرة واحدة
  function celebrate(kid, c) {
    DB.seenBadges = DB.seenBadges || {};
    const seen = DB.seenBadges[kid.id] || [], got = BADGES.filter((b) => b[4](c)), fresh = got.filter((b) => !seen.includes(b[0]));
    const seenJ = (DB.seenJuz = DB.seenJuz || {})[kid.id] || [], newJ = c.juz.filter((j) => !seenJ.includes(j));
    DB.seenBadges[kid.id] = got.map((b) => b[0]); DB.seenJuz[kid.id] = c.juz.slice();
    if (!seen.length && !DB.seenInit) { DB.seenInit = 1; save(); return; } // أول تشغيل بعد التحديث: لا نحتفل بالقديم
    if (!fresh.length && !newJ.length) return; save();
    setTimeout(() => openModal('<div class="party">' + '<i></i>'.repeat(18) + '</div><div style="text-align:center"><div style="font-size:64px">' + (newJ.length ? '🎓' : fresh[0][1]) + '</div><h2>' + (newJ.length ? 'ما شاء الله! أتممت ' + esc(juzName(newJ[0])) : 'وسام جديد: ' + fresh[0][2]) + '</h2><p class="sub">' + (newJ.length ? 'شهادتك جاهزة، شاركها مع أهلك.' : fresh.map((b) => b[2] + ' · ' + b[3]).join('<br>')) + '</p>' +
      (newJ.length ? '<button class="btn gold block" id="cNow">عرض الشهادة</button>' : '<button class="btn block" id="cOk">الحمد لله</button>') + '</div>', () => {
      if ($('cOk')) $('cOk').onclick = closeModal;
      if ($('cNow')) $('cNow').onclick = () => { closeModal(); certificate(kid, newJ[0]); };
    }), 350);
  }
  async function certificate(kid, j) {
    DB.certs = DB.certs || {}; const ck = kid.id + ':' + j; if (!DB.certs[ck]) { DB.certs[ck] = Date.now(); save(); }
    try { await document.fonts.load('700 40px Tajawal'); await document.fonts.load('40px QF-hafs'); } catch (e) {}
    const W = 1600, H = 1130, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); g.direction = 'rtl'; g.textAlign = 'center';
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fdf9ef'); bg.addColorStop(1, '#f6ecd4'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#b0832c'; g.lineWidth = 10; g.strokeRect(40, 40, W - 80, H - 80); g.lineWidth = 3; g.strokeRect(62, 62, W - 124, H - 124);
    g.strokeStyle = '#17835f'; g.lineWidth = 2; g.strokeRect(78, 78, W - 156, H - 156);
    const star = (x, y, r) => { g.save(); g.translate(x, y); g.fillStyle = '#17835f'; for (let k = 0; k < 2; k++) { g.rotate(Math.PI / 4); g.fillRect(-r, -r, 2 * r, 2 * r); } g.fillStyle = '#fdf9ef'; g.beginPath(); g.arc(0, 0, r * 0.45, 0, 7); g.fill(); g.restore(); };
    [[110, 110], [W - 110, 110], [110, H - 110], [W - 110, H - 110]].forEach(([x, y]) => star(x, y, 26));
    const ay = Q[53][16][1].replace(/\xa0[٠-٩]+$/, '');
    g.fillStyle = '#0f5a40'; g.font = '46px QF-hafs'; g.fillText(ay, W / 2, 200);
    g.fillStyle = '#b0832c'; g.font = '700 88px Tajawal'; g.fillText('شهادة إتمام حفظ', W / 2, 340);
    g.fillStyle = '#3d3a33'; g.font = '40px Tajawal'; g.fillText('يسرّنا أن نشهد بأنّ', W / 2, 440);
    g.fillStyle = '#17835f'; g.font = '700 100px Tajawal'; g.fillText(kid.name, W / 2, 570);
    g.fillStyle = '#3d3a33'; g.font = '44px Tajawal'; g.fillText('أتمّ بفضل الله حفظ', W / 2, 670);
    g.fillStyle = '#0f5a40'; g.font = '700 64px Tajawal'; g.fillText(j === 0 ? 'القرآن الكريم كاملًا' : juzName(j), W / 2, 770);
    g.fillStyle = '#6b665a'; g.font = '34px Tajawal'; g.fillText('سائلين الله أن يجعله من أهل القرآن الذين هم أهل الله وخاصته', W / 2, 860);
    const dt = new Date(DB.certs[ck]);
    let hj = ''; try { hj = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(dt); } catch (e) {}
    g.font = '32px Tajawal'; g.fillStyle = '#3d3a33';
    g.fillText((hj ? hj + '  ·  ' : '') + dt.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, 960);
    g.fillStyle = '#b0832c'; g.font = '700 30px Tajawal'; g.fillText('تطبيق تسميع', W / 2, 1020);
    const url = cv.toDataURL('image/png');
    openModal('<h2>شهادة ' + esc(kid.name) + '</h2><img src="' + url + '" style="width:100%;border-radius:12px;box-shadow:0 4px 18px rgba(0,0,0,.12)"><button class="btn gold block" id="cShare" style="margin-top:12px">' + ic('send') + 'مشاركة أو حفظ</button>', () => {
      $('cShare').onclick = () => shareImage(url, 'Tasmee-certificate-juz' + j + '.png', 'شهادة إتمام حفظ ' + juzName(j) + ' — ' + kid.name);
    });
  }

  /* ================= ٣) المراجعة الذكية ================= */
  // الصفحة التي أخطأ فيها كثيرًا تعود قبل دورها: بعد يومين إن كانت ضعيفة، وبعد ٤ إن كانت متوسطة
  function weakDue(pr, exclude) {
    if (pr.rev.smart === false) return [];
    const st = pageStats(pr.kidId), pool = new Set(poolPages(pr)), now = Date.now();
    const due = Object.values(st).filter((e) => pool.has(e.page) && !exclude.includes(e.page) && (e.redo || e.score < 90 || e.errs >= 4))
      .filter((e) => now - e.at >= (e.score < 80 || e.redo ? 2 : 4) * 864e5 - 36e5)
      .sort((a, b) => a.score - b.score || a.at - b.at);
    const n = Math.max(1, Math.min(3, Math.round(pr.rev.per * 0.2)));
    return due.slice(0, n).map((e) => e.page);
  }

  /* ================= ٤) ربط موبايل ولي الأمر بموبايل الابن (عبر واتساب) ================= */
  const APK = 'https://github.com/mr-gaberauc/Qirat-Ashr/releases/download/tasmee-app/Tasmee.apk';
  const isKidDev = () => DB.role === 'kid' && DB.me && kidById(DB.me);
  const base = (p) => String(p || '').split('/').pop();
  const ymd = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const strip = (o) => JSON.parse(JSON.stringify(o));
  function fam() { if (!DB.fam) { DB.fam = uid(); save(); } return DB.fam; }
  function dev() { if (!DB.dev) { DB.dev = uid(); save(); } return DB.dev; }
  // ما غيّره ولي الأمر بعد آخر إرسال
  function parentChanges(k) {
    const t = k.lastSent || 0;
    const objs = DB.assignments.filter((a) => a.kidId === k.id).concat(DB.plans.filter((x) => x.kidId === k.id), DB.programs.filter((x) => x.kidId === k.id));
    const cfg = objs.filter((o) => (o.createdAt || 0) > t || (o.stoppedAt || 0) > t || (o.updatedAt || 0) > t).length;
    const dec = DB.sessions.filter((s) => s.kidId === k.id).reduce((a, s) => a + s.pages.filter((p) => (p.decidedAt || 0) > t).length, 0);
    return { cfg, dec, any: cfg + dec > 0 };
  }
  const unsentSessions = (kidId) => DB.sessions.filter((s) => s.kidId === kidId && s.submitted && (s.sentAt || 0) < (s.endedAt || s.startedAt));

  // ولي الأمر ← الابن: الورد والخطط وقرارات المراجعة (ويُستخدم أيضًا كدعوة الربط)
  function buildP2K(k) {
    const progStrip = (o) => { const c = strip(o); delete c.prog; return c; };
    return {
      app: 'tasmee', v: 1, type: 'p2k', fam: fam(), from: dev(), at: Date.now(), parentPin: DB.pin || '',
      kid: { id: k.id, name: k.name, color: k.color },
      assignments: DB.assignments.filter((a) => a.kidId === k.id).map(progStrip),
      plans: DB.plans.filter((x) => x.kidId === k.id).map(progStrip),
      programs: DB.programs.filter((x) => x.kidId === k.id).map(strip),
      decisions: DB.sessions.filter((s) => s.kidId === k.id).reduce((a, s) => a.concat(s.pages.filter((p) => p.decision && p.decision !== 'merged').map((p) => ({ sid: s.id, page: p.page, at: p.at, decision: p.decision, decidedAt: p.decidedAt || 0, states: p.edited ? p.states : undefined, summary: p.edited ? p.summary : undefined }))), []),
      settings: (({ record, tajweed, tjSoft, engine, pin, showHeard, autoDel }) => ({ record, tajweed, tjSoft, engine, pin, showHeard, autoDel }))(DB.settings),
    };
  }
  // الابن ← ولي الأمر: التسميعات الجديدة وتسجيلاتها، وتقدّمه في الخطط
  function buildK2P(k) {
    const ss = unsentSessions(k.id);
    const clips = [];
    const sessions = ss.map((s) => { const c = strip(s); c.pages.forEach((p) => (p.clips || []).forEach((cl) => { if (cl.path) { clips.push(cl.path); cl.file = base(cl.path); delete cl.path; } else delete cl.key; })); return c; });
    return {
      json: { app: 'tasmee', v: 1, type: 'k2p', fam: DB.fam, from: dev(), at: Date.now(), kid: { id: k.id, name: k.name, color: k.color }, sessions,
        programs: DB.programs.filter((x) => x.kidId === k.id).map((x) => ({ id: x.id, hifz: x.hifz ? strip(x.hifz) : undefined, rev: x.rev ? (({ next, pos, cycle, per, lastDate }) => ({ next, pos, cycle, per, lastDate }))(x.rev) : undefined })),
        asgProg: DB.assignments.filter((a) => a.kidId === k.id && a.prog).map((a) => ({ id: a.id, prog: a.prog })),
        planProg: DB.plans.filter((x) => x.kidId === k.id && x.prog).map((x) => ({ id: x.id, prog: x.prog })) },
      clips, ss,
    };
  }
  async function sendPack(json, clips, name, text) {
    if (!Nat || !Nat.sharePack) { toast('الإرسال يعمل من تطبيق أندرويد'); return false; }
    try { await Nat.sharePack({ json: JSON.stringify(json), clips, name, text }); return true; } catch (e) { toast('تعذّر الإرسال: ' + (e.message || e)); return false; }
  }
  async function sendToKid(k, invite) {
    const ok = await sendPack(buildP2K(k), [], 'تسميع_' + k.name.replace(/\s+/g, '_') + '_' + ymd() + '.zip', invite
      ? 'السلام عليكم يا ' + k.name + ' 🌿\nده وردك على تطبيق «تسميع».\n١) نزّل التطبيق من هنا:\n' + APK + '\n٢) افتح الملف المرفق واختار «تسميع»، فيبقى الموبايل ده موبايلك ويوصلك وردك.\nوبعد ما تسمّع، اضغط «ابعت لولي أمرك» عشان أراجع تسميعك.'
      : 'تحديث ورد ' + k.name + ' 🌿 افتح الملف ده بتطبيق «تسميع».');
    if (ok) { k.linked = true; k.lastSent = Date.now(); save(); }
  }
  async function sendToParent() {
    const k = kidById(DB.me); if (!k) return;
    const { json, clips, ss } = buildK2P(k);
    const n = ss.reduce((a, s) => a + s.pages.filter((p) => !p.merged).length, 0);
    const ok = await sendPack(json, clips, 'تسميع_' + k.name.replace(/\s+/g, '_') + '_' + ymd() + '.zip', '📖 ' + k.name + (n ? ' سمّع ' + ar(n) + ' صفحة' : ' أرسل تقدّمه') + '. افتح الملف بتطبيق «تسميع» لتسمعه وتراجعه.');
    if (ok) { const t = Date.now(); ss.forEach((s) => (s.sentAt = t)); DB.lastSentParent = t; save(); }
  }

  function importPack(d, dir) {
    if (!d || d.app !== 'tasmee') return toast('هذا الملف ليس من تطبيق تسميع');
    if (d.type === 'p2k') return importP2K(d);
    if (d.type === 'k2p') return importK2P(d, dir);
  }
  function importP2K(d) {
    const apply = () => {
      DB.role = 'kid'; DB.me = d.kid.id; DB.fam = d.fam;
      let k = kidById(d.kid.id); if (!k) { k = { id: d.kid.id }; DB.kids = [k]; } Object.assign(k, d.kid);
      DB.kids = DB.kids.filter((x) => x.id === k.id);
      const keepProg = (list, inc) => inc.map((o) => { const old = list.find((x) => x.id === o.id); if (old && old.prog) o.prog = old.prog; return o; });
      DB.assignments = keepProg(DB.assignments, d.assignments);
      DB.plans = keepProg(DB.plans, d.plans);
      DB.programs = d.programs.map((o) => { const old = DB.programs.find((x) => x.id === o.id); if (old) { if (old.hifz && o.hifz) o.hifz = Object.assign({}, o.hifz, { idx: Math.max(old.hifz.idx || 0, o.hifz.idx || 0), lastDate: old.hifz.lastDate, done: old.hifz.done, prog: old.hifz.prog }); if (old.rev && o.rev) Object.assign(o.rev, { next: old.rev.next, cycle: old.rev.cycle, per: old.rev.per, lastDate: old.rev.lastDate }, (o.rev.posSetAt || 0) > (old.rev.posSetAt || 0) ? {} : { pos: old.rev.pos }); } return o; });
      let nd = 0;
      d.decisions.forEach((x) => { const s = DB.sessions.find((y) => y.id === x.sid); if (!s) return; const p = s.pages.find((y) => y.page === x.page && y.at === x.at) || s.pages.find((y) => y.page === x.page && !y.merged); if (!p || p.decision === x.decision) return;
        p.decision = x.decision; p.decidedAt = x.decidedAt; nd++; if (x.states) { p.states = x.states; p.summary = x.summary; p.edited = true; } if (x.decision === 'approved' && d.settings.autoDel) deleteAudio(s, p); });
      Object.assign(DB.settings, d.settings); DB.pin = d.parentPin || DB.pin;
      DB.lastRecvParent = Date.now();
      save(); toast(nd ? 'وصلت مراجعة ولي أمرك لـ' + ar(nd) + ' صفحة' : 'وصل وردك من ولي أمرك'); kidHome(k.id);
    };
    if (DB.role === 'kid' && DB.me === d.kid.id) return apply();
    if (DB.role !== 'kid' && DB.kids.some((k) => k.id === d.kid.id)) return toast('هذا ملف الورد الذي أرسلته لـ' + d.kid.name + '؛ يُفتح على موبايله هو');
    openModal('<h2>هذا موبايل ' + esc(d.kid.name) + '؟</h2><p class="note">سيصبح هذا الجهاز خاصًا بـ' + esc(d.kid.name) + ': يصله ورده من ولي أمره، ويرسل له تسميعه على واتساب.' + (DB.kids.length ? '<br><b>تنبيه:</b> الأبناء والبيانات الحالية على هذا الجهاز ستُستبدل.' : '') + '</p><div class="btns"><button class="btn" id="yes">نعم، هذا موبايلي</button><button class="btn line" id="no">لا</button></div>', () => {
      $('no').onclick = closeModal; $('yes').onclick = () => { closeModal(); if (DB.role !== 'kid' && DB.kids.length) { DB.sessions = []; DB.assignments = []; DB.plans = []; DB.programs = []; DB.kids = []; } apply(); };
    });
  }
  function importK2P(d, dir) {
    if (isKidDev()) return toast('هذا ملف تسميع يُفتح على موبايل ولي الأمر');
    const run = () => {
      let k = kidById(d.kid.id); if (!k) { k = Object.assign({}, d.kid); DB.kids.push(k); }
      k.linked = true; k.lastRecv = Date.now(); if (!DB.fam) DB.fam = d.fam;
      let nNew = 0, nPages = 0;
      d.sessions.forEach((s) => {
        s.pages.forEach((p) => (p.clips || []).forEach((cl) => { if (cl.file) { cl.path = dir ? dir + '/' + cl.file : undefined; delete cl.file; } }));
        const old = DB.sessions.find((x) => x.id === s.id);
        if (!old) { DB.sessions.push(s); nNew++; nPages += s.pages.filter((p) => !p.merged && !p.partial).length; s.pages.forEach((p) => { if (hasAudio(p)) TJ.enqueue(s.id, p.page); }); return; }
        s.pages.forEach((p) => { const op = old.pages.find((y) => y.page === p.page && y.at === p.at); if (op) { ['decision', 'decidedAt', 'states', 'summary', 'edited', 'tj'].forEach((f) => { if (op[f] !== undefined && (f !== 'states' && f !== 'summary' || op.edited)) p[f] = op[f]; }); } });
        Object.assign(old, s);
      });
      d.programs.forEach((x) => { const pr = DB.programs.find((y) => y.id === x.id); if (!pr) return; if (x.hifz && pr.hifz) Object.assign(pr.hifz, { idx: x.hifz.idx, lastDate: x.hifz.lastDate, done: x.hifz.done, prog: x.hifz.prog }); if (x.rev && pr.rev) Object.assign(pr.rev, x.rev); });
      d.asgProg.forEach((x) => { const a = DB.assignments.find((y) => y.id === x.id); if (a) a.prog = x.prog; });
      d.planProg.forEach((x) => { const a = DB.plans.find((y) => y.id === x.id); if (a) a.prog = x.prog; });
      DB.sessions.filter((s) => s.kidId === k.id).forEach(planProgress);
      DB.notes.unshift({ id: uid(), text: 'وصل من موبايل ' + k.name + ': ' + (nNew ? ar(nNew) + ' تسميع جديد (' + ar(nPages) + ' صفحة)' : 'تحديث للتقدّم'), at: Date.now(), read: false });
      save(); toast('وصل تسميع ' + k.name); parent('review');
    };
    if (!kidById(d.kid.id) && DB.kids.length) {
      openModal('<h2>إضافة ' + esc(d.kid.name) + '؟</h2><p class="note">هذا تسميع من موبايل ' + esc(d.kid.name) + '، وليس مضافًا على هذا الجهاز بعد.</p><div class="btns"><button class="btn" id="yes">إضافة ومتابعة</button><button class="btn line" id="no">إلغاء</button></div>', () => { $('no').onclick = closeModal; $('yes').onclick = () => { closeModal(); run(); }; });
    } else withPin(run);
  }
  function unlinkKidDevice() {
    openModal('<h2>إلغاء الربط؟</h2><p class="note">يعود الجهاز للوضع العائلي (كل الأبناء على موبايل واحد). تبقى تسميعاتك كما هي.</p><div class="btns"><button class="btn red" id="yes">إلغاء الربط</button><button class="btn line" id="no">رجوع</button></div>', () => {
      $('no').onclick = closeModal; $('yes').onclick = () => { DB.role = 'family'; delete DB.me; save(); closeModal(); home(); };
    });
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
    if (r) todo.push('مراجعة ' + rangeTitle(r.range));
    if (asgs.length) todo.push(asgs.length === 1 ? asgs[0].title : ar(asgs.length) + ' أوراد');
    if (redo) todo.push('إعادة ' + ar(redo) + ' صفحة');
    return { hp, rp, h, r, redo, asgs, plans, last, partial, todo, mem: memCount(kidId), any: !!(progs.length || plans.length || DB.assignments.some((a) => a.kidId === kidId && !a.archived)), didToday: !!last && daysSince(last) === 0, streak: streak(kidId) };
  }
  // تنبيهات الطفل، الأهم أولًا
  function kidNudges(kid) {
    const d = kidDay(kid.id), out = [], H = hadith();
    if (isKidDev()) { const n = unsentSessions(kid.id).length; if (n) out.push({ key: 'sendp:' + n, tone: 'blue', title: 'ابعت تسميعك لولي أمرك', text: ar(n) + ' تسميع لم يصله بعد، عشان يسمعه ويعتمده.', act: 'sendp', btn: 'ابعت على واتساب' }); }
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
    DB.kids.filter((k) => k.linked).forEach((k) => { const c = parentChanges(k); if (c.any) out.unshift({ key: 'send:' + k.id + ':' + (c.cfg + c.dec), tone: 'blue', title: 'ابعت لـ' + k.name + ' ' + (c.dec ? 'نتيجة مراجعتك' : 'ورده الجديد'), text: (c.dec ? ar(c.dec) + ' صفحة راجعتها' : '') + (c.dec && c.cfg ? ' و' : '') + (c.cfg ? 'تغييرات في الورد والخطط' : '') + ' لم تصل لموبايله بعد.', act: 'send:' + k.id, btn: 'ابعت على واتساب' }); });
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
    root.querySelectorAll('[data-nact]').forEach((b) => (b.onclick = () => { const [a, arg] = b.dataset.nact.split(':'); if (a === 'send') { const k = kidById(arg); if (k) sendToKid(k, false).then(redraw); return; } acts[a] && acts[a](arg); }));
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
      const pn = isKidDev() ? [] : parentNudges().filter((n) => n.key !== 'pin');
      if (pn.length) push(900, at(new Date().getHours() >= +S.remPar.split(':')[0] ? 1 : 0, S.remPar), 'ولي الأمر · ' + pn[0].title, pn.slice(1).map((n) => n.title).join(' · ') || pn[0].text, { parent: 1 });
      // ملخص أسبوعي يوم الجمعة
      const fri = (5 - new Date().getDay() + 7) % 7 || 7;
      const sum = DB.kids.map((k) => { const n = DB.sessions.filter((s) => s.kidId === k.id && s.submitted && !s.noReview && now - s.startedAt < 7 * 864e5).reduce((a, s) => a + s.pages.filter((p) => !p.partial).length, 0); return k.name + ': ' + ar(n) + ' صفحة'; }).join(' · ');
      if (DB.kids.length && !isKidDev()) push(901, at(fri, '12:30'), 'ملخص أسبوع التسميع', sum + ' · اضغط لترى التقرير ومواضع الأخطاء', { parent: 1, report: DB.kids[0].id });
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
      try { L.addListener('localNotificationActionPerformed', (a) => { const x = (a.notification && a.notification.extra) || {}; if (R && R.session) return; if (x.kidId && kidById(x.kidId)) kidHome(x.kidId); else if (x.report && kidById(x.report)) withPin(() => report(x.report)); else if (x.parent) withPin(() => parent('review')); }); } catch (e) {}
      if (DB.settings.remind && !DB.settings.remAsked) { DB.settings.remAsked = true; enableRemind().then(() => save()); }
      try { Capacitor.Plugins.App.addListener('appStateChange', (st) => { if (st.isActive) reschedule(); }); } catch (e) {}
    }
    reschedule();
    if (Nat && Nat.addListener) try { Nat.addListener('pack', (e) => { if (e.error) return toast(e.error === 'not-tasmee' ? 'هذا الملف ليس من تطبيق تسميع' : 'تعذّر فتح الملف'); try { importPack(JSON.parse(e.json), e.dir); } catch (x) { toast('الملف تالف'); } }); } catch (e) {}
    window.__tasmee = { importPack, buildP2K, buildK2P, R: () => R };
  }).catch(() => { app.innerHTML = '<div class="boot">تعذّر تحميل نص المصحف.</div>'; });
})();

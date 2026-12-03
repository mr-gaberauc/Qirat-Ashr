/* القراءات العشر — واجهة التطبيق */
(() => {
  const $ = (id) => document.getElementById(id);
  const audio = $('audio');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('qa.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('qa.' + k, JSON.stringify(v)); } catch {} },
  };

  const S = {
    q: store.get('q', 4),            // رقم القراءة (عاصم افتراضيًا)
    r: store.get('r', 1),            // رقم الراوي داخل القراءة (حفص)
    surah: store.get('surah', 1),
    view: store.get('view', 'surah'),
    page: store.get('page', 1),
    surahNames: [],
    texts: {},                       // نصوص الروايات المحمّلة
    recitations: [],                 // كل التلاوات من الموسوعة
    rec: null,                       // التلاوة المختارة
    play: null,                      // { surah, ayah, mode, end }
    repeatLeft: 0,
    timings: {},                     // توقيتات: id -> {surah: [{a,s,e}]}
    timingRaw: {},
    loadToken: 0,
  };

  const pad3 = (n) => String(n).padStart(3, '0');
  const toAr = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const strip = (s) => s.replace(/[ً-ٰٟۖ-ۭ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const rawiObj = () => QIRAAT[S.q].ruwat[S.r];

  /* ---------------- تهيئة ---------------- */
  async function init() {
    applyTheme(store.get('dark', false));
    setFont(store.get('qsize', 34));
    S.surahNames = await api.text('surahs');
    buildQiraat();
    buildSurahList();
    bindUI();
    bindKhilaf();
    bindInk();
    bindBack();
    setViewUI();
    await loadReciters(false);
    selectRawi(S.q, S.r, true);
  }

  async function loadReciters(force) {
    $('reciterInfo').textContent = 'جارِ تحميل قائمة الشيوخ…';
    try {
      const data = await api.reciters(force);
      S.recitations = flatten(data);
      $('reciterInfo').textContent = '';
    } catch (e) {
      S.recitations = [];
      $('reciterInfo').innerHTML = '<span class="tag warn">تعذّر الاتصال</span> تأكد من الإنترنت ثم <a href="#" id="retry">أعد المحاولة</a>.';
      const b = $('retry');
      if (b) b.onclick = async (ev) => { ev.preventDefault(); await loadReciters(true); fillReciters(); };
    }
  }

  function flatten(d) {
    const out = [];
    const walk = (x) => {
      if (Array.isArray(x)) x.forEach(walk);
      else if (x && typeof x === 'object') {
        if (x.server && (x.rawi || x.name)) out.push(x);
        else Object.values(x).forEach((v) => (typeof v === 'object' ? walk(v) : 0));
      }
    };
    walk(d);
    return out;
  }

  /* ---------------- القراءات والرواة ---------------- */
  function buildQiraat() {
    const box = $('qiraat');
    box.innerHTML = '';
    QIRAAT.forEach((q, i) => {
      const card = document.createElement('div');
      card.className = 'qcard';
      const nm = document.createElement('div');
      nm.className = 'qname'; nm.textContent = q.name;
      const rr = document.createElement('div');
      rr.className = 'qruwat';
      q.ruwat.forEach((rw, j) => {
        const b = document.createElement('button');
        b.textContent = rw.name;
        b.onclick = () => { selectRawi(i, j); setTimeout(closeSheet, 180); };
        rr.appendChild(b);
      });
      card.append(nm, rr);
      box.appendChild(card);
    });
  }
  const qShort = (q) => { const w = q.name.split(' '); return w.length > 1 && /^ال/.test(w[w.length - 1]) && w[w.length - 1] !== 'العاشر' ? w.slice(0, -1).join(' ') : q.name; };
  const recShort = (r) => cleanName(r).split(' — ')[0].split(' (')[0];
  function renderRecList() {
    const box = $('recList'), sel = $('reciter');
    box.innerHTML = '';
    [...sel.options].forEach((o) => {
      const r = S.recitations.find((x) => String(x.id) === o.value);
      const b = document.createElement('button');
      b.className = 'rec-item' + (S.rec && String(S.rec.id) === o.value ? ' on' : '');
      const parts = o.textContent.split(' · ');
      b.innerHTML = '<span class="rb"></span><span></span>';
      b.lastChild.textContent = parts[0];
      if (parts[1]) { const sm = document.createElement('small'); sm.textContent = 'تلاوة ' + parts[1]; b.lastChild.appendChild(sm); }
      if (!r) { b.disabled = true; } else b.onclick = () => { sel.value = o.value; sel.dispatchEvent(new Event('change')); setTimeout(closeSheet, 180); };
      box.appendChild(b);
    });
  }
  function openSheet(sec) {
    document.body.classList.add('menu-open');
    const el = sec && $(sec);
    if (el) setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
  }
  function closeSheet() { document.body.classList.remove('menu-open'); }

  function selectRawi(qi, ri, first) {
    S.q = qi; S.r = ri;
    store.set('q', qi); store.set('r', ri);
    [...$('qiraat').children].forEach((c, i) => {
      c.classList.toggle('on', i === qi);
      [...c.querySelectorAll('.qruwat button')].forEach((b, j) => b.classList.toggle('on', i === qi && j === ri));
    });
    const seg = $('ruwat');
    seg.innerHTML = '';
    QIRAAT[qi].ruwat.forEach((rw, i) => {
      const b = document.createElement('button');
      b.textContent = rw.name;
      b.classList.toggle('on', i === ri);
      b.onclick = () => selectRawi(qi, i);
      seg.appendChild(b);
    });
    if (S.view === 'page' && S.texts && document.querySelector('.ayah')) {
      const f = document.querySelector('.ayah');
      S.anchor = { s: Number(f.dataset.s), a: Number(f.dataset.a) };
    }
    stopAudio();
    setStatus('اضغط على أي آية لسماعها');
    fillReciters();
    renderSurah();
  }

  const isPerVerse = (r) => /آي|verse|ayah/i.test((r.classification && (r.classification.name || r.classification.ar_name)) || '');
  const kindOf = (r) => (isPerVerse(r) ? 'verse' : r.timing_url ? 'timed' : 'surah');

  function recsForRawi(rw) {
    const byId = S.recitations.filter((r) => r.rawi && Number(r.rawi.id) === rw.rawi);
    // تأكيد إضافي بالاسم لتفادي أي اختلاف في الترقيم
    return byId.filter((r) => {
      const n = r.name || '';
      if (rw.rawi === 5) return !/الكسائي/.test(n);
      if (rw.rawi === 14) return /الكسائي/.test(n) || !/أبي عمرو|ابي عمرو/.test(n);
      return true;
    });
  }

  function cleanName(r) {
    let n = (r.name || '').replace(/^مصحف\s+/, '');
    n = n.replace(/\s*برواية.*$/, '').replace(/\s*-\s*.*$/, '').trim();
    const t = r.recitation_type && r.recitation_type.ar_name ? ' — ' + r.recitation_type.ar_name : '';
    const extra = /طريق[^)]*/.exec(r.name || '');
    return n + t + (extra ? ' (' + extra[0] + ')' : '');
  }

  function rankRecs(rw, list) {
    const score = (r) => {
      let s = { verse: 300, timed: 200, surah: 0 }[kindOf(r)];
      rw.prefer.forEach((p, i) => {
        const hit = typeof p === 'number' ? Number(r.id) === p : (r.name || '').includes(p);
        if (hit) s += 1000 - i * 50;
      });
      return s;
    };
    return list.slice().sort((a, b) => score(b) - score(a));
  }

  function fillReciters() {
    const rw = rawiObj();
    const sel = $('reciter');
    sel.innerHTML = '';
    const list = rankRecs(rw, recsForRawi(rw));
    if (!list.length) {
      sel.innerHTML = '<option>لا توجد تلاوات متاحة</option>';
      S.rec = null;
      if (S.recitations.length) $('reciterInfo').innerHTML = '<span class="tag warn">غير متاح</span> لا توجد تلاوة لهذه الرواية حاليًا.';
      renderRecList(); updateTitles();
      return;
    }
    const kinds = { verse: 'بالآية', timed: 'بالسورة', surah: 'سورة كاملة' };
    list.forEach((r) => {
      const o = document.createElement('option');
      o.value = r.id;
      o.textContent = cleanName(r) + ' · ' + kinds[kindOf(r)];
      sel.appendChild(o);
    });
    const saved = store.get('rec.' + rw.rawi, null);
    const pick = list.find((r) => String(r.id) === String(saved)) || list[0];
    sel.value = pick.id;
    setRec(pick);
  }

  function setRec(r) {
    S.rec = r;
    store.set('rec.' + rawiObj().rawi, r.id);
    const k = kindOf(r);
    const info = {
      verse: '<span class="tag">تلاوة مقسّمة بالآيات</span> اضغط أي آية لسماعها.',
      timed: '<span class="tag">سورة كاملة مع توقيت الآيات</span> اضغط أي آية لسماعها.',
      surah: '<span class="tag warn">سورة كاملة بدون توقيت</span> ستبدأ التلاوة من أول السورة.',
    }[k];
    $('reciterInfo').innerHTML = info;
    renderRecList();
    updateTitles();
  }

  /* ---------------- السور ---------------- */
  function buildSurahList() {
    const box = $('surahList');
    box.innerHTML = '';
    S.surahNames.forEach((n, i) => {
      const d = document.createElement('div');
      d.className = 'surah-item';
      d.dataset.s = i + 1;
      d.dataset.k = strip(n) + ' ' + (i + 1);
      d.innerHTML = '<span class="surah-num">' + toAr(i + 1) + '</span><span>' + n + '</span>';
      d.onclick = () => goSurah(i + 1);
      box.appendChild(d);
    });
  }

  const textKey = () => rawiObj().text || 'hafs';
  const KFG = ['hafs', 'qaloon', 'warsh', 'bazzi', 'qumbul', 'doori', 'soosi', 'shouba'];
  const fontOf = (key) => (key.startsWith('hafs') ? 'QF-hafs' : KFG.includes(key) ? 'QF-' + key : 'QF-shouba');
  const BASMALA = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
  const basmalaIsAyah = (t) => /^بِسۡمِ|^بِسْمِ/.test(t || '');

  function goSurah(n) {
    if (n < 1 || n > 114) return;
    stopAudio();
    setStatus('اضغط على أي آية لسماعها');
    S.surah = n;
    S.lastAyah = null;
    store.set('surah', n);
    S.anchor = { s: n, a: 1 };
    render();
    $('page').scrollTop = 0;
  }

  // فهرس الصفحات لكل رواية: رقم الصفحة -> آياتها
  function pagesOf(key) {
    S.pages = S.pages || {};
    if (S.pages[key]) return S.pages[key];
    const idx = {};
    S.texts[key].forEach((ayat, si) => ayat.forEach(([a, t, pg, jz]) => {
      (idx[pg] = idx[pg] || []).push({ s: si + 1, a, t, jz });
    }));
    return (S.pages[key] = idx);
  }
  // المصاحف المصوّرة (PDF)
  const pdfMode = () => S.view === 'page' && !!rawiObj().pdf;
  S.pdfIdx = {};
  function pdfReady() {
    return window.PDFV ? Promise.resolve() : new Promise((res) => window.addEventListener('pdfv-ready', res, { once: true }));
  }
  async function ensurePdfIndex(name) {
    if (S.pdfIdx[name]) return S.pdfIdx[name];
    await pdfReady();
    const idx = await window.PDFV.index(name);
    const where = {};
    for (const [p, items] of Object.entries(idx.pages)) for (const it of items) if (!it.cont) where[it.s + ':' + it.a] = Number(p);
    return (S.pdfIdx[name] = { ...idx, where });
  }
  function pageOf(key, s, a) {
    const rw = rawiObj();
    if (pdfMode() && S.pdfIdx[rw.pdf]) {
      const w = S.pdfIdx[rw.pdf].where;
      // الصفحة التي تبدأ فيها الآية: أول صفحة فيها جزء منها
      for (const [p, items] of Object.entries(S.pdfIdx[rw.pdf].pages)) if (items.some((it) => it.s === s && it.a === a)) return Number(p);
      return w[s + ':' + a] || 1;
    }
    const ayat = S.texts[key][s - 1];
    let best = ayat[0];
    for (const x of ayat) { if (x[0] <= a) best = x; else break; }
    return best ? best[2] : 1;
  }

  function goPage(p, keepAudio) {
    if (p < 1 || p > 604) return;
    if (!keepAudio) { stopAudio(); setStatus('اضغط على أي آية لسماعها'); }
    S.page = p;
    S.anchor = null;
    store.set('page', p);
    render();
    $('page').scrollTop = 0;
  }

  function setViewUI() {
    $('viewBtnT').textContent = S.view === 'page' ? 'عرض السورة متصلة' : 'عرض الصفحات';
    $('pageBox').classList.toggle('hidden', S.view !== 'page');
  }

  function setView(v) {
    S.view = v;
    store.set('view', v);
    $('viewBtnT').textContent = v === 'page' ? 'عرض السورة متصلة' : 'عرض الصفحات';
    $('pageBox').classList.toggle('hidden', v !== 'page');
    $('prevSurah').title = v === 'page' ? 'الصفحة السابقة' : 'السورة السابقة';
    $('nextSurah').title = v === 'page' ? 'الصفحة التالية' : 'السورة التالية';
    if (v === 'page') S.anchor = S.play && S.play.ayah ? { s: S.surah, a: S.play.ayah } : { s: S.surah, a: 1 };
    render();
  }

  function markSurahList() {
    [...$('surahList').children].forEach((d) => {
      const on = Number(d.dataset.s) === S.surah;
      d.classList.toggle('on', on);
      if (on) d.scrollIntoView({ block: 'nearest' });
    });
  }

  function updateTitles() {
    const rw = rawiObj();
    $('surahTitle').textContent = 'سورة ' + (S.surahNames[S.surah - 1] || '');
    let sub = '';
    if (S.view === 'page' && S.pageInfo) sub = 'صفحة ' + toAr(S.page) + ' · الجزء ' + toAr(S.pageInfo.jz);
    else {
      const t = S.texts[textKey()] && S.texts[textKey()][S.surah - 1];
      if (t) sub = toAr(t.length) + ' آية' + (t[0] && t[0][3] ? ' · الجزء ' + toAr(t[0][3]) : '');
    }
    $('riwayaTitle').textContent = sub;
    $('rwChipT').textContent = 'رواية ' + rw.name + ' عن ' + qShort(QIRAAT[S.q]);
    $('recChipT').textContent = S.rec ? 'الشيخ ' + recShort(S.rec) : 'لا توجد تلاوة';
  }

  async function getText(key) {
    if (!S.texts[key]) S.texts[key] = await api.text(key);
    return S.texts[key];
  }

  function showNotice() {
    const rw = rawiObj();
    const notice = $('notice');
    if (rw.legend) {
      const items = Array.isArray(rw.legend) ? rw.legend : [];
      notice.innerHTML = 'نص ' + esc(rw.source) + '. ' +
        items.map(([c, t]) => '<span class="kw-' + c + '">' + esc(t) + '</span>').join(' · ') +
        '. الكلمات التي لم يُتحقق منها نصًّا تظهر بخط المصحف الأصلي كما هي.';
      notice.classList.remove('hidden');
    } else if (rw.pdf && S.view === 'page') {
      notice.innerHTML = 'مصحف رواية <b>' + rw.name + '</b> المطبوع (المصدر: ' + rw.pdfSource + '). الكلمات الملوّنة في الصفحة هي مواضع الخلاف. اضغط أي آية لسماعها.';
      notice.classList.remove('hidden');
    } else if (rw.pdf) {
      notice.innerHTML = 'هذا عرض السورة <b>بنص حفص</b> مع التلاوة برواية ' + rw.name + '. لرؤية مصحف رواية ' + rw.name + ' نفسه اختر <b>«عرض الصفحات»</b>. الآيات التي فيها خلاف مُعلَّمة بخط منقّط.';
      notice.classList.remove('hidden');
    } else if (hafsBased(rw)) {
      notice.innerHTML = 'لا يوجد مصحف مطبوع منشور برواية <b>' + rw.name + '</b>، لذلك النص المعروض <b>برواية حفص</b>، والتلاوة الصوتية برواية ' + rw.name + '. ' +
        (rw.count ? 'الآيات مقسّمة ومرقّمة حسب <b>العدّ ' + rw.count + '</b> الذي يتبعه القارئ، لتطابق التلاوة. ' : '') +
        'الآيات التي فيها خلاف عن حفص مُعلَّمة بخط منقّط، مرّر الماوس عليها لترى قراءة ' + rw.name + '.';
      notice.classList.remove('hidden');
    } else notice.classList.add('hidden');
  }

  const surahHead = (s, n, rw) => '<div class="surah-head">سورة ' + S.surahNames[s - 1] + '<small>عدد آياتها ' + toAr(n) + ' في رواية ' + (rw.text && !rw.hafsBased ? rw.name : rw.count ? rw.name + ' (العدّ ' + rw.count + ')' : 'حفص') + '</small></div>';
  const basmalaDiv = () => '<div class="basmala" style="font-family:\'QF-hafs\'">' + BASMALA + '</div>';
  const ayahSpan = (s, a, t) => '<span class="ayah" data-s="' + s + '" data-a="' + a + '">' + t + '</span> ';

  async function render() {
    const token = ++S.loadToken;
    const key = textKey();
    showNotice();
    const m = $('mushaf');
    if (!S.texts[key]) m.innerHTML = '<div class="loading">جارِ تحميل النص…</div>';
    await getText(key);
    await getText('hafs');
    if (token !== S.loadToken) return;
    if (pdfMode()) {
      try {
        await ensurePdfIndex(rawiObj().pdf);
        if (token !== S.loadToken) return;
        await renderPdfPage(token);
        if (token !== S.loadToken) return;
      } catch (e) {
        console.error(e);
        renderPage(key);
      }
    } else if (S.view === 'page') renderPage(key); else renderSurahView(key);
    markSurahList();
    updateTitles();
    hidePop();
    markKhilaf();
    if (hafsBased()) loadKhilaf();
    if (S.play && S.play.ayah) highlight(S.play.ayah, true);
    fitPage();
    inkAttach();
    showInkBar();
  }
  const renderSurah = render;

  function renderSurahView(key) {
    const rw = rawiObj();
    const ayat = S.texts[key][S.surah - 1];
    $('mushaf').className = '';
    let html = surahHead(S.surah, ayat.length, rw);
    if (S.surah !== 9 && !basmalaIsAyah(ayat[0] && ayat[0][1])) html += basmalaDiv();
    html += '<div class="qtext" style="font-family:\'' + fontOf(key) + '\'">';
    for (const [a, t] of ayat) html += ayahSpan(S.surah, a, t);
    m_set(html + '</div>');
  }
  const m_set = (h) => { $('mushaf').innerHTML = h; };

  function renderPage(key) {
    const rw = rawiObj();
    if (S.anchor) { S.page = pageOf(key, S.anchor.s, S.anchor.a); S.anchor = null; }
    S.page = Math.max(1, Math.min(604, S.page || 1));
    store.set('page', S.page);
    const items = pagesOf(key)[S.page] || [];
    S.pageInfo = { jz: items[0] ? items[0].jz : 1 };
    if (items[0] && !(S.play && S.play.ayah)) { S.surah = items[0].s; store.set('surah', S.surah); }
    $('pageNum').value = S.page;
    $('mushaf').className = 'page-mode';
    let html = '<div class="page-top"><span>' + (items[0] ? 'سورة ' + S.surahNames[items[0].s - 1] : '') + '</span><span>الجزء ' + toAr(S.pageInfo.jz) + '</span></div>';
    let open = false;
    const close = () => { if (open) { html += '</div>'; open = false; } };
    for (const it of items) {
      if (it.a === 1) {
        close();
        html += surahHead(it.s, S.texts[key][it.s - 1].length, rw);
        if (it.s !== 9 && !basmalaIsAyah(it.t)) html += basmalaDiv();
      }
      if (!open) { html += '<div class="qtext" style="font-family:\'' + fontOf(key) + '\'">'; open = true; }
      html += ayahSpan(it.s, it.a, it.t);
    }
    close();
    html += '<div class="page-num">' + toAr(S.page) + '</div>';
    m_set(html);
  }

  async function renderPdfPage(token) {
    const rw = rawiObj();
    const idx = S.pdfIdx[rw.pdf];
    if (S.anchor) { S.page = pageOf('hafs', S.anchor.s, S.anchor.a); S.anchor = null; }
    S.page = Math.max(1, Math.min(604, S.page || 1));
    store.set('page', S.page);
    const items = idx.pages[String(S.page)] || [];
    const first = items.find((it) => !it.cont) || items[0];
    if (first && !(S.play && S.play.ayah)) { S.surah = first.s; store.set('surah', S.surah); }
    let jz = 1;
    if (first) { const h = S.texts.hafs[first.s - 1].find((x) => x[0] === first.a); if (h) jz = h[3]; }
    S.pageInfo = { jz };
    $('pageNum').value = S.page;
    const m = $('mushaf');
    m.className = 'pdf-mode';
    const avail = Math.max(320, $('page').clientWidth - 40);
    const cssW = Math.round(Math.min(avail, 700 * (S.pdfZoom || 1)));
    const wrap = document.createElement('div');
    wrap.className = 'pdf-wrap';
    const canvas = document.createElement('canvas');
    wrap.appendChild(canvas);
    const C = idx.crop || [0, 0, idx.w, idx.h];
    const k = cssW / (C[2] - C[0]);
    await window.PDFV.render(rw.pdf, S.page, canvas, Math.round(idx.w * k));
    if (token !== S.loadToken) return;
    canvas.style.marginLeft = -C[0] * k + 'px';
    canvas.style.marginTop = -C[1] * k + 'px';
    wrap.style.height = Math.round((C[3] - C[1]) * k) + 'px';
    for (const it of items) {
      for (const r of it.r) {
        const d = document.createElement('div');
        d.className = 'ayah pdf-ayah';
        d.dataset.s = it.s; d.dataset.a = it.a;
        d.style.left = (r[0] - 2 - C[0]) * k + 'px';
        d.style.top = (r[1] - 9 - C[1]) * k + 'px';
        d.style.width = (r[2] - r[0] + 4) * k + 'px';
        d.style.height = (r[3] - r[1] + 15) * k + 'px';
        wrap.appendChild(d);
      }
    }
    wrap.style.width = cssW + 'px';
    m.innerHTML = '';
    m.appendChild(wrap);
  }

  const ayahCount = () => {
    const d = S.texts[textKey()];
    return d ? d[S.surah - 1].length : 0;
  };

  function highlight(a, noFlip) {
    document.querySelectorAll('.ayah.playing').forEach((e) => e.classList.remove('playing'));
    if (!a) return;
    const els = document.querySelectorAll('.ayah[data-s="' + S.surah + '"][data-a="' + a + '"]');
    const el = els[0];
    if (!el) {
      // في عرض الصفحات: انتقل تلقائيًا للصفحة التي فيها الآية
      if (S.view === 'page' && !noFlip && S.texts[textKey()]) {
        S.page = pageOf(pdfMode() ? 'hafs' : textKey(), S.surah, a);
        store.set('page', S.page);
        render();
      }
      return;
    }
    els.forEach((e) => e.classList.add('playing'));
    const r = el.getBoundingClientRect(), p = $('page').getBoundingClientRect();
    if (r.top < p.top + 40 || r.bottom > p.bottom - 40) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (popSrc !== 'hover') setTimeout(() => showPop(el, 'play'), r.top < p.top + 40 || r.bottom > p.bottom - 40 ? 450 : 0);
  }


  /* ---------------- خلافات القراءات (نافذة منبثقة) ---------------- */
  const kpop = document.createElement('div');
  kpop.id = 'kpop';
  kpop.className = 'kpop hidden';
  document.body.appendChild(kpop);
  let popHideT = null, popHoverT = null, popSrc = null, popKey = null;
  const hafsBased = (rw = rawiObj()) => !rw.text || !!rw.hafsBased;
  const khilafOn = () => hafsBased() && $('showKhilaf').checked;

  async function loadKhilaf() {
    if (S.khilaf || S.khilafLoading) return;
    S.khilafLoading = true;
    try {
      const h = await getText('hafs');
      const res = await api.qiraatDump(h.map((x) => x.length));
      if (res && Object.keys(res).length) { S.khilaf = res; markKhilaf(); }
    } catch {}
    S.khilafLoading = false;
  }

  const normN = (x) => strip(x || '').replace(/\s+/g, ' ').trim();
  function isRawi(e, qi, rw) {
    const n = normN(e.n), me = normN(rw.name), q = normN(e.q), qn = normN(QIRAAT[qi].name);
    if (n && (n === me || n.replace(/^ال/, '') === me.replace(/^ال/, ''))) return !q || qn.includes(q) || q.includes(qn.split(' ')[0]);
    if (!n) return e.id === rw.rawi;
    return false;
  }
  const isHafs = (e) => normN(e.n) === 'حفص' || (!e.n && e.id === 10);

  function diffsFor(words) {
    const rw = rawiObj(), qi = S.q, out = [];
    for (const w of words || []) {
      let gMe = -1, gH = -1, au = null;
      w.rs.forEach((g, i) => g.rw.forEach((e) => {
        if (gMe < 0 && isRawi(e, qi, rw)) { gMe = i; au = e.au; }
        if (gH < 0 && isHafs(e)) gH = i;
      }));
      if (gMe >= 0 && gMe !== gH) out.push({ w: w.w, t: w.rs[gMe].t, h: gH >= 0 ? w.rs[gH].t : '', au });
    }
    return out;
  }

  // آيات حفص التي تغطيها هذه الآية (عند اختلاف العدّ)
  function refsFor(s, a) {
    const d = S.texts[textKey()];
    const x = d && d[s - 1] && d[s - 1].find((y) => y[0] === a);
    return x && x[4] ? x[4] : [a];
  }
  const plainAr = (t) => strip(String(t || '')).replace(/[^\u0621-\u064A]/g, '');
  function filterToAyah(words, s, a, refs) {
    if (refs.length === 1 && refs[0] === a && !rawiObj().count) return words;
    const d = S.texts[textKey()];
    const x = d && d[s - 1] && d[s - 1].find((y) => y[0] === a);
    if (!x) return words;
    const t = plainAr(x[1]);
    return words.filter((w) => { const p = plainAr(w.w); return !p || t.includes(p); });
  }
  function wordsSync(s, a) {
    if (!S.khilaf) return null;
    const refs = refsFor(s, a);
    let all = [];
    for (const r of refs) all = all.concat(S.khilaf[s + ':' + r] || []);
    return filterToAyah(all, s, a, refs);
  }
  async function wordsFor(s, a) {
    const w = wordsSync(s, a);
    if (w) return w;
    const refs = refsFor(s, a);
    let all = [];
    for (const r of refs) { try { all = all.concat(await api.ayahQiraat(s, r)); } catch {} }
    return filterToAyah(all, s, a, refs);
  }

  function markKhilaf() {
    const on = khilafOn() && S.khilaf;
    document.querySelectorAll('.ayah').forEach((el) => {
      const has = on && diffsFor(wordsSync(Number(el.dataset.s), Number(el.dataset.a))).length > 0;
      el.classList.toggle('khilaf', !!has);
    });
  }

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  async function showPop(el, src) {
    if (!khilafOn() || !el) return;
    const s = Number(el.dataset.s), a = Number(el.dataset.a);
    const key = s + ':' + a + ':' + S.q + ':' + S.r;
    const words = await wordsFor(s, a);
    if (src === 'hover' && popHoverEl !== el) return;
    const d = diffsFor(words);
    if (!d.length) { if (popSrc === src || src === 'play') hidePop(); return; }
    const rw = rawiObj();
    let h = '<div class="kp-title">الخلاف بين رواية ' + esc(rw.name) + ' وحفص <span>آية ' + toAr(a) + '</span></div><ul class="kp-list">';
    d.forEach((x, i) => {
      h += '<li><span class="kp-h">' + esc(x.h || x.w) + '</span><span class="kp-arrow">←</span><span class="kp-r">' + esc(x.t) + '</span>' +
        (x.au ? '<button class="kp-play" data-i="' + i + '" title="استمع للكلمة برواية ' + esc(rw.name) + '">▶</button>' : '') + '</li>';
    });
    h += '</ul><details class="kp-all"><summary>كل القراءات في هذه الآية</summary>';
    for (const w of words) {
      h += '<div class="kp-word"><b>' + esc(w.w) + '</b>';
      for (const g of w.rs) {
        const names = [...new Set(g.rw.map((e) => e.n + (e.q ? ' عن ' + e.q : '')))].join('، ');
        h += '<div class="kp-read"><span>' + esc(g.t) + '</span>: ' + esc(names) + '</div>';
      }
      h += '</div>';
    }
    h += '</details>';
    kpop.innerHTML = h;
    kpop.querySelectorAll('.kp-play').forEach((b) => (b.onclick = () => {
      const x = d[Number(b.dataset.i)];
      if (!audio.paused) pause();
      const w = new Audio(x.au); w.play().catch(() => {});
    }));
    popSrc = src; popKey = key;
    kpop.classList.remove('hidden');
    placePop(el);
  }

  function placePop(el) {
    const r = el.getBoundingClientRect();
    const w = Math.min(440, window.innerWidth - 24);
    kpop.style.width = w + 'px';
    let left = r.left + r.width / 2 - w / 2;
    left = Math.max(12, Math.min(window.innerWidth - w - 12, left));
    kpop.style.left = left + 'px';
    const ph = kpop.offsetHeight;
    let top = r.top - ph - 10;
    if (top < 70) top = Math.min(window.innerHeight - ph - 90, r.bottom + 10);
    kpop.style.top = Math.max(10, top) + 'px';
  }

  function hidePop() { kpop.classList.add('hidden'); popSrc = null; popKey = null; }
  let popHoverEl = null;

  function bindKhilaf() {
    const m = $('mushaf');
    m.addEventListener('mouseover', (e) => {
      const el = e.target.closest('.ayah');
      if (!el || !khilafOn() || INK.locked) return;
      if (el === popHoverEl) { clearTimeout(popHideT); return; }
      popHoverEl = el;
      clearTimeout(popHideT); clearTimeout(popHoverT);
      popHoverT = setTimeout(() => showPop(el, 'hover'), S.khilaf ? 150 : 400);
    });
    m.addEventListener('mouseout', (e) => {
      const el = e.target.closest('.ayah');
      if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
      clearTimeout(popHoverT);
      popHoverEl = null;
      popHideT = setTimeout(() => { if (popSrc === 'hover') restorePlayPop(); }, 300);
    });
    kpop.addEventListener('mouseenter', () => clearTimeout(popHideT));
    kpop.addEventListener('mouseleave', () => { if (popSrc === 'hover') popHideT = setTimeout(restorePlayPop, 300); });
    $('showKhilaf').checked = store.get('khilaf', true);
    $('showKhilaf').onchange = () => { store.set('khilaf', $('showKhilaf').checked); markKhilaf(); if (!$('showKhilaf').checked) hidePop(); };
    $('page').addEventListener('scroll', () => { if (popSrc === 'hover') hidePop(); else if (popSrc === 'play') { const el = document.querySelector('.ayah.playing'); if (el) placePop(el); } });
  }

  function restorePlayPop() {
    hidePop();
    const el = document.querySelector('.ayah.playing');
    if (el && S.play) showPop(el, 'play');
  }

  /* ---------------- عناوين الملفات الصوتية ---------------- */
  const base = (r) => (r.server || '').replace(/\/+$/, '') + '/';
  const VERSE_PATTERNS = [
    (s, a) => pad3(s) + pad3(a) + '.mp3',
    (s, a) => pad3(s) + '/' + pad3(a) + '.mp3',
    (s, a) => s + '/' + a + '.mp3',
    (s, a) => pad3(s) + '_' + pad3(a) + '.mp3',
    (s, a) => s + '_' + a + '.mp3',
  ];

  async function verseUrl(r, s, a) {
    const key = 'pat.' + r.id;
    const known = store.get(key, null);
    if (known !== null) return base(r) + VERSE_PATTERNS[known](s, a);
    for (let i = 0; i < VERSE_PATTERNS.length; i++) {
      const u = base(r) + VERSE_PATTERNS[i](s, a);
      if (await api.probe(u)) { store.set(key, i); return u; }
    }
    return base(r) + VERSE_PATTERNS[0](s, a); // محاولة أخيرة مباشرة
  }

  const surahUrl = (r, s) => base(r) + pad3(s) + '.mp3';

  /* ---------------- التوقيتات ---------------- */
  function normList(list) {
    const out = [];
    for (const it of list || []) {
      let a, s, e;
      if (Array.isArray(it)) { [a, s, e] = it; }
      else if (it && typeof it === 'object') {
        a = it.ayah ?? it.aya ?? it.verse ?? it.ayah_number ?? it.verse_number ?? it.number ?? it.a;
        s = it.start_time ?? it.start ?? it.from ?? it.startTime ?? it.timestamp_from ?? it.s;
        e = it.end_time ?? it.end ?? it.to ?? it.endTime ?? it.timestamp_to ?? it.e;
      }
      a = Number(a); s = Number(s); e = e == null ? NaN : Number(e);
      if (Number.isFinite(a) && Number.isFinite(s)) out.push({ a, s, e });
    }
    out.sort((x, y) => x.s - y.s);
    for (let i = 0; i < out.length; i++) if (!Number.isFinite(out[i].e)) out[i].e = out[i + 1] ? out[i + 1].s : Infinity;
    const allInt = out.every((x) => Number.isInteger(x.s));
    const max = Math.max(0, ...out.map((x) => x.s));
    if (allInt && max > 1000) out.forEach((x) => { x.s /= 1000; if (Number.isFinite(x.e)) x.e /= 1000; });
    return out;
  }

  function pickSurah(obj, s) {
    if (!obj) return null;
    if (Array.isArray(obj)) {
      if (obj.length && obj.every((x) => x && typeof x === 'object' && ('surah' in x || 'sura' in x || 'chapter' in x))) {
        const f = obj.filter((x) => Number(x.surah ?? x.sura ?? x.chapter) === s);
        if (f.length === 1 && Array.isArray(f[0].ayahs || f[0].timings || f[0].verses)) return f[0].ayahs || f[0].timings || f[0].verses;
        return f;
      }
      if (obj.length === 114 && Array.isArray(obj[0])) return obj[s - 1];
      return obj;
    }
    if (typeof obj === 'object') {
      for (const k of [String(s), pad3(s), 'surah_' + s, 's' + s]) if (obj[k]) return obj[k].ayahs || obj[k].timings || obj[k];
      for (const k of ['timings', 'data', 'surahs', 'suwar']) if (obj[k]) return pickSurah(obj[k], s);
    }
    return null;
  }

  function parseText(txt) {
    try { return JSON.parse(txt); } catch {}
    return txt.split(/\r?\n/).map((l) => l.split(/[,;\t ]+/).map(Number)).filter((r) => r.length >= 2 && r.every(Number.isFinite));
  }

  async function timingFor(r, s) {
    S.timings[r.id] = S.timings[r.id] || {};
    if (S.timings[r.id][s]) return S.timings[r.id][s];
    if (!S.timingRaw[r.id]) S.timingRaw[r.id] = await api.timing(r.id, r.timing_url);
    const files = S.timingRaw[r.id];
    const names = Object.keys(files);
    let list = null;
    const own = names.find((n) => { const m = /(\d+)\.\w+$/.exec(n.split('/').pop()); return m && Number(m[1]) === s; });
    if (own) list = pickSurah(parseText(files[own]), s);
    if (!list) for (const n of names) { list = pickSurah(parseText(files[n]), s); if (list && list.length) break; }
    const norm = normList(list).filter((x) => x.a > 0);
    S.timings[r.id][s] = norm;
    return norm;
  }

  /* ---------------- التشغيل ---------------- */
  function setStatus(t) { $('nowPlaying').textContent = t; }
  const repeatN = () => Number($('repeat').value) || 1;

  async function playAyah(a, fresh = true) {
    if (S.jamMode) return playJamAyah(a, fresh);
    const r = S.rec;
    if (!r) { setStatus('لا توجد تلاوة متاحة لهذه الرواية'); return; }
    if (fresh) S.repeatLeft = repeatN() - 1;
    const s = S.surah;
    S.lastAyah = { s, a };
    const k = kindOf(r);
    const name = cleanName(r).split(' — ')[0];
    highlight(a);
    setStatus('جارِ التحميل… سورة ' + S.surahNames[s - 1] + ' — آية ' + toAr(a));
    S.playSeq = (S.playSeq || 0) + 1;
    const token = S.playSeq;
    S.playTok = token;
    try {
      if (k === 'verse') {
        const u = await verseUrl(r, s, a);
        if (S.playTok !== token) return;
        S.play = { surah: s, ayah: a, mode: 'verse' };
        audio.src = u;
        await audio.play();
      } else if (k === 'timed') {
        const t = await timingFor(r, s);
        if (S.playTok !== token) return;
        const seg = t.find((x) => x.a === a);
        if (!seg) {
          setStatus('لا يوجد توقيت لهذه الآية عند هذا الشيخ — اختر شيخًا آخر');
          return;
        }
        const u = surahUrl(r, s);
        S.play = { surah: s, ayah: a, mode: 'timed', seg, list: t };
        if (audio.src !== u) {
          audio.src = u;
          await new Promise((res, rej) => { audio.onloadedmetadata = res; audio.onerror = rej; });
          fixUnits(t);
        }
        audio.currentTime = seg.s;
        await audio.play();
      } else {
        const u = surahUrl(r, s);
        S.play = { surah: s, ayah: null, mode: 'surah' };
        highlight(null);
        if (audio.src !== u) audio.src = u;
        audio.currentTime = 0;
        await audio.play();
      }
      audio.playbackRate = Number($('speed').value);
      setStatus((S.play.ayah ? 'سورة ' + S.surahNames[s - 1] + ' — آية ' + toAr(S.play.ayah) : 'سورة ' + S.surahNames[s - 1] + ' كاملة') + ' — الشيخ ' + name);
      $('btnPlay').textContent = '❚❚';
    } catch (e) {
      if (S.playTok !== token) return;
      setStatus('تعذّر تشغيل التلاوة — تأكد من الاتصال بالإنترنت أو اختر شيخًا آخر');
      $('btnPlay').textContent = '▶';
    }
  }

  // لو كانت التوقيتات بالمللي ثانية ولم نكتشف ذلك
  function fixUnits(t) {
    const d = audio.duration;
    if (!Number.isFinite(d) || !t.length) return;
    const max = Math.max(...t.map((x) => x.s));
    if (max > d * 5) t.forEach((x) => { x.s /= 1000; if (Number.isFinite(x.e)) x.e /= 1000; });
  }

  function afterAyah() {
    const p = S.play;
    if (!p) return;
    const prevSeg = p.seg;
    p.seg = null; // يمنع الاستدعاء المتكرر من timeupdate
    if (p.jam && p.part + 1 < p.hs.length) { playJamAyah(p.ayah, false, p.part + 1); return; }
    if (S.repeatLeft > 0) { S.repeatLeft--; playAyah(p.ayah, false); return; }
    if (!$('autoNext').checked) { pause(); return; }
    let n = p.ayah + 1;
    if (p.jam && S.allr && textKey() !== 'hafs') {
      // لا نعيد آية حفص نفسها لو كانت مقسومة على آيتين في هذه الرواية
      const last = Math.max(...p.hs);
      while (n <= ayahCount() && Math.max(...hafsOf(S.allr, textKey(), S.surah, n)) <= last) n++;
    }
    const max = p.mode === 'timed' ? Math.max(...p.list.map((x) => x.a)) : ayahCount();
    if (n <= max) {
      if (p.mode === 'timed') {
        const seg = p.list.find((x) => x.a === n);
        if (seg && Math.abs(audio.currentTime - seg.s) < 1.5) {
          // متصلة: نكمل بدون قطع
          S.play.ayah = n; S.play.seg = seg; S.repeatLeft = repeatN() - 1;
          highlight(n);
          setStatus('سورة ' + S.surahNames[S.surah - 1] + ' — آية ' + toAr(n) + ' — الشيخ ' + cleanName(S.rec).split(' — ')[0]);
          return;
        }
      }
      playAyah(n);
    } else {
      stopAudio();
      setStatus('انتهت سورة ' + S.surahNames[S.surah - 1]);
    }
  }

  audio.addEventListener('timeupdate', () => {
    const p = S.play;
    if (!p) return;
    if (p.mode === 'timed' && p.seg) {
      const len = (Number.isFinite(p.seg.e) ? p.seg.e : audio.duration) - p.seg.s;
      $('barFill').style.width = Math.min(100, Math.max(0, ((audio.currentTime - p.seg.s) / len) * 100)) + '%';
      if (Number.isFinite(p.seg.e) && audio.currentTime >= p.seg.e - 0.05) afterAyah();
    } else if (audio.duration) {
      $('barFill').style.width = (audio.currentTime / audio.duration) * 100 + '%';
    }
  });
  audio.addEventListener('ended', () => {
    if (!S.play) return;
    if (S.play.mode === 'surah') { stopAudio(); setStatus('انتهت السورة'); return; }
    if (S.play.mode === 'jam') {
      const p = S.play.page;
      if ($('autoNext').checked && p < 604) playJam(p + 1); else { stopAudio(); setStatus('انتهت صفحة ' + toAr(p) + ' من جمع القراءات العشر'); }
      return;
    }
    afterAyah();
  });

  function pause() { audio.pause(); $('btnPlay').textContent = '▶'; }
  function stopAudio() {
    S.playTok = -1;
    S.multiTok = -1;
    setGroupInfo('');
    $('allPanel').classList.add('hidden');
    audio.pause();
    S.play = null;
    highlight(null);
    if (popSrc === 'play') hidePop();
    $('btnPlay').textContent = '▶';
    $('barFill').style.width = '0';
  }


  /* ---------------- تشغيل الآية بكل الروايات ---------------- */
  S.multiTok = -1; S.multiSeq = 0;
  async function getAllr() {
    if (!S.allr) S.allr = await api.text('allr');
    return S.allr;
  }
  // آيات حفص التي تقابل الآية (s,a) في نص الرواية key
  function hafsOf(allr, key, s, a) {
    const row = allr[key] && allr[key][s - 1];
    if (!row) return [a];
    const out = [];
    row.forEach((x, i) => { const nums = x.split('|')[0].split(',').filter(Boolean).map(Number); if (nums.includes(a)) out.push(i + 1); });
    return out.length ? out : [a];
  }
  function recFor(rw) {
    const list = rankRecs(rw, recsForRawi(rw));
    const saved = store.get('rec.' + rw.rawi, null);
    return list.find((r) => String(r.id) === String(saved)) || list[0] || null;
  }
  function waitFor(cond, tok) {
    return new Promise((res) => {
      const iv = setInterval(() => { if (S.multiTok !== tok || cond()) { clearInterval(iv); res(); } }, 100);
    });
  }
  async function playClip(rec, s, a, tok) {
    const k = kindOf(rec);
    try {
      if (k === 'verse') {
        const u = await verseUrl(rec, s, a);
        if (S.multiTok !== tok) return false;
        audio.src = u;
        audio.playbackRate = Number($('speed').value);
        await audio.play();
        let ended = false; const on = () => { ended = true; };
        audio.addEventListener('ended', on, { once: true }); audio.addEventListener('error', on, { once: true });
        await waitFor(() => ended, tok);
        return true;
      }
      if (k === 'timed') {
        const t = await timingFor(rec, s);
        const seg = t.find((x) => x.a === a);
        if (!seg || S.multiTok !== tok) return false;
        const u = surahUrl(rec, s);
        if (audio.src !== u) {
          audio.src = u;
          await new Promise((res, rej) => { audio.onloadedmetadata = res; audio.onerror = rej; });
          fixUnits(t);
        }
        audio.currentTime = seg.s;
        audio.playbackRate = Number($('speed').value);
        await audio.play();
        await waitFor(() => audio.ended || (Number.isFinite(seg.e) && audio.currentTime >= seg.e - 0.05), tok);
        audio.pause();
        return true;
      }
    } catch { return false; }
    return false; // تلاوة سورة كاملة بلا توقيت: لا يمكن عزل الآية
  }
  // اسم مجموعة الرواة: القارئ كاملًا لو راوياه معًا، وإلا الراوي عن قارئه
  function groupNames(members) {
    const byQ = new Map();
    for (const m of members) { if (!byQ.has(m.q)) byQ.set(m.q, []); byQ.get(m.q).push(m.rw); }
    const out = [];
    for (const [q, rws] of byQ) out.push(rws.length === q.ruwat.length ? q.name + ' (' + rws.map((r) => r.name).join(' و') + ')' : rws[0].name + ' عن ' + q.name.replace(/^أبو /, 'أبي '));
    return out.join('، ');
  }
  function setGroupInfo(t) { const el = $('nowGroup'); el.textContent = t || ''; el.classList.toggle('hidden', !t); }
  async function playAllRiwayat() {
    const target = S.lastAyah || { s: S.surah, a: 1 };
    stopAudio();
    const tok = ++S.multiSeq; S.multiTok = tok;
    $('btnPlay').textContent = '❚❚';
    setStatus('جارِ تجهيز الروايات…');
    const allr = await getAllr();
    if (!S.groups) S.groups = await api.text('groups');
    if (S.multiTok !== tok) return;
    const hs = hafsOf(allr, textKey(), target.s, target.a);
    const row = (S.groups[target.s - 1] || [])[hs[0] - 1] || '';
    const byRawi = {};
    for (const q of QIRAAT) for (const rw of q.ruwat) byRawi[rw.rawi] = { rw, q };
    const ayatOf = (rw) => {
      const key = rw.text || 'hafs';
      if (key === 'hafs') return hs.slice();
      const r = allr[key] && allr[key][target.s - 1];
      const out = [];
      for (const h of hs) for (const n of ((r && r[h - 1]) || '').split('|')[0].split(',').filter(Boolean).map(Number)) if (!out.includes(n)) out.push(n);
      return out;
    };
    // كل قراءة مختلفة مرة واحدة، بترتيب القراء (تبدأ بقالون)، بصوت أول راوٍ في المجموعة له تلاوة متاحة
    const queue = [];
    for (const part of row.split('|').filter(Boolean)) {
      const members = part.split(',').map(Number).map((n) => byRawi[n]).filter(Boolean);
      let rep = null;
      for (const m of members) {
        const ays = ayatOf(m.rw);
        const rec = ays.length ? recFor(m.rw) : null;
        if (rec) { rep = { ...m, rec, ays }; break; }
      }
      queue.push({ members, rep });
    }
    highlight(target.a);
    if (!queue.length) { setStatus('لا توجد بيانات لهذه الآية'); $('btnPlay').textContent = '▶'; return; }
    const list = $('allList');
    list.innerHTML = '';
    const rowsEl = queue.map((it, i) => {
      const d = document.createElement('div');
      d.className = 'ap-row';
      d.innerHTML = '<div class="ap-n"></div><div class="ap-names"></div>';
      d.firstChild.textContent = toAr(i + 1);
      d.lastChild.textContent = groupNames(it.members);
      list.appendChild(d);
      return d;
    });
    const setRow = (i, st, note) => {
      const d = rowsEl[i];
      d.className = 'ap-row ' + st;
      if (st === 'done') d.firstChild.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
      const sm = d.lastChild.querySelector('small');
      if (sm) sm.remove();
      if (note) { const x = document.createElement('small'); x.textContent = note; d.lastChild.appendChild(x); }
    };
    $('apTitle').textContent = 'كل الروايات · الآية ' + toAr(target.a);
    $('apSub').textContent = queue.length === 1 ? 'يقرؤها الرواة العشرون بوجه واحد' : toAr(queue.length) + ' أوجه مختلفة · كل وجه يُقرأ مرة واحدة';
    $('apBar').style.width = '0';
    $('allPanel').classList.remove('hidden');
    const skipped = [];
    let played = 0;
    for (let i = 0; i < queue.length; i++) {
      if (S.multiTok !== tok) return;
      const { members, rep } = queue[i];
      const names = groupNames(members);
      if (!rep) { skipped.push(names); setRow(i, 'skip', 'لا توجد تلاوة متاحة'); continue; }
      setRow(i, 'now', 'يُقرأ الآن بصوت الشيخ ' + recShort(rep.rec));
      rowsEl[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      setStatus('(' + toAr(i + 1) + '/' + toAr(queue.length) + ') رواية ' + rep.rw.name + ' — الشيخ ' + cleanName(rep.rec).split(' — ')[0]);
      let ok = false;
      for (const a of rep.ays) { if (await playClip(rep.rec, target.s, a, tok)) ok = true; if (S.multiTok !== tok) return; }
      if (ok) { played++; setRow(i, 'done'); } else { skipped.push(names); setRow(i, 'skip', 'تعذّر التشغيل'); }
      $('apBar').style.width = ((i + 1) / queue.length) * 100 + '%';
    }
    if (S.multiTok !== tok) return;
    S.multiTok = -1;
    $('btnPlay').textContent = '▶';
    setGroupInfo('');
    setStatus(queue.length === 1 ? 'هذه الآية يقرؤها الرواة العشرون بوجه واحد' : 'انتهى: ' + toAr(played) + ' أوجه مختلفة في هذه الآية' + (skipped.length ? ' (تعذّر تشغيل: ' + skipped.join(' / ') + ')' : ''));
  }

  /* ---------------- جمع القراءات العشر (صفحة صفحة) ---------------- */
  // الختمة الزاهرة للشيخ طه الفهد: جمع القراءات العشر الصغرى (الشاطبية والدرة)، مقسمة على ٦٠٤ صفحات مصحف المدينة
  const JAM = { id: '16kb---taha--alfahd--by--alkhatmah--alzahera---10--reeding--all--qeraat--al3as', name: 'طه الفهد' };
  const jamUrl = (p) => 'https://archive.org/download/' + JAM.id + '/' + pad3(p) + '.mp3';
  // صفحة مصحف حفص (المدينة) التي فيها الآية (s,a) من نص الرواية الحالية
  async function hafsPageOf(s, a) {
    const key = textKey();
    let ha = a;
    if (key !== 'hafs') { const allr = await getAllr(); ha = hafsOf(allr, key, s, a)[0]; }
    const ayat = S.texts.hafs[s - 1];
    let best = ayat[0];
    for (const x of ayat) { if (x[0] <= ha) best = x; else break; }
    return best ? best[2] : 1;
  }
  async function currentHafsPage() {
    if (S.lastAyah) return hafsPageOf(S.lastAyah.s, S.lastAyah.a);
    if (S.view === 'page') {
      if (textKey() === 'hafs') return S.page;
      const it = (pagesOf(textKey())[S.page] || [])[0];
      if (it) return hafsPageOf(it.s, it.a);
    }
    return hafsPageOf(S.surah, 1);
  }
  // اعرض في عرض الصفحات الموضع الذي يقابل صفحة حفص p
  async function showHafsPage(p) {
    if (S.view !== 'page') return;
    const key = textKey();
    if (key === 'hafs') { if (S.page !== p) goPage(p, true); return; }
    const it = (pagesOf('hafs')[p] || [])[0];
    if (!it) return;
    const allr = await getAllr();
    const row = allr[key] && allr[key][it.s - 1];
    const ra = row && row[it.a - 1] ? Number(row[it.a - 1].split('|')[0].split(',')[0]) || it.a : it.a;
    const np = pageOf(key, it.s, ra);
    if (np !== S.page) goPage(np, true);
  }
  async function playJam(p) {
    if (!p) p = await currentHafsPage();
    p = Math.max(1, Math.min(604, p));
    stopAudio();
    const tok = ++S.playSeq; S.playTok = tok;
    S.play = { mode: 'jam', page: p };
    setStatus('جارِ التحميل… جمع القراءات العشر — صفحة ' + toAr(p));
    showHafsPage(p);
    try {
      audio.src = jamUrl(p);
      audio.playbackRate = Number($('speed').value);
      await audio.play();
      if (S.playTok !== tok) return;
      setStatus('جمع القراءات العشر — صفحة ' + toAr(p) + ' من مصحف المدينة — الشيخ ' + JAM.name + ' (الختمة الزاهرة)');
      $('btnPlay').textContent = '❚❚'; syncFsPlay();
    } catch (e) {
      if (S.playTok !== tok) return;
      setStatus('تعذّر تشغيل تسجيل الجمع — تأكد من الاتصال بالإنترنت');
      $('btnPlay').textContent = '▶'; syncFsPlay();
    }
  }

  // آيات حفص التي تقابل آية الرواية الحالية
  async function hafsAyat(s, a) {
    const key = textKey();
    if (key === 'hafs') return [a];
    return hafsOf(await getAllr(), key, s, a);
  }
  async function playJamAyah(a, fresh = true, part = 0) {
    if (fresh) S.repeatLeft = repeatN() - 1;
    const s = S.surah;
    S.lastAyah = { s, a };
    highlight(a);
    S.playSeq = (S.playSeq || 0) + 1;
    const token = S.playSeq;
    S.playTok = token;
    const hs = await hafsAyat(s, a);
    const u = api.jamUrl ? await api.jamUrl(s, hs[part]) : null;
    if (S.playTok !== token) return;
    if (!u) {
      setStatus('ملف هذه الآية غير متاح — هشغّل الصفحة كاملة');
      setTimeout(() => { if (S.playTok === token) playJam(); }, 1800);
      return;
    }
    S.play = { surah: s, ayah: a, mode: 'verse', jam: true, hs, part };
    try {
      audio.src = u;
      audio.playbackRate = Number($('speed').value);
      await audio.play();
      if (S.playTok !== token) return;
      setStatus('جمع القراءات العشر — سورة ' + S.surahNames[s - 1] + ' — آية ' + toAr(a) + (hs.length > 1 ? ' (' + toAr(part + 1) + '/' + toAr(hs.length) + ')' : '') + ' — الشيخ ' + JAM.name);
      $('btnPlay').textContent = '❚❚';
    } catch (e) {
      if (S.playTok !== token) return;
      setStatus('تعذّر تشغيل الآية بجمع العشر — تأكد من الاتصال بالإنترنت');
      $('btnPlay').textContent = '▶';
    }
  }
  function setJamMode(on) {
    S.jamMode = on;
    store.set('jamMode', on);
  }
  function setMode(m) {
    S.mode = m;
    store.set('mode', m);
    setJamMode(m === 'jam');
    [['modeOne', 'one'], ['btnAll', 'all'], ['btnJam', 'jam']].forEach(([id, k]) => { $(id).classList.toggle('on', m === k); $(id).setAttribute('aria-selected', m === k); });
  }
  async function updateJamDir() {
    const b = api.jamBase ? await api.jamBase() : '';
    $('jamDir').classList.toggle('on', !!b);
    $('jamDir').title = b ? 'مجلد آيات جمع العشر: ' + b + ' — اضغط للتغيير' : 'اختياري للتشغيل بدون إنترنت: اختر مجلد ملفات آيات الختمة الزاهرة بعد تحميلها — بدونه تُشغَّل الآيات من الإنترنت';
  }
  async function pickJamDir() {
    if (!api.jamPick) { setStatus('اختيار المجلد غير متاح في هذه النسخة'); return; }
    const r = await api.jamPick();
    if (r.ok) { setStatus('تم: ملفات آيات جمع العشر جاهزة — اضغط على أي آية'); setJamMode(true); }
    else if (r.error === 'notfound') setStatus('لم أجد ملفات الآيات (مثل S001A001.mp3) داخل هذا المجلد — اختر مجلد الشيخ طه الفهد');
    updateJamDir();
  }

  /* ---------------- القلم والتظليل وملء الشاشة ---------------- */
  const INK = {
    tool: 'hand', open: false, locked: store.get('locked', false),
    color: { pen: store.get('inkPen', '#d32f2f'), hl: store.get('inkHl', '#ffe14d') },
    strokes: [], key: null, cur: null, canvas: null,
  };
  const INK_COLORS = { pen: ['#d32f2f', '#1565c0', '#2e7d32', '#212121', '#8e24aa'], hl: ['#ffe14d', '#7cf25b', '#ff8fb8', '#5ad8f0', '#ffb347'] };
  const INK_W = { get pen() { return Math.max(2.5, (S.qsize || 34) / 10); }, get hl() { return (S.qsize || 34) * 0.8; }, erase: 18 };
  // الرسم مربوط بتخطيط الصفحة: نفس الرواية والصفحة وحجم الخط وعرض التخطيط
const inkKey = () => textKey() + '|' + (S.view === 'page' ? 'p' + S.page + '|' + (S.pageW0 || 0) + '|' + S.qsize : 's' + S.surah + '|' + $('mushaf').clientWidth + '|' + S.qsize);
  // عرض الصفحة بتخطيط ثابت ثم تكبيرها لتملأ المساحة، حتى لا يتحرك النص تحت الرسم عند تغيير حجم النافذة
  function fitPage() {
    const m = $('mushaf');
    if (!m.classList.contains('page-mode')) { m.style.zoom = ''; m.style.width = ''; m.style.minHeight = ''; S.pageZoom = 1; return; }
    const pg = $('page'), cs = getComputedStyle(pg);
    const avail = pg.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
    const W0 = avail >= 640 ? 760 : 380;
    S.pageW0 = W0;
    m.style.width = W0 + 'px';
    // ملاءمة الصفحة لارتفاع الشاشة: نصغّرها حتى ٢٠٪ لتظهر كاملة بلا تمرير، وإلا تُمرَّر
    const zw = Math.min(avail / W0, document.body.classList.contains('present') ? 2.2 : 1.6);
    m.style.zoom = 1; m.style.minHeight = '';
    const cv = $('inkCanvas'); if (cv) cv.style.height = '0px';
    const natH = m.scrollHeight;
    const availH = pg.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 4;
    const z = W0 < 760 ? zw : Math.max(0.5, Math.min(zw, natH > 0 ? Math.max(availH / natH, zw * 0.8) : zw));
    m.style.zoom = z;
    m.style.minHeight = Math.max(0, (pg.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / z - 4) + 'px';
    if (S.pageZoom !== z) S.pageZoom = z;
    inkSize();
  }
  function inkAttach() {
    const m = $('mushaf');
    let c = $('inkCanvas');
    if (!c) { c = document.createElement('canvas'); c.id = 'inkCanvas'; m.appendChild(c); bindInkCanvas(c); }
    INK.canvas = c;
    INK.key = inkKey();
    INK.strokes = store.get('ink.' + INK.key, []);
    inkMode();
    requestAnimationFrame(inkSize);
  }
  function inkSize() {
    const c = INK.canvas, m = $('mushaf');
    if (!c || !c.isConnected) return;
    c.style.height = '0px';
    const w = m.clientWidth, h = m.scrollHeight, dpr = (window.devicePixelRatio || 1) * (S.pageZoom || 1);
    c.style.width = w + 'px'; c.style.height = h + 'px';
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    inkDraw();
  }
  function strokePath(ctx, st, W) {
    const p = st.p;
    ctx.beginPath();
    ctx.moveTo(p[0][0] * W, p[0][1] * W);
    if (p.length === 1) ctx.lineTo(p[0][0] * W + 0.1, p[0][1] * W);
    for (let i = 1; i < p.length - 1; i++) {
      const mx = (p[i][0] + p[i + 1][0]) / 2 * W, my = (p[i][1] + p[i + 1][1]) / 2 * W;
      ctx.quadraticCurveTo(p[i][0] * W, p[i][1] * W, mx, my);
    }
    if (p.length > 1) ctx.lineTo(p[p.length - 1][0] * W, p[p.length - 1][1] * W);
  }
  function inkDraw() {
    const c = INK.canvas;
    if (!c) return;
    const W = parseFloat(c.style.width) || c.width, k = c.width / W, ctx = c.getContext('2d');
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const all = INK.cur ? INK.strokes.concat([INK.cur]) : INK.strokes;
    for (const st of all) {
      ctx.globalAlpha = st.t === 'hl' ? 0.45 : 1;
      ctx.strokeStyle = st.c;
      ctx.lineWidth = st.w * W;
      ctx.lineCap = st.t === 'hl' ? 'square' : 'round';
      strokePath(ctx, st, W);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const inkSave = () => {
    const k = 'ink.' + INK.key;
    if (INK.strokes.length) store.set(k, INK.strokes); else { try { localStorage.removeItem('qa.' + k); } catch {} }
  };
  function inkEraseAt(x, y, r) {
    const n = INK.strokes.length;
    INK.strokes = INK.strokes.filter((st) => !st.p.some((q) => Math.hypot(q[0] - x, q[1] - y) < r + st.w / 2));
    if (INK.strokes.length !== n) { inkDraw(); inkSave(); }
  }
  function bindInkCanvas(c) {
    const pt = (e) => { const r = c.getBoundingClientRect(), W = r.width; return [+((e.clientX - r.left) / W).toFixed(4), +((e.clientY - r.top) / W).toFixed(4), W]; };
    c.addEventListener('pointerdown', (e) => {
      if (INK.tool === 'hand') return;
      e.preventDefault();
      c.setPointerCapture(e.pointerId);
      const [x, y, W] = pt(e);
      if (INK.tool === 'erase') { INK.cur = { erase: true }; inkEraseAt(x, y, INK_W.erase / W); return; }
      INK.cur = { t: INK.tool, c: INK.color[INK.tool], w: +(INK_W[INK.tool] / W).toFixed(4), p: [[x, y]] };
      inkDraw();
    });
    c.addEventListener('pointermove', (e) => {
      if (!INK.cur) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of evs.length ? evs : [e]) {
        const [x, y, W] = pt(ev);
        if (INK.cur.erase) { inkEraseAt(x, y, INK_W.erase / W); continue; }
        const l = INK.cur.p[INK.cur.p.length - 1];
        if (Math.hypot(l[0] - x, l[1] - y) * W < 1.5) continue;
        INK.cur.p.push([x, y]);
      }
      if (!INK.cur.erase) inkDraw();
    });
    const end = () => {
      if (!INK.cur) return;
      if (!INK.cur.erase) { INK.strokes.push(INK.cur); inkSave(); }
      INK.cur = null;
      inkDraw();
    };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
  }
  function inkMode() {
    const c = INK.canvas, drawing = INK.tool !== 'hand';
    if (c) { c.style.pointerEvents = drawing ? 'auto' : 'none'; c.style.cursor = INK.tool === 'erase' ? 'cell' : 'crosshair'; }
    document.body.classList.toggle('ink-drawing', drawing);
    document.body.classList.toggle('ink-locked', INK.locked || drawing);
    document.querySelectorAll('#inkBar [data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === INK.tool));
    const lb = $('lockBtn');
    lb.classList.toggle('on', INK.locked);
    $('lockT').textContent = INK.locked ? 'موقوفة' : 'تعمل';
    lb.title = INK.locked ? 'الضغط على الآيات لا يشغّل القارئ — اضغط لإعادة التشغيل باللمس' : 'الضغط على أي آية يشغّلها — اضغط لإيقاف ذلك أثناء الشرح';
    const kind = INK.tool === 'pen' ? 'pen' : 'hl';
    $('inkDot').style.background = INK.color[kind];
    $('inkColors').innerHTML = INK_COLORS[kind].map((col) => '<button class="sw' + (INK.color[kind] === col ? ' on' : '') + '" data-col="' + col + '" style="background:' + col + '" aria-label="اللون"></button>').join('')
      + '<button id="inkClear" class="ib" aria-label="مسح كل الرسم في هذه الصفحة" title="مسح كل الرسم في هذه الصفحة"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>';
  }
  function setTool(t) {
    INK.tool = t;
    if (t !== 'hand' && !INK.locked) { INK.locked = true; store.set('locked', true); }
    inkMode();
  }
  function showInkBar() {
    const on = document.body.classList.contains('present');
    $('inkBar').classList.toggle('hidden', !on);
    if (!on) $('inkColors').classList.add('hidden');
    if (!on && INK.tool !== 'hand') { INK.tool = 'hand'; inkMode(); }
  }
  function syncFsPlay() { const b = $('fsPlay'); if (b) b.textContent = $('btnPlay').textContent; }
  function setPresent(on) {
    document.body.classList.toggle('present', on);
    if (on) {
      document.body.classList.remove('immersive');
      closePops();
      if (S.view !== 'page') setView('page');
      const el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(() => {});
    } else {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
      // الرجوع للواجهة العادية يعيد تشغيل القراءة باللمس
      INK.tool = 'hand'; INK.locked = false; store.set('locked', false); inkMode();
    }
    showInkBar();
    setTimeout(() => { fitPage(); inkAttach(); }, 350);
  }
  function bindInk() {
    $('inkBtn').onclick = () => { setPresent(true); setTool('pen'); };
    $('fsBtn').onclick = () => setPresent(!document.body.classList.contains('present'));
    $('fsExit').onclick = () => setPresent(false);
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('present')) setPresent(false); });
    $('inkBar').addEventListener('click', (e) => {
      const t = e.target.closest('[data-tool]');
      if (t) { setTool(t.dataset.tool); return; }
      const sw = e.target.closest('[data-col]');
      if (sw) {
        const k = INK.tool === 'pen' ? 'pen' : 'hl';
        INK.color[k] = sw.dataset.col; store.set(k === 'hl' ? 'inkHl' : 'inkPen', sw.dataset.col);
        if (INK.tool !== k) setTool(k); else inkMode();
        $('inkColors').classList.add('hidden');
        return;
      }
      if (e.target.closest('#inkClear')) { if (INK.strokes.length) { INK.strokes = []; inkSave(); inkDraw(); } $('inkColors').classList.add('hidden'); return; }
      if (e.target.closest('#inkColorBtn')) { $('inkColors').classList.toggle('hidden'); }
    });
    $('lockBtn').onclick = () => { INK.locked = !INK.locked; store.set('locked', INK.locked); if (!INK.locked && INK.tool !== 'hand') INK.tool = 'hand'; inkMode(); };
    $('inkUndo').onclick = () => { INK.strokes.pop(); inkSave(); inkDraw(); };
    $('fsPlay').onclick = () => { $('btnPlay').click(); syncFsPlay(); };
    let rz = null;
    window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const k = INK.key; fitPage(); if (inkKey() !== k) inkAttach(); else inkSize(); }, 200); });
    new MutationObserver(syncFsPlay).observe($('btnPlay'), { childList: true, characterData: true, subtree: true });
    inkMode();
  }

  /* ---------------- واجهة المستخدم ---------------- */
  function setFont(px) {
    px = Math.max(20, Math.min(64, px));
    document.documentElement.style.setProperty('--qsize', px + 'px');
    store.set('qsize', px);
    S.qsize = px;
    if (S.loadToken) setTimeout(() => { fitPage(); inkAttach(); }, 50);
  }
  function applyTheme(dark) {
    document.body.classList.toggle('dark', dark);
    store.set('dark', dark);
    $('theme').textContent = dark ? '☀' : '☾';
  }

  let toastT = null;
  function toast(t, ms = 2200) {
    const el = $('toast');
    el.textContent = t; el.classList.remove('hidden');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hidden'), ms);
  }
  // خطوة واحدة للخلف: تقفل آخر حاجة مفتوحة بدل الخروج من التطبيق
  function goBack() {
    if (closePops()) return true;
    if (document.querySelector('.kpop:not(.hidden)')) { hidePop(); return true; }
    if (document.body.classList.contains('menu-open')) { closeSheet(); return true; }
    if (document.body.classList.contains('present')) { setPresent(false); return true; }
    if (document.body.classList.contains('immersive')) { setImmersive(false); return true; }
    if (!$('allPanel').classList.contains('hidden')) { stopAudio(); setStatus('اضغط على أي آية لسماعها'); return true; }
    return false;
  }
  function setImmersive(on) {
    document.body.classList.toggle('immersive', on);
    if (on && !store.get('immHint', false)) { toast('لإظهار الأزرار: اضغط «إظهار الأزرار» تحت أو زر الرجوع', 3500); store.set('immHint', true); }
    setTimeout(fitPage, 50);
  }
  function bindBack() {
    $('showBars').onclick = () => setImmersive(false);
    let lastBack = 0;
    const capApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (capApp && capApp.addListener) {
      capApp.addListener('backButton', () => {
        if (goBack()) return;
        if (Date.now() - lastBack < 2000) { capApp.exitApp(); return; }
        lastBack = Date.now();
        toast('اضغط رجوع مرة أخرى للخروج');
      });
    } else if (location.protocol.startsWith('http')) {
      // المتصفح: زر الرجوع يقفل آخر حاجة مفتوحة
      try {
        history.pushState({ qa: 1 }, '');
        window.addEventListener('popstate', () => { if (goBack()) history.pushState({ qa: 1 }, ''); });
      } catch {}
    }
  }
  function closePops() {
    let any = false;
    document.querySelectorAll('.pop:not(.hidden)').forEach((p) => { p.classList.add('hidden'); any = true; });
    $('setBtn').classList.remove('on');
    return any;
  }
  function bindUI() {
    $('mushaf').addEventListener('click', (e) => {
      if (INK.tool !== 'hand') return;
      if (closePops()) return;
      const el = e.target.closest('.ayah');
      if (!el) {
        // لمسة خارج الآيات: إخفاء الأزرار وإظهارها (وضع القراءة)
        if (!document.body.classList.contains('present') && !e.target.closest('button,a,input,select,img.kimg')) setImmersive(!document.body.classList.contains('immersive'));
        return;
      }
      if (INK.locked) return;
      const sn = Number(el.dataset.s);
      if (sn !== S.surah) { S.surah = sn; store.set('surah', sn); markSurahList(); updateTitles(); }
      S.lastAyah = { s: sn, a: Number(el.dataset.a) };
      if (S.mode === 'all') playAllRiwayat(); else playAyah(Number(el.dataset.a));
    });
    $('reciter').onchange = () => {
      const r = S.recitations.find((x) => String(x.id) === $('reciter').value);
      if (r) { stopAudio(); setRec(r); }
    };
    $('surahSearch').oninput = (e) => {
      const q = strip(e.target.value.trim());
      [...$('surahList').children].forEach((d) => d.classList.toggle('hidden', q && !d.dataset.k.includes(q)));
    };
    $('prevSurah').onclick = () => (S.view === 'page' ? goPage(S.page - 1) : goSurah(S.surah - 1));
    $('nextSurah').onclick = () => (S.view === 'page' ? goPage(S.page + 1) : goSurah(S.surah + 1));
    $('viewBtn').onclick = () => setView(S.view === 'page' ? 'surah' : 'page');
    $('pageNum').onchange = () => goPage(Number($('pageNum').value) || 1);
    S.pdfZoom = store.get('pdfZoom', 1);
    const zoom = (d) => { S.pdfZoom = Math.max(0.6, Math.min(1.8, Math.round((S.pdfZoom + d) * 10) / 10)); store.set('pdfZoom', S.pdfZoom); render(); };
    $('fontUp').onclick = () => (pdfMode() ? zoom(0.1) : setFont(S.qsize + 3));
    $('fontDown').onclick = () => (pdfMode() ? zoom(-0.1) : setFont(S.qsize - 3));
    let rzT = null;
    window.addEventListener('resize', () => { if (!pdfMode()) return; clearTimeout(rzT); rzT = setTimeout(render, 250); });
    $('theme').onclick = () => applyTheme(!document.body.classList.contains('dark'));
    $('btnPlay').onclick = () => {
      if (S.multiTok > 0) { if (audio.paused) { audio.play(); $('btnPlay').textContent = '❚❚'; } else { audio.pause(); $('btnPlay').textContent = '▶'; } return; }
      if (S.play && audio.paused && audio.src) { audio.play(); $('btnPlay').textContent = '❚❚'; }
      else if (S.play && !audio.paused) pause();
      else if (S.mode === 'all') playAllRiwayat();
      else playAyah(S.lastAyah && S.lastAyah.s === S.surah ? S.lastAyah.a : 1);
    };
    $('modeOne').onclick = () => { if (S.mode !== 'one') { stopAudio(); setMode('one'); setStatus('اضغط على أي آية لسماعها'); } };
    $('btnAll').onclick = () => { if (S.mode !== 'all') { stopAudio(); setMode('all'); setStatus('كل الروايات: اضغط على أي آية لسماع أوجهها المختلفة'); } };
    $('menuBtn').onclick = () => openSheet('lblSurah');
    $('rwChip').onclick = () => openSheet('lblRiwaya');
    $('recChip').onclick = () => openSheet('lblRec');
    $('sideClose').onclick = closeSheet;
    $('scrim').onclick = closeSheet;
    $('surahList').addEventListener('click', () => setTimeout(closeSheet, 150));
    $('apClose').onclick = () => { stopAudio(); setStatus('اضغط على أي آية لسماعها'); };
    $('moreBtn').onclick = (e) => { e.stopPropagation(); const h = $('moreMenu').classList.contains('hidden'); closePops(); $('moreMenu').classList.toggle('hidden', !h); };
    $('setBtn').onclick = (e) => { e.stopPropagation(); const h = $('plSettings').classList.contains('hidden'); closePops(); $('plSettings').classList.toggle('hidden', !h); $('setBtn').classList.toggle('on', h); };
    document.addEventListener('click', (e) => { if (!e.target.closest('.pop, #moreBtn, #setBtn, #inkColorBtn')) closePops(); });
    $('viewBtn').addEventListener('click', () => setTimeout(closePops, 100));
    $('fsBtn').addEventListener('click', () => setTimeout(closePops, 100));
    // السحب لتقليب الصفحات (الصفحة التالية بالسحب من الشمال لليمين كالمصحف)
    let tx = null;
    $('page').addEventListener('touchstart', (e) => { tx = e.touches.length === 1 && INK.tool === 'hand' ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null; }, { passive: true });
    $('page').addEventListener('touchend', (e) => {
      if (!tx) return;
      const t = e.changedTouches[0], dx = t.clientX - tx.x, dy = t.clientY - tx.y;
      const ok = Math.abs(dx) > 70 && Math.abs(dy) < Math.abs(dx) * 0.5 && Date.now() - tx.t < 700;
      tx = null;
      if (!ok) return;
      if (dx > 0) $('nextSurah').click(); else $('prevSurah').click();
    }, { passive: true });
    $('btnStop').onclick = () => { stopAudio(); setStatus('اضغط على أي آية لسماعها'); };
    $('btnJam').onclick = () => { if (S.mode !== 'jam') { stopAudio(); setMode('jam'); setStatus('جمع العشر: اضغط على أي آية لسماعها بجمع القراءات العشر'); } };
    $('jamDir').onclick = pickJamDir;
    setMode(store.get('mode', store.get('jamMode', false) ? 'jam' : 'one'));
    updateJamDir();
    $('btnNext').onclick = () => {
      if (S.play && S.play.mode === 'jam') { if (S.play.page < 604) playJam(S.play.page + 1); return; } const a = S.play && S.play.ayah ? S.play.ayah + 1 : 1; if (a <= ayahCount()) playAyah(a); };
    $('btnPrev').onclick = () => {
      if (S.play && S.play.mode === 'jam') { if (S.play.page > 1) playJam(S.play.page - 1); return; } const a = S.play && S.play.ayah ? S.play.ayah - 1 : 1; if (a >= 1) playAyah(a); };
    $('speed').onchange = () => { audio.playbackRate = Number($('speed').value); };
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.key === 'Escape') goBack();
      if (e.code === 'Space') { e.preventDefault(); $('btnPlay').click(); }
      if (e.key === 'PageDown') { e.preventDefault(); $('nextSurah').click(); }
      if (e.key === 'PageUp') { e.preventDefault(); $('prevSurah').click(); }
      if (e.key === 'ArrowLeft') $('btnNext').click();
      if (e.key === 'ArrowRight') $('btnPrev').click();
    });
  }

  window.addEventListener('online', async () => { if (!S.recitations.length) { await loadReciters(true); fillReciters(); } });
  init();
})();

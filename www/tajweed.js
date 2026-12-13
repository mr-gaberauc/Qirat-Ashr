// تصحيح التجويد على الجهاز: نموذج HisnLabs Tajweed v2 (Apache-2.0) + محرك القواعد imam.py منقولًا إلى JavaScript
(function (root) {
  'use strict';

  const PH = ['ء', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ا', 'ۦ', 'ۥ', 'َ', 'ُ', 'ِ', '۪', 'ـ', 'ٲ', 'ڇ', 'ں', '۾', 'ۜ', 'ؙ'];
  const SR = 16000, LEAD = Math.round(SR * 0.4);
  const LONG = new Set(['ا', 'ۥ', 'ۦ']);
  const HARAKAT = new Set(['َ', 'ُ', 'ِ']);
  const NASAL = new Set(['ن', 'م']);
  const ONSET = 3;
  // حروف الإطباق ونظائرها المرققة: الخطأ فيها ذهاب الإطباق
  const ITBAQ = { 'ص': 'س', 'ض': 'دذ', 'ط': 'ت', 'ظ': 'ذز' };
  const TIME_SIX = 8.3, TIME_FIVE = 7.0;
  const MADD_AR = {
    NormalMaddRule: 'المد الطبيعي', MonfaselMaddRule: 'المد المنفصل', MottaselMaddRule: 'المد المتصل', MottaselMaddPauseRule: 'المد المتصل وقفًا',
    LazemMaddRule: 'المد اللازم', AaredMaddRule: 'المد العارض للسكون', LeenMaddRule: 'مد اللين', BadalMadd: 'مد البدل', LeenHamzaMadd: 'مد اللين المهموز',
  };
  const COUNTS = { 2: 'حركتان', 3: 'ثلاث حركات', 4: 'أربع حركات', 5: 'خمس حركات', 6: 'ست حركات' };
  const counts = (n) => (n ? COUNTS[n] || n + ' حركات' : 'بلا مد');
  const VOWEL = { 'َ': 'فتحة', 'ُ': 'ضمة', 'ِ': 'كسرة' };
  // ما يظهر للطفل مباشرة، وما يظهر لولي الأمر كملاحظة محتملة فقط (قياس النموذج فيه أضعف)
  const SOFT = new Set(['NormalMaddRule', 'LeenMaddRule', 'BadalMadd', 'madd_added', 'MonfaselMaddRule:uneven', 'MottaselMaddRule:uneven', 'BadalMadd:uneven']);
  const SKIP = new Set(['AaredMaddRule', 'AaredMaddRule:uneven']); // الأوجه الثلاثة جائزة، وقياسه غير موثوق

  let ort = null, session = null, MEL = null, REFS = null, BASE = '';

  async function init(base) {
    if (session) return true;
    BASE = new URL(base || './', root.location.href).href;
    ort = root.ort;
    if (!ort) throw new Error('ort-missing');
    ort.env.wasm.wasmPaths = BASE + 'ort/';
    ort.env.wasm.numThreads = 1;
    const [m, r] = await Promise.all([fetch(BASE + 'data/mel80.bin').then((x) => x.arrayBuffer()), fetch(BASE + 'data/tajweed_refs.json').then((x) => x.json())]);
    MEL = new Float32Array(m); REFS = r;
    session = await ort.InferenceSession.create(BASE + 'models/tajweed-int8.onnx', { executionProviders: ['wasm'] });
    return true;
  }

  /* ---------------- طيف الصوت (مطابق لـ faster_whisper) ---------------- */
  const NF = 400, HOP = 160, BINS = 201;
  let COS = null, SIN = null, WIN = null;
  function tables() {
    if (COS) return;
    COS = new Float32Array(NF * BINS); SIN = new Float32Array(NF * BINS); WIN = new Float32Array(NF);
    for (let n = 0; n < NF; n++) WIN[n] = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / NF);
    for (let k = 0; k < BINS; k++) for (let n = 0; n < NF; n++) { const a = (2 * Math.PI * k * n) / NF; COS[k * NF + n] = Math.cos(a); SIN[k * NF + n] = Math.sin(a); }
  }
  function logMel(x) {
    tables();
    const len = x.length, pad = NF / 2, p = new Float32Array(len + 2 * pad);
    p.set(x, pad);
    for (let i = 0; i < pad; i++) { p[pad - 1 - i] = x[Math.min(len - 1, i + 1)]; p[pad + len + i] = x[Math.max(0, len - 2 - i)]; }
    const T = Math.floor((p.length - NF) / HOP);
    const out = new Float32Array(80 * T), fr = new Float32Array(NF), mag = new Float32Array(BINS);
    let max = -1e30;
    for (let t = 0; t < T; t++) {
      const o = t * HOP;
      for (let n = 0; n < NF; n++) fr[n] = p[o + n] * WIN[n];
      for (let k = 0; k < BINS; k++) {
        let re = 0, im = 0; const b = k * NF;
        for (let n = 0; n < NF; n++) { re += fr[n] * COS[b + n]; im -= fr[n] * SIN[b + n]; }
        mag[k] = re * re + im * im;
      }
      for (let m = 0; m < 80; m++) {
        let s = 0; const b = m * BINS;
        for (let k = 0; k < BINS; k++) s += MEL[b + k] * mag[k];
        const v = Math.log10(Math.max(s, 1e-10));
        out[m * T + t] = v; if (v > max) max = v;
      }
    }
    const floor = max - 8;
    for (let i = 0; i < out.length; i++) out[i] = (Math.max(out[i], floor) + 4) / 4;
    return { data: out, T };
  }

  /* ---------------- الاستماع ---------------- */
  async function hearChunk(x) {
    const a = new Float32Array(x.length + 2 * LEAD); a.set(x, LEAD);
    const m = logMel(a);
    let T = Math.min(3000, Math.floor(m.T / 2) * 2);
    let data = m.data;
    if (T !== m.T) { data = new Float32Array(80 * T); for (let r = 0; r < 80; r++) data.set(m.data.subarray(r * m.T, r * m.T + T), r * T); }
    const res = await session.run({ mel: new ort.Tensor('float32', data, [1, 80, T]), riwaya: new ort.Tensor('int64', BigInt64Array.from([0n]), [1]) });
    const lp = res.logprobs.data, F = res.logprobs.dims[1], V = res.logprobs.dims[2];
    const step = a.length / SR / F;
    let s = '', probs = [], times = [], prev = 0, last = -1;
    for (let t = 0; t < F; t++) {
      let bi = 0, bv = -1e30; const o = t * V;
      for (let v = 0; v < V; v++) if (lp[o + v] > bv) { bv = lp[o + v]; bi = v; }
      if (bi !== 0) last = t;
      if (bi !== prev && bi !== 0) { s += PH[bi - 1]; probs.push(Math.exp(bv)); times.push((t + 0.5) * step - LEAD / SR); }
      prev = bi;
    }
    times.push(last >= 0 ? (last + 1) * step - LEAD / SR : 0);
    return { s, probs, times };
  }

  // تقسيم التسجيل عند السكتات إلى مقاطع لا تتجاوز ٢٨ ثانية
  function segments(x) {
    const F = Math.floor(x.length / 320), e = new Float32Array(F);
    for (let i = 0; i < F; i++) { let s = 0; for (let j = i * 320; j < (i + 1) * 320; j++) s += x[j] * x[j]; e[i] = Math.sqrt(s / 320); }
    const sorted = Array.from(e).sort((a, b) => a - b), thr = Math.max(0.004, sorted[Math.floor(F * 0.2)] * 2.5);
    const cuts = [0]; let start = 0;
    while (F - start > 28 * 50) {
      let best = -1, bestLen = 0, run = 0;
      for (let i = start + 6 * 50; i < start + 28 * 50 && i < F; i++) {
        run = e[i] < thr ? run + 1 : 0;
        if (run >= bestLen && run > 0) { bestLen = run; best = i - Math.floor(run / 2); }
      }
      if (best < 0 || bestLen < 8) { let mi = start + 27 * 50, mv = 1e9; for (let i = start + 20 * 50; i < start + 28 * 50 && i < F; i++) if (e[i] < mv) { mv = e[i]; mi = i; } best = mi; }
      cuts.push(best); start = best;
    }
    cuts.push(F);
    const out = [];
    for (let i = 0; i + 1 < cuts.length; i++) out.push([cuts[i] * 320, Math.min(x.length, cuts[i + 1] * 320)]);
    return out;
  }

  async function hear(x) {
    let s = '', probs = [], times = [], breaks = [];
    for (const [a, b] of segments(x)) {
      if (b - a < SR * 0.3) continue;
      const r = await hearChunk(x.subarray(a, b));
      const off = a / SR;
      if (s) breaks.push(s.length);
      s += r.s; probs = probs.concat(r.probs);
      times = times.slice(0, s.length - r.s.length).concat(r.times.slice(0, -1).map((t) => t + off));
      times.push(r.times[r.times.length - 1] + off);
    }
    if (times.length !== s.length + 1) times = null;
    return { s, probs, times, breaks };
  }

  /* ---------------- صوت → 16 كيلوهرتز ---------------- */
  async function decode(arrayBuffer) {
    const dv = new DataView(arrayBuffer);
    const tag = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
    if (tag === 'RIFF' && dv.getUint32(24, true) === SR && dv.getUint16(34, true) === 16) {
      const n = (arrayBuffer.byteLength - 44) >> 1, out = new Float32Array(n);
      for (let i = 0; i < n; i++) out[i] = dv.getInt16(44 + i * 2, true) / 32768;
      return out;
    }
    const AC = root.AudioContext || root.webkitAudioContext;
    const ctx = new AC();
    const buf = await ctx.decodeAudioData(arrayBuffer.slice(0));
    try { ctx.close(); } catch (e) {}
    const len = Math.ceil(buf.duration * SR);
    const off = new (root.OfflineAudioContext || root.webkitOfflineAudioContext)(1, len, SR);
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
    const r = await off.startRendering();
    return r.getChannelData(0).slice();
  }

  /* ---------------- محاذاة (Levenshtein opcodes) ---------------- */
  // مطابق لـ python-Levenshtein: يحذف البداية والنهاية المشتركتين، ويُكمل في نفس الاتجاه عند التساوي
  function opcodes(A, B) {
    let pre = 0; while (pre < A.length && pre < B.length && A[pre] === B[pre]) pre++;
    let suf = 0; while (suf < A.length - pre && suf < B.length - pre && A[A.length - 1 - suf] === B[B.length - 1 - suf]) suf++;
    const a = A.slice(pre, A.length - suf), b = B.slice(pre, B.length - suf);
    const n = a.length, m = b.length, W = m + 1;
    const D = new Uint32Array((n + 1) * W);
    for (let j = 0; j <= m; j++) D[j] = j;
    for (let i = 1; i <= n; i++) {
      D[i * W] = i; const ai = a[i - 1];
      for (let j = 1; j <= m; j++) {
        const sub = D[(i - 1) * W + j - 1] + (ai === b[j - 1] ? 0 : 1), del = D[(i - 1) * W + j] + 1, ins = D[i * W + j - 1] + 1;
        D[i * W + j] = sub < del ? (sub < ins ? sub : ins) : (del < ins ? del : ins);
      }
    }
    // نفس استرجاع rapidfuzz (فروق رأسية بين صفوف المصفوفة)
    const Dv = (i, j) => D[i * W + j];
    const ops = []; let i = n, j = m;
    while (i && j) {
      if (Dv(i, j) - Dv(i - 1, j) === 1) { ops.push(['delete', i - 1, j]); i--; }
      else {
        j--;
        if (j && Dv(i, j) - Dv(i - 1, j) === -1) ops.push(['insert', i, j]);
        else { i--; if (a[i] !== b[j]) ops.push(['replace', i, j]); }
      }
    }
    while (i) { ops.push(['delete', i - 1, 0]); i--; }
    while (j) { ops.push(['insert', 0, j - 1]); j--; }
    ops.reverse();
    // تجميع العمليات المتتالية وإضافة المقاطع المتطابقة بينها
    const out = []; let ai = 0, bj = 0;
    const push = (t, i1, i2, j1, j2) => { const l = out[out.length - 1]; if (l && l[0] === t && l[2] === i1 && l[4] === j1) { l[2] = i2; l[4] = j2; } else out.push([t, i1, i2, j1, j2]); };
    for (const [t, x, y] of ops) {
      const X = x + pre, Y = y + pre;
      if (X > ai || Y > bj) { push('equal', ai, X, bj, Y); }
      if (t === 'insert') { push('insert', X, X, Y, Y + 1); ai = X; bj = Y + 1; }
      else if (t === 'delete') { push('delete', X, X + 1, Y, Y); ai = X + 1; bj = Y; }
      else { push('replace', X, X + 1, Y, Y + 1); ai = X + 1; bj = Y + 1; }
    }
    if (ai < A.length || bj < B.length) push('equal', ai, A.length, bj, B.length);
    return out;
  }
  function boundaries(ref, heard, ops) {
    const b = new Array(ref.length + 1).fill(0);
    for (const [tag, i1, i2, j1, j2] of ops) for (let k = i1; k <= i2; k++) b[k] = j1 + (i2 > i1 ? Math.round(((k - i1) * (j2 - j1)) / (i2 - i1)) : 0);
    b[ref.length] = heard.length;
    return b;
  }
  function run(h, a, b, c) {
    let k = -1; for (let x = a; x < b; x++) if (h[x] === c) { k = x; break; }
    if (k < 0) return [0, a, a];
    let s = k, e = k; while (s > 0 && h[s - 1] === c) s--; while (e < h.length && h[e] === c) e++;
    return [e - s, s, e];
  }
  function dur(h, times, s, e) { const a = s && HARAKAT.has(h[s - 1]) ? times[s - 1] : times[s]; return Math.max(0, times[Math.min(e, times.length - 1)] - a); }
  function stripLen(s) { let o = ''; for (const c of s) { if (o && o[o.length - 1] === c) continue; o += c; } return [...o].filter((c) => !LONG.has(c) && !'ںڇ۾'.includes(c)).join(''); }

  /* ---------------- المرجع لمجموعة آيات ---------------- */
  const MERGE = { '15:7': 0, '27:20': 3, '36:22': 0 }; // كلمتان عند المحلّل = كلمة واحدة في مصحفنا
  function buildRef(ayat) {
    let ph = '', spans = [], units = [], ends = [], wmap = [];
    for (const { s, a } of ayat) {
      const r = REFS.ayat[s - 1][a - 1], o = ph.length, w0 = spans.length;
      ph += r.p;
      const mi = MERGE[s + ':' + a];
      r.w.forEach(([x, y], i) => { spans.push([x + o, y + o]); wmap.push({ s, a, i: mi != null && i > mi ? i - 1 : i }); });
      r.u.forEach((u) => units.push({ s: u[0] + o, e: u[1] + o, kind: REFS.kinds[u[2]], word: u[3] + w0, golden: u[4], allowed: u[5], rule: u[6] >= 0 ? REFS.rules[u[6]] : '', char: u[7] }));
      ends.push(spans.length - 1);
    }
    units.sort((x, y) => x.s - y.s);
    return { phonemes: ph, spans, units, ends, wmap };
  }

  function tempoOf(ref, h, b, times) {
    if (!times || times.length !== h.length + 1) return null;
    const ends = new Set(ref.ends), nat = [];
    for (const u of ref.units) if (u.kind === 'madd' && u.rule === 'NormalMaddRule' && !ends.has(u.word)) {
      const [n, s, e] = run(h, Math.max(0, b[u.s] - 1), Math.min(h.length, b[u.e] + 1), u.char);
      if (n >= 1 && n <= 3) { const d = dur(h, times, s, e); if (d > 0.08 && d < 2) nat.push(d); }
    }
    if (nat.length < 2) return null;
    nat.sort((x, y) => x - y);
    return nat[nat.length >> 1] / 2;
  }

  /* ---------------- القواعد (منقولة من imam.listen) ---------------- */
  function listen(ref, h, probs, times, opt) {
    opt = Object.assign({ minProb: 0.3, minProbJali: 0.7 }, opt || {});
    const R = ref.phonemes, ops = opcodes(R, h), b = boundaries(R, h, ops);
    const notes = ref.spans.map(() => []);
    const covered = new Uint8Array(R.length);
    let span = [0, 0];
    const unsure = (hs, he, thr) => { if (!probs || !probs.length) return false; const seg = probs.slice(Math.max(0, hs - 1), Math.min(probs.length, he + 1)); return seg.length > 0 && Math.min(...seg) < (thr != null ? thr : opt.minProb); };
    const add = (w, rule, sev, msg) => { if (unsure(span[0], span[1])) return; notes[w].push({ rule, sev, msg }); };
    const moreNun = (u, hs, he) => (h.slice(Math.max(0, hs - 2), he).split('ن').length - 1) > (R.slice(Math.max(0, u.s - 2), u.e).split('ن').length - 1);
    const seen = {};
    const unit = tempoOf(ref, h, b, times);
    for (const u of ref.units) {
      for (let x = u.s; x < u.e; x++) covered[x] = 1;
      const hs = b[u.s], he = b[u.e]; span = [hs, he];
      if (u.kind === 'madd') {
        let [n, rs, re] = run(h, Math.max(0, hs - 1), Math.min(h.length, he + 1), u.char);
        if (u.rule.startsWith('Leen') && n > 0) n += 1;
        const sym = n; const allowed = u.allowed;
        if (unit && (n === 4 || n === 5) && times) { const tc = dur(h, times, rs, re) / unit; n = tc >= TIME_SIX ? 6 : tc >= TIME_FIVE ? 5 : 4; }
        const near = allowed.reduce((p, a) => (Math.abs(a - n) < Math.abs(p - n) ? a : p), allowed[0]);
        (seen[u.rule] = seen[u.rule] || []).push([u.word, sym]);
        const name = MADD_AR[u.rule] || 'المد';
        if (n === 0 && !u.rule.startsWith('Leen')) add(u.word, u.rule, 'jali', name + ': المد محذوف');
        else if (Math.abs(n - near) > 1 && !unsure(hs, he)) {
          const want = allowed.includes(u.golden) ? u.golden : near;
          notes[u.word].push({ rule: u.rule, sev: 'khafi', msg: name + ': ' + counts(n) + ' بدل ' + counts(want) });
        }
      } else if (u.kind === 'qalqalah') {
        if (!h.slice(Math.max(0, hs - 1), he + 1).includes('ڇ')) add(u.word, 'qalqalah', 'khafi', 'القلقلة غير ظاهرة على ' + (u.s ? R[u.s - 1] : ''));
      } else if (u.kind === 'ikhfa') {
        const [n] = run(h, hs, Math.max(he, hs + 1), 'ں');
        if (n === 0 && h.slice(hs, he + 1).includes('ن')) add(u.word, 'ikhfa', 'khafi', 'إخفاء: أظهرتَ النون، والصواب إخفاؤها مع الغنة');
        else if (n && n < u.golden - 1) add(u.word, 'ikhfa', 'khafi', 'إخفاء: الغنة قصيرة');
      } else if (u.kind === 'iqlab') {
        if (!h.slice(Math.max(0, hs - 1), he + 1).includes('۾')) add(u.word, 'iqlab', 'khafi', 'إقلاب: تُقلب النون ميمًا مخفاة مع الغنة');
      } else if (u.kind === 'ghunnah' || u.kind === 'idgham_ghunnah') {
        const [n] = run(h, Math.max(0, hs - 1), Math.min(h.length, he + 1), u.char);
        if (u.kind === 'idgham_ghunnah' && u.char !== 'ن' && moreNun(u, hs, he)) add(u.word, 'idgham', 'khafi', 'إدغام: أظهرتَ النون، والصواب إدغامها في ' + u.char);
        else if (n < u.golden) add(u.word, u.kind, 'khafi', u.kind === 'ghunnah' ? 'الغنة ناقصة: أطِل الغنة حركتين' : 'إدغام بغنة: الغنة ناقصة');
      } else if (u.kind === 'shadda' || u.kind === 'idgham') {
        const [n] = run(h, Math.max(0, hs - 1), Math.min(h.length, he + 1), u.char);
        if (u.kind === 'idgham' && moreNun(u, hs, he)) add(u.word, 'idgham', 'khafi', 'إدغام: أظهرتَ النون، والصواب إدغامها في ' + u.char);
        else if (n === 1) add(u.word, 'shadda', 'jali', 'الشدة على ' + u.char + ' غير ظاهرة');
      }
    }
    const wordOf = (i) => { for (let k = 0; k < ref.spans.length; k++) if (ref.spans[k][0] <= i && i < ref.spans[k][1]) return k; return ref.spans.length - 1; };
    for (const [tag, i1, i2, j1, j2] of ops) {
      if (tag === 'equal') continue;
      const exp = R.slice(i1, i2), got = h.slice(j1, j2);
      if (i2 > i1) { let all = true; for (let x = i1; x < i2; x++) if (!covered[x]) { all = false; break; } if (all) { const ok = new Set([...exp, ...LONG, 'ڇ', 'ں', '۾', 'ن', 'م']); if (!got || [...got].every((c) => ok.has(c))) continue; } }
      if (tag === 'insert' && ref.units.some((u) => u.kind === 'madd' && u.s <= i1 && i1 <= u.e && [...got].every((c) => c === u.char))) continue;
      const w = wordOf(i1); span = [j1, j2];
      if (i1 < ONSET) continue;
      const ec = stripLen(exp), gc = stripLen(got);
      if (ec === gc) continue;
      if (unsure(j1, j2, opt.minProbJali)) continue;
      if (tag === 'replace' && ec.length === 1 && gc.length === 1 && HARAKAT.has(ec) && HARAKAT.has(gc)) notes[w].push({ rule: 'vowel', sev: 'jali', msg: 'الحركة: ' + VOWEL[gc] + ' بدل ' + VOWEL[ec] });
      else if (tag === 'replace' && ec.length === 1 && gc.length === 1 && ITBAQ[ec] && ITBAQ[ec].includes(gc)) add(w, 'itbaq', 'khafi', 'الإطباق والتفخيم: نطقتَ «' + gc + '» مرققة بدل «' + ec + '»');
      else if (tag === 'replace') add(w, 'letter', 'jali', 'نطقتَ «' + got + '» بدل «' + exp + '»');
      else if (tag === 'delete') { if (exp.length === 1 && (LONG.has(exp) || HARAKAT.has(exp))) continue; add(w, 'dropped', 'jali', 'سقط صوت: «' + exp + '»'); }
      else if (tag === 'insert') {
        if (i1 === 0 || i1 === R.length) continue;
        if ([...got].every((c) => LONG.has(c))) { if (got.length >= 2) add(w, 'madd_added', 'khafi', 'مد زائد في غير موضعه'); continue; }
        if (got.length === 1 && HARAKAT.has(got)) continue;
        add(w, 'added', 'jali', 'زيادة صوت: «' + got + '»');
      }
    }
    ref.spans.forEach(([a, z], k) => { if (z > a && b[z] - b[a] <= Math.max(0, Math.floor((z - a) / 4))) notes[k] = [{ rule: 'word', sev: 'jali', msg: 'لم تُقرأ هذه الكلمة' }]; });
    for (const rule of ['MonfaselMaddRule', 'MottaselMaddRule', 'AaredMaddRule', 'BadalMadd']) {
      const s = seen[rule]; if (!s || s.length < 2) continue;
      const lens = s.map((x) => x[1]).filter(Boolean); if (!lens.length || Math.max(...lens) - Math.min(...lens) < 2) continue;
      const avg = Math.round(lens.reduce((p, c) => p + c, 0) / lens.length);
      const w = s.reduce((p, c) => (Math.abs(c[1] - avg) > Math.abs(p[1] - avg) ? c : p))[0];
      notes[w].push({ rule: rule + ':uneven', sev: 'khafi', msg: (MADD_AR[rule] || 'المد') + ': سوِّ بين المدود (' + lens.join(' / ') + ')' });
    }
    return notes;
  }

  // يحلل تسجيل صفحة (عينات ١٦ كيلوهرتز): يُرجع الملاحظات لكل كلمة {s,a,i}
  async function analyze(x, ayat) {
    const heard = await hear(x);
    const ref = buildRef(ayat);
    const notes = listen(ref, heard.s, heard.probs, heard.times);
    // لا نحكم على أطراف المقاطع (السكتات) ولا على آخر كلمة في كل آية (الوقف والوصل كلاهما جائز)
    const b = boundaries(ref.phonemes, heard.s, opcodes(ref.phonemes, heard.s));
    const near = new Set(ref.ends);
    for (const br of heard.breaks) { let k = 0; while (k < ref.phonemes.length && b[k] < br) k++; for (let w = 0; w < ref.spans.length; w++) if (ref.spans[w][0] <= k && k <= ref.spans[w][1] + 1) { near.add(w); near.add(w + 1); } }
    const out = [];
    notes.forEach((ns, w) => ns.forEach((n) => {
      if (SKIP.has(n.rule)) return;
      if (near.has(w) && (n.rule === 'dropped' || n.rule === 'added' || n.rule === 'vowel' || n.rule === 'letter' || n.rule === 'madd_added')) return;
      out.push(Object.assign({ s: ref.wmap[w].s, a: ref.wmap[w].a, i: ref.wmap[w].i, soft: SOFT.has(n.rule) }, n));
    }));
    const sim = 1 - opcodes(ref.phonemes, heard.s).filter((o) => o[0] !== 'equal').reduce((p, o) => p + Math.max(o[2] - o[1], o[4] - o[3]), 0) / Math.max(1, ref.phonemes.length);
    return { notes: out, heard: heard.s, sim, secs: x.length / SR };
  }

  const api = { init, analyze, hear, listen, buildRef, opcodes, logMel, decode, segments, get ready() { return !!session; } };
  root.Tajweed = api;
})(typeof self !== 'undefined' ? self : this);

// محرك التسميع v2: مطابقة صارمة كلمة بكلمة مع الرسم الإملائي، ومحاذاة كاملة لكل جملة يقولها القارئ
(function (root) {
  'use strict';

  const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ]/g;

  // تطبيع خفيف: يوحّد أشكال الهمزة والتاء المربوطة والألف المقصورة فقط، ولا يحذف حروفًا
  function norm(w) {
    return String(w)
      .replace(MARKS, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ء/g, '')
      .replace(/[^ء-ي]/g, '');
  }
  // مفتاح تقريبي (للحروف المقطعة وللبحث عن التكرار فقط)
  const loose = (w) => norm(w).replace(/ا/g, '');

  function tokenize(text) {
    const parts = String(text).split(/\s+/).map((w) => ({ raw: w, plain: w.replace(MARKS, ''), k: norm(w) })).filter((p) => p.k);
    // «و الله» ← «والله»
    const out = [];
    for (let i = 0; i < parts.length; i++) {
      // حرف النداء «يا» مكتوب متصلًا في المصحف دائمًا («يا أيها» ← «ياأيها»)
      if ((/^[وفبلك]$/.test(parts[i].plain) || parts[i].k === 'يا') && i + 1 < parts.length) { out.push({ raw: parts[i].raw + parts[i + 1].raw, k: parts[i].k + parts[i + 1].k }); i++; }
      else out.push({ raw: parts[i].raw, k: parts[i].k });
    }
    return out;
  }

  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = new Array(n + 1), cur = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      [prev, cur] = [cur, prev];
    }
    return prev[n];
  }

  const LETTER_NAMES = new Set(['الف', 'لام', 'ميم', 'صاد', 'را', 'راء', 'كاف', 'ها', 'هاء', 'يا', 'ياء', 'عين', 'طا', 'طاء', 'سين', 'حا', 'حاء', 'قاف', 'نون'].map(norm));
  const MUQ = new Set(['الٓمٓ', 'الٓمٓصٓ', 'الٓر', 'الٓمٓر', 'كٓهيعٓصٓ', 'طه', 'طسٓمٓ', 'طسٓ', 'يسٓ', 'صٓ', 'حمٓ', 'عٓسٓقٓ', 'قٓ', 'نٓ', 'طٰهٰ'].map(loose));

  // الحالات: 0 لم تُقرأ، 1 صحيحة، 2 تلميح، 3 متروكة، 4 تعثّر ثم صحّح، 5 يدوي، 6 خطأ حدده ولي الأمر، 7 قرأها خطأ
  const S = { HIDDEN: 0, OK: 1, HINT: 2, SKIP: 3, DOUBT: 4, MANUAL: 5, PARENT: 6, WRONG: 7 };

  const BACK = 60;   // كم كلمة للخلف نبحث فيها عن إعادة القارئ
  // تهجئة تختلف كتابةً لا نطقًا («بنوا/بنو»)
  const spell = (k) => k.replace(/وا$/, 'و');
  // كلمة قريبة جدًا: غالبًا خطأ في التعرف لا في القراءة ← «غير متأكد» لا «خطأ»
  function near(a, b) {
    const L = Math.max(a.length, b.length);
    if (L < 4) return false;
    const d = lev(a, b);
    return d <= 1 || (L >= 8 && d <= 2);
  }

  class Matcher {
    // words: الكلمات بالرسم العثماني للعرض؛ keys: نفس الكلمات بالرسم الإملائي للمقارنة
    constructor(words, keys, opts) {
      this.words = words.map((w, i) => {
        const k = norm(keys && keys[i] ? keys[i] : w);
        return { text: w, key: k, sk: spell(k), muq: MUQ.has(loose(w)) };
      });
      this.state = new Array(words.length).fill(S.HIDDEN);
      this.heard = {};   // ما قيل مكان الكلمة (للخطأ والتعثّر)
      this.extra = {};   // كلمات زائدة قيلت قبل الكلمة
      this.pos = 0;      // الكلمة المنتظرة الآن
      this.hi = 0;       // أبعد ما وصل إليه القارئ
      this.seg = {};     // لكل نتيجة: {start, hi0, base, used}
      this.carry = {};
      this.onChange = (opts && opts.onChange) || (() => {});
      this.onDone = (opts && opts.onDone) || (() => {});
      this.onJump = (opts && opts.onJump) || (() => {});
      this.free = !!(opts && opts.free);   // تسميع حر: ما لم يقرأه لا يُحسب عليه
    }
    get done() { return this.hi >= this.words.length && this.pos >= this.words.length; }
    get consumed() { const c = {}; for (const k in this.seg) c[k] = this.seg[k].base + this.seg[k].used; return c; }
    set consumed(map) { this.carry = Object.assign({}, map); }

    set(i, st) { if (this.state[i] !== st) { this.state[i] = st; this.onChange(i, st); } }
    adv(p) { this.pos = p; if (p > this.hi) this.hi = p; }
    finishIfDone() { if (this.done && !this._doneFired) { this._doneFired = true; this.onDone(); } }

    hint() { if (this.pos >= this.words.length) return; if (this.pos >= this.hi || this.state[this.pos] !== S.OK) this.set(this.pos, S.HINT); this.adv(this.pos + 1); this.finishIfDone(); }
    manual(n) { for (let k = 0; k < (n || 1) && this.pos < this.words.length; k++) { if (this.pos >= this.hi) this.set(this.pos, S.MANUAL); this.adv(this.pos + 1); } this.finishIfDone(); }
    manualAyah(ends) { let e = this.pos; while (e < this.words.length && !ends[e]) e++; this.manual(e - this.pos + 1); }
    // يبدأ القارئ من كلمة يختارها (للأمام: ما قبلها لا يُحسب عليه؛ للخلف: إعادة)
    jump(w) {
      w = Math.max(0, Math.min(w, this.words.length - 1));
      for (const k in this.seg) this.seg[k].dead = true;
      this.pos = w; if (w > this.hi) this.hi = w;
      this.onJump(w);
    }

    eq(tokK, j) { const W = this.words[j], k = W.key; return tokK === k || spell(tokK) === W.sk || (k.length > 2 && k === 'يا' + tokK && k.startsWith('يا')); }

    feed(key, text, isFinal) {
      if (this._doneFired) return;
      const all = tokenize(text);
      let sg = this.seg[key];
      if (!sg || sg.dead) sg = this.seg[key] = { start: this.pos, hi0: this.hi, base: sg && sg.dead ? (sg.base + sg.used) : (this.carry[key] || 0), used: 0, iused: 0 };
      const toks = all.slice(sg.base);
      if (isFinal) this.align(sg, toks);
      else this.interim(sg, toks);
      this.finishIfDone();
    }

    // هل يعيد القارئ من موضع سابق؟ (كلمتان متتاليتان تطابقان ما قُرئ قبل)
    backAt(toks, i) {
      if (i + 1 >= toks.length) return -1;
      const W = this.words;
      for (let j = this.pos - 1; j >= Math.max(0, this.pos - BACK); j--) {
        if (j + 1 < W.length && this.eq(toks[i].k, j) && this.eq(toks[i + 1].k, j + 1)) return j;
      }
      return -1;
    }

    // أثناء الكلام: نكشف الكلمات المطابقة تمامًا فور نطقها، ونلحق القارئ إن رجع لموضع سابق
    interim(sg, toks) {
      let i = sg.iused;
      const W = this.words;
      while (i < toks.length && this.pos < W.length) {
        const t = toks[i], last = i === toks.length - 1;
        if (W[this.pos].muq && LETTER_NAMES.has(t.k)) { if (this.pos >= this.hi) this.set(this.pos, S.OK); this.adv(this.pos + 1); i++; while (i < toks.length && LETTER_NAMES.has(toks[i].k)) i++; continue; }
        let hit = -1, two = false;
        for (let k = 0; k <= (last ? 0 : 1) && this.pos + k < W.length; k++) {
          if (this.eq(t.k, this.pos + k)) { hit = this.pos + k; break; }
          if (i + 1 < toks.length - 1 && t.k + toks[i + 1].k === W[this.pos + k].key) { hit = this.pos + k; two = true; break; }
        }
        if (hit < 0) {
          const b = last ? -1 : this.backAt(toks, i);
          if (b >= 0) { this.pos = b; this.onJump(b); continue; }
          if (!last && this.isRepeat(t.k, this.pos)) { i++; continue; }
          break;
        }
        for (let j = this.pos; j < hit; j++) if (j >= this.hi) this.set(j, S.SKIP);
        if (hit >= this.hi) this.set(hit, S.OK);
        else if (this.state[hit] === S.WRONG || this.state[hit] === S.SKIP || this.state[hit] === S.HIDDEN) { this.set(hit, S.DOUBT); this.heard[hit] = this.heard[hit] || 'أعاد'; }
        this.adv(hit + 1); i += two ? 2 : 1;
      }
      sg.iused = i;
      sg.used = i;
    }

    isRepeat(k, upto) {
      for (let j = Math.max(0, upto - BACK); j < upto; j++) if (this.words[j].key === k) return true;
      return false;
    }

    // نهاية الجملة: محاذاة كاملة. قد تبدأ من موضع سابق (إعادة) أو من الموضع المنتظر
    align(sg, toks) {
      const W = this.words, n = toks.length;
      const old = sg.hi0;                                  // ما قبل هذا الحد قُرئ قبل هذه الجملة
      const a = Math.max(0, Math.min(sg.start, this.pos) - BACK);
      const m = Math.min(W.length - a, Math.max(sg.start, this.hi) - a + n + 8);
      if (m <= 0 || !n) { sg.used = n; sg.iused = n; return; }
      const INF = 1e9, s0 = sg.start;
      const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(INF));
      const B = Array.from({ length: n + 1 }, () => new Int8Array(m + 1));
      const fixedWord = (j) => { const st = this.state[a + j]; return st === S.HINT || st === S.MANUAL; };
      const rep = toks.map((t, i) => t.k === 'يا' || this.isRepeat(t.k, Math.min(s0, old)) || toks.slice(0, i).some((u) => u.k === t.k));
      // البداية: من الموضع المنتظر مجانًا، أو من موضع سابق بتكلفة صغيرة (إعادة)
      for (let j = 0; j <= m; j++) { const w = a + j; if (w < s0) D[0][j] = 0.9 + 0.005 * (s0 - w); }
      D[0][s0 - a] = 0;
      for (let i = 0; i <= n; i++) {
        for (let j = 0; j <= m; j++) {
          const d = D[i][j];
          if (d >= INF) continue;
          const w = a + j, isOld = w < old;
          if (i < n && j < m) {
            const ex = this.eq(toks[i].k, w), nr = !ex && !isOld && near(toks[i].k, W[w].key);
            const c = fixedWord(j) ? 1 : ex ? 0 : nr ? 0.45 : 1;
            if (d + c < D[i + 1][j + 1]) { D[i + 1][j + 1] = d + c; B[i + 1][j + 1] = 1; }
          }
          if (j < m) {
            const c = fixedWord(j) || isOld ? 0.35 : 1;
            if (d + c < D[i][j + 1]) { D[i][j + 1] = d + c; B[i][j + 1] = 2; }
          }
          if (i < n) {
            const c = rep[i] ? 0.15 : 1.2;
            if (d + c < D[i + 1][j]) { D[i + 1][j] = d + c; B[i + 1][j] = 3; }
          }
          if (i + 1 < n && j < m && toks[i].k + toks[i + 1].k === W[w].key && d < D[i + 2][j + 1]) { D[i + 2][j + 1] = d; B[i + 2][j + 1] = 4; }
          if (i < n && j + 1 < m && toks[i].k === W[w].key + W[w + 1].key && d < D[i + 1][j + 2]) { D[i + 1][j + 2] = d; B[i + 1][j + 2] = 5; }
          if (j < m && W[w].muq && i < n && LETTER_NAMES.has(toks[i].k)) {
            let e = i; while (e < n && LETTER_NAMES.has(toks[e].k)) e++;
            if (d < D[e][j + 1]) { D[e][j + 1] = d; B[e][j + 1] = 6; this._muqLen = this._muqLen || {}; this._muqLen[e + ':' + (j + 1)] = e - i; }
          }
        }
      }
      let bj = 0, best = INF;
      for (let j = 0; j <= m; j++) { const v = D[n][j] + 0.001 * (m - j); if (v < best) { best = v; bj = j; } }
      const ops = [];
      let i = n, j = bj;
      while (i > 0 || j > 0) {
        const b = B[i][j];
        if (b === 1) { ops.push({ t: 'm', i: i - 1, j: j - 1 }); i--; j--; }
        else if (b === 2) { ops.push({ t: 'd', j: j - 1 }); j--; }
        else if (b === 3) { ops.push({ t: 'i', i: i - 1 }); i--; }
        else if (b === 4) { ops.push({ t: 'm2', i: i - 2, j: j - 1 }); i -= 2; j--; }
        else if (b === 5) { ops.push({ t: 'mm', i: i - 1, j: j - 2 }); i--; j -= 2; }
        else if (b === 6) { const L = this._muqLen[i + ':' + j]; ops.push({ t: 'muq', i: i - L, j: j - 1 }); i -= L; j--; }
        else break;      // بداية المسار (قد تكون قبل الموضع المنتظر)
      }
      ops.reverse();
      let pendingExtra = [], lastTok = -1, lastWord = -1;
      const res = new Map();
      for (const op of ops) {
        if (op.t === 'i') { if (!rep[op.i]) pendingExtra.push(toks[op.i].raw); continue; }
        if (op.t === 'd') { const w = a + op.j; if (!fixedWord(op.j) && w >= old) res.set(w, { st: S.SKIP }); lastWord = w; continue; }
        const span = op.t === 'mm' ? [op.j, op.j + 1] : [op.j];
        const tok = op.t === 'm2' ? toks[op.i].raw + ' ' + toks[op.i + 1].raw : toks[op.i].raw;
        for (const jj of span) {
          const w = a + jj;
          if (fixedWord(jj)) { lastWord = w; continue; }
          const ex = op.t !== 'm' || this.eq(toks[op.i].k, w), nr = !ex && w >= old && near(toks[op.i].k, W[w].key);
          if (w < old) {
            // إعادة لما قُرئ: تصحّح الخطأ السابق ولا تُفسد الصحيح
            if (ex || nr) { const st = this.state[w]; if (st === S.WRONG || st === S.SKIP) res.set(w, { st: S.DOUBT, heard: this.heard[w] || 'أعاد' }); else if (st === S.HIDDEN) res.set(w, { st: S.OK }); }
            else if (this.state[w] === S.HIDDEN) res.set(w, { st: S.WRONG, heard: tok });
          } else if (ex) res.set(w, pendingExtra.length ? { st: S.DOUBT, heard: pendingExtra.join(' ') } : { st: S.OK });
          else if (nr) res.set(w, { st: S.DOUBT, heard: tok });
          else res.set(w, { st: S.WRONG, heard: tok });
          pendingExtra = []; lastWord = w;
        }
        lastTok = op.t === 'm2' ? op.i + 1 : op.i;
      }
      if (pendingExtra.length && lastWord >= old) this.extra[lastWord + 1] = (this.extra[lastWord + 1] || []).concat(pendingExtra);
      const end = lastWord >= 0 ? lastWord + 1 : sg.start;
      // ما كشفته النتائج المؤقتة بعد نهاية الجملة يعود مخفيًا
      for (let w = Math.max(old, end); w < this.hi; w++) if (this.state[w] !== S.HINT && this.state[w] !== S.MANUAL) this.set(w, S.HIDDEN);
      if (this.hi > Math.max(old, end)) this.hi = Math.max(old, end);
      res.forEach((r, w) => { if (r.heard) this.heard[w] = r.heard; else delete this.heard[w]; this.set(w, r.st); });
      if (end < this.pos && end < sg.start) this.onJump(end);
      this.pos = end; if (end > this.hi) this.hi = end;
      sg.used = this.done && lastTok >= 0 ? lastTok + 1 : n;
      sg.iused = sg.used;
    }

    summary() {
      const c = { total: this.words.length, ok: 0, hint: 0, skip: 0, doubt: 0, manual: 0, wrong: 0, extra: 0 };
      for (const s of this.state) {
        if (s === S.OK) c.ok++; else if (s === S.HINT) c.hint++; else if (s === S.SKIP) c.skip++;
        else if (s === S.DOUBT) c.doubt++; else if (s === S.MANUAL) c.manual++; else if (s === S.WRONG) c.wrong++;
      }
      for (const k in this.extra) c.extra += this.extra[k].length;
      c.unread = this.state.filter((s) => s === S.HIDDEN).length;
      if (this.free) { c.total -= c.unread; c.unread = 0; }
      c.score = scoreOf(c);
      return c;
    }
  }
  function scoreOf(c) {
    if (!c.total) return 0;
    const good = c.ok + c.manual + c.doubt * 0.5;
    return Math.max(0, Math.round(((good - (c.extra || 0) * 0.5) / c.total) * 100));
  }

  const keyOf = loose; // للتوافق: يُستخدم في البحث وتصفية الكلمات
  const api = { norm, keyOf, tokenize, lev, Matcher, S, scoreOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TasmeeEngine = api;
})(typeof self !== 'undefined' ? self : this);

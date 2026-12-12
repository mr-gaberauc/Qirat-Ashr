// محرك مطابقة التسميع: يقارن ما يسمعه التعرف على الصوت بكلمات الصفحة المتوقعة كلمة بكلمة
(function (root) {
  'use strict';

  const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿـ]/g;

  // مفتاح المقارنة: بدون تشكيل ولا ألفات ولا همزات، لتقريب الرسم العثماني من الإملائي
  function keyOf(word) {
    return String(word)
      .replace(MARKS, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[ءا]/g, '')
      .replace(/[^ء-ي]/g, '');
  }

  function tokenize(text) {
    const parts = String(text).split(/\s+/).map((w) => ({ plain: w.replace(MARKS, ''), key: keyOf(w) })).filter((p) => p.key);
    // دمج حروف العطف والجر المنفصلة: «و الله» ← «والله»
    const out = [];
    for (let i = 0; i < parts.length; i++) {
      if (/^[وفبلك]$/.test(parts[i].plain) && i + 1 < parts.length) { out.push(parts[i].key + parts[i + 1].key); i++; }
      else out.push(parts[i].key);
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
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      [prev, cur] = [cur, prev];
    }
    return prev[n];
  }

  function similar(heard, expected) {
    if (!heard || !expected) return false;
    if (heard === expected) return true;
    const L = Math.max(heard.length, expected.length);
    const d = lev(heard, expected);
    if (L <= 2) return false;
    if (L === 3) return d <= 1 && heard[0] === expected[0];
    return 1 - d / L >= 0.67;
  }

  // أسماء الحروف المقطعة كما ينطقها القارئ
  const LETTER_NAMES = new Set(['الف', 'لام', 'ميم', 'صاد', 'را', 'راء', 'كاف', 'ها', 'هاء', 'يا', 'ياء', 'عين', 'طا', 'طاء', 'سين', 'حا', 'حاء', 'قاف', 'نون'].map(keyOf));
  const MUQATTAAT = new Set(['الٓمٓ', 'الٓمٓصٓ', 'الٓر', 'الٓمٓر', 'كٓهيعٓصٓ', 'طه', 'طسٓمٓ', 'طسٓ', 'يسٓ', 'صٓ', 'حمٓ', 'عٓسٓقٓ', 'قٓ', 'نٓ', 'طٰهٰ'].map(keyOf));

  // الحالات: 0 لم تُقرأ، 1 صحيحة، 2 بتلميح، 3 متروكة، 4 تعثّر (لم تُطابق بعد عدة محاولات)، 5 يدوي
  const S = { HIDDEN: 0, OK: 1, HINT: 2, SKIP: 3, DOUBT: 4, MANUAL: 5 };

  class Matcher {
    constructor(words, opts) {
      this.words = words.map((w) => ({ text: w, key: keyOf(w), muq: MUQATTAAT.has(keyOf(w)) }));
      this.state = new Array(words.length).fill(S.HIDDEN);
      this.doubted = new Array(words.length).fill(false);
      this.pos = 0;
      this.misses = 0;
      this.consumed = {};
      this.onChange = (opts && opts.onChange) || (() => {});
      this.onDone = (opts && opts.onDone) || (() => {});
    }
    get done() { return this.pos >= this.words.length; }

    set(i, st) { this.state[i] = st; this.onChange(i, st); }

    accept(idx, extra) {
      for (let j = this.pos; j < idx; j++) this.set(j, S.SKIP);
      const last = idx + (extra || 0);
      for (let j = idx; j <= last; j++) this.set(j, this.doubted[j] ? S.DOUBT : S.OK);
      this.pos = last + 1;
      this.misses = 0;
      if (this.done) this.onDone();
    }

    hint() {
      if (this.done) return;
      this.set(this.pos, S.HINT);
      this.pos++; this.misses = 0;
      if (this.done) this.onDone();
    }
    manual(n) {
      for (let k = 0; k < (n || 1) && !this.done; k++) { this.set(this.pos, S.MANUAL); this.pos++; }
      if (this.done) this.onDone();
    }
    // يكشف حتى نهاية الآية الحالية (للوضع اليدوي)
    manualAyah(ayahEnds) {
      let end = this.pos;
      while (end < this.words.length && !ayahEnds[end]) end++;
      this.manual(end - this.pos + 1);
    }

    // feed: نص من التعرف على الصوت. key يميّز كل نتيجة، isFinal نهائية أم مؤقتة
    feed(key, text, isFinal) {
      const toks = tokenize(text);
      let i = this.consumed[key] || 0;
      while (i < toks.length && !this.done) {
        const used = this.step(toks, i, isFinal);
        if (!used) break;
        i += used;
      }
      this.consumed[key] = i;
    }

    step(toks, i, isFinal) {
      const t = toks[i];
      const t2 = i + 1 < toks.length ? t + toks[i + 1] : null;
      const W = this.words;

      // الحروف المقطعة: ينطقها القارئ بأسماء الحروف
      if (W[this.pos] && W[this.pos].muq && LETTER_NAMES.has(t)) { this.accept(this.pos); this.absorb = true; return 1; }
      if (this.absorb && LETTER_NAMES.has(t)) return 1;
      this.absorb = false;

      // في النتائج المؤقتة: آخر كلمة قد تكون ناقصة فلا نقفز بها، وما قبلها يُسمح بتخطي كلمتين
      const last = i === toks.length - 1;
      const look = isFinal ? 3 : last ? 0 : 2;
      for (let k = 0; k <= look; k++) {
        const idx = this.pos + k;
        if (idx >= W.length) break;
        if (similar(t, W[idx].key)) { this.accept(idx); return 1; }
        if (t2 && (isFinal || i + 1 < toks.length - 1) && similar(t2, W[idx].key)) { this.accept(idx); return 2; }
        if (idx + 1 < W.length && similar(t, W[idx].key + W[idx + 1].key)) { this.accept(idx, 1); return 1; }
      }
      if (!isFinal) return 0;

      // تكرار لكلمات سابقة (القارئ يعيد بداية الآية): لا يُحسب خطأ
      for (let j = Math.max(0, this.pos - 8); j < this.pos; j++) if (similar(t, W[j].key)) return 1;

      this.misses++;
      if (this.misses >= 3 && !this.doubted[this.pos]) {
        this.doubted[this.pos] = true;
        this.onChange(this.pos, 'doubt-pending');
      }
      return 1;
    }

    summary() {
      const c = { total: this.words.length, ok: 0, hint: 0, skip: 0, doubt: 0, manual: 0 };
      for (const s of this.state) {
        if (s === S.OK) c.ok++; else if (s === S.HINT) c.hint++; else if (s === S.SKIP) c.skip++;
        else if (s === S.DOUBT) c.doubt++; else if (s === S.MANUAL) c.manual++;
      }
      const read = c.total - this.state.filter((s) => s === S.HIDDEN).length;
      c.unread = c.total - read;
      c.score = c.total ? Math.round(((c.ok + c.manual + c.doubt * 0.5) / c.total) * 100) : 0;
      return c;
    }
  }

  const api = { keyOf, tokenize, similar, lev, Matcher, S };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TasmeeEngine = api;
})(typeof self !== 'undefined' ? self : this);

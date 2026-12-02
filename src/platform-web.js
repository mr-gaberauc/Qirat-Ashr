/* طبقة الويب والموبايل: تُستخدم عندما لا يكون التطبيق داخل نسخة الكمبيوتر (Electron) */
(() => {
  if (window.api) return; // نسخة الكمبيوتر توفّر الواجهة بنفسها

  const API = 'https://api.quranpedia.net/v1';
  const memo = {};
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem('qa.cache.' + k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem('qa.cache.' + k, JSON.stringify(v)); } catch {} },
  };

  async function getJSON(url, timeoutMs = 30000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  // فحص وجود ملف صوتي عن طريق عنصر الصوت نفسه (لا يحتاج صلاحيات CORS)
  function probeAudio(url) {
    return new Promise((res) => {
      const a = new Audio();
      let done = false;
      const fin = (v) => { if (!done) { done = true; a.removeAttribute('src'); try { a.load(); } catch {} res(v); } };
      a.preload = 'metadata';
      a.onloadedmetadata = () => fin(true);
      a.onerror = () => fin(false);
      setTimeout(() => fin(false), 12000);
      a.src = url;
    });
  }

  window.api = {
    async text(key) {
      if (!memo[key]) memo[key] = getJSON('data/' + key + '.json', 120000);
      return memo[key];
    },
    async reciters(force) {
      const c = ls.get('reciters');
      if (!force && c && Date.now() - c.t < 3 * 24 * 3600 * 1000) return c.d;
      try {
        const d = await getJSON(API + '/reciters');
        ls.set('reciters', { t: Date.now(), d });
        return d;
      } catch (e) {
        if (c) return c.d;
        try { return await getJSON('data/reciters.json'); } catch {}
        throw e;
      }
    },
    probe: probeAudio,
    async timing(id, url) {
      const r = await fetch(url);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const files = window.fflate.unzipSync(new Uint8Array(await r.arrayBuffer()));
      const out = {};
      for (const [name, data] of Object.entries(files)) if (/\.(json|txt|csv)$/i.test(name)) out[name] = window.fflate.strFromU8(data);
      return out;
    },
    async qiraatDump() { return null; },
    async ayahQiraat() { return []; },
    async openExternal(url) { window.open(url, '_blank'); },
    // في المتصفح: يختار المستخدم مجلد الآيات في كل جلسة
    jamPick() {
      return new Promise((res) => {
        const inp = document.createElement('input');
        inp.type = 'file'; inp.webkitdirectory = true; inp.multiple = true;
        inp.onchange = () => {
          const map = {};
          for (const f of inp.files) { const m = /^S(\d{3})A(\d{3})\.mp3$/i.exec(f.name); if (m) map[Number(m[1]) + ':' + Number(m[2])] = f; }
          if (!Object.keys(map).length) return res({ ok: false, error: 'notfound' });
          jamFiles = map;
          res({ ok: true, base: Object.keys(map).length + ' ملف' });
        };
        inp.click();
      });
    },
    async jamBase() { return jamFiles ? 'مختار' : ''; },
    async jamUrl(s, a) {
      const f = jamFiles && jamFiles[s + ':' + a];
      if (f) return URL.createObjectURL(f);
      const p = (n) => String(n).padStart(3, '0');
      return 'https://sound.quraat.info/Taha/S' + p(s) + '/S' + p(s) + 'A' + p(a) + '.mp3';
    },
  };

  let jamFiles = null;
  // تثبيت التطبيق للعمل من غير إنترنت (للنص) عند فتحه من رابط
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.Capacitor) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();

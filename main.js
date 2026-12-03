// القراءات العشر — العملية الرئيسية
const { app, BrowserWindow, ipcMain, net, shell, Menu, dialog } = require('electron');
const { pathToFileURL } = require('url');
const path = require('path');
const fs = require('fs');
// إبقاء بيانات المستخدم (الإعدادات والرسم) في مجلدها القديم رغم تغيير اسم التطبيق
app.setPath('userData', path.join(app.getPath('appData'), 'القراءات العشر'));
const { unzipSync, strFromU8 } = require('fflate');

const API = 'https://api.quranpedia.net/v1';
let win;

function cacheDir() {
  const d = path.join(app.getPath('userData'), 'cache');
  fs.mkdirSync(d, { recursive: true });
  return d;
}

async function fetchBuf(url, timeoutMs = 30000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await net.fetch(url, { signal: ctrl.signal, headers: { 'User-Agent': 'QiraatAshr-Desktop/1.0' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return Buffer.from(await r.arrayBuffer());
  } finally { clearTimeout(t); }
}

// قراءة بيانات من الإنترنت مع حفظ نسخة محلية تُستخدم عند انقطاع الاتصال
async function cachedJSON(key, url, maxAgeMs) {
  const f = path.join(cacheDir(), key + '.json');
  let stat = null;
  try { stat = fs.statSync(f); } catch {}
  if (stat && Date.now() - stat.mtimeMs < maxAgeMs) {
    try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
  }
  try {
    const buf = await fetchBuf(url);
    const data = JSON.parse(buf.toString('utf8'));
    fs.writeFileSync(f, buf);
    return data;
  } catch (e) {
    if (stat) return JSON.parse(fs.readFileSync(f, 'utf8'));
    throw e;
  }
}

ipcMain.handle('reciters', async (_e, force) => {
  return cachedJSON('reciters', API + '/reciters', force ? 0 : 3 * 24 * 3600 * 1000);
});

ipcMain.handle('text', async (_e, key) => {
  const f = path.join(__dirname, 'src', 'data', key + '.json');
  return JSON.parse(fs.readFileSync(f, 'utf8'));
});

/* ---------- خلافات القراءات لكل آية (موسوعة القرآن بيديا) ---------- */
const zlib = require('zlib');

// تحويل سجل كلمة إلى صيغة مختصرة: { w, rs: [{ t, rw: [{ id, n, q, au }] }] }
function normWord(x) {
  if (!x || typeof x !== 'object' || !Array.isArray(x.qiraat)) return null;
  return {
    w: x.ayah_word || x.word || '',
    rs: x.qiraat.map((q) => ({
      t: q.qiraa_text || q.text || '',
      rw: (q.rewayat || q.rewayaat || []).map((r) => {
        const rw = r.rawi || r;
        const qa = rw.qiraa || {};
        return { id: Number(rw.id), n: rw.name || rw.full_name || '', q: qa.short_name || qa.name || qa.full_name || '', au: r.audio || null };
      }),
    })),
  };
}
const isWord = (x) => x && typeof x === 'object' && Array.isArray(x.qiraat) &&
  ('ayah_word' in x || x.qiraat.some((q) => q && typeof q === 'object' && ('qiraa_text' in q || 'rewayat' in q)));
const isWordList = (v) => Array.isArray(v) && v.length > 0 && v.every(isWord);

// يمشي على ملف التصدير أيًّا كان شكله ويجمع: "سورة:آية" -> كلمات
function normalizeDump(root, surahLens) {
  const out = {};
  const cum = [0];
  surahLens.forEach((n, i) => cum.push(cum[i] + n));
  const fromGlobal = (g) => { for (let i = 0; i < 114; i++) if (g <= cum[i + 1]) return [i + 1, g - cum[i]]; return null; };
  const num = (v) => (v === undefined || v === null || v === '' ? NaN : Number(v));
  const put = (s, a, list) => {
    if (!(s >= 1 && s <= 114 && a >= 1)) return;
    const words = list.map(normWord).filter(Boolean);
    if (words.length) out[s + ':' + a] = (out[s + ':' + a] || []).concat(words);
  };
  const sa = (o) => {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    let s = num(o.surah ?? o.surah_id ?? o.sura ?? o.sura_id ?? o.chapter ?? (o.surah && o.surah.id));
    let a = num(o.ayah ?? o.ayah_number ?? o.aya ?? o.number_in_surah ?? o.verse ?? o.ayah_id ?? o.number);
    if (typeof o.surah === 'object' && o.surah) s = num(o.surah.id ?? o.surah.number);
    if (typeof o.ayah === 'object' && o.ayah) { const r = sa(o.ayah); if (r) return r; }
    const key = o.key || o.verse_key || o.ayah_key;
    if (typeof key === 'string' && /^\d+:\d+$/.test(key)) return key.split(':').map(Number);
    if (Number.isFinite(s) && Number.isFinite(a)) return [s, a];
    return null;
  };
  const walk = (v, ctx, keys) => {
    if (isWordList(v)) {
      let p = ctx;
      if (!p) {
        const k = keys.filter((x) => /^\d+(:\d+)?$/.test(x));
        const last = k[k.length - 1];
        if (last && last.includes(':')) p = last.split(':').map(Number);
        else if (k.length >= 2) p = [Number(k[k.length - 2]), Number(k[k.length - 1])];
        else if (k.length === 1) p = fromGlobal(Number(k[0]));
      }
      if (p) put(p[0], p[1], v);
      return;
    }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, sa(x) || ctx, keys)); return; }
    if (v && typeof v === 'object') {
      const here = sa(v) || ctx;
      for (const [k, x] of Object.entries(v)) {
        if (k === 'license') continue;
        if (x && typeof x === 'object') walk(x, here && k.match(/^\d/) ? null : here, keys.concat(k));
      }
    }
  };
  walk(root, null, []);
  return out;
}

// بعض المصادر ترقّم الآيات بعدٍّ مختلف عن حفص؛ نطابق كل مدخل مع الآية التي تحتوي كلماته فعلًا
const plain = (t) => String(t || '')
  .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
  .replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/[^\u0621-\u064A]/g, '');
let hafsPlain = null;
function hafsAyahPlain(s, a) {
  if (!hafsPlain) {
    const h = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'data', 'hafs.json'), 'utf8'));
    hafsPlain = h.map((ay) => ay.map((x) => plain(x[1].replace(/[\u0660-\u0669]+\s*$/, ''))));
  }
  const su = hafsPlain[s - 1];
  return su && su[a - 1] !== undefined ? su[a - 1] : null;
}
function realignByText(map) {
  const out = {};
  let moved = 0;
  for (const [k, words] of Object.entries(map)) {
    const [s, a] = k.split(':').map(Number);
    let best = a, bestScore = -1;
    for (const d of [0, 1, -1, 2, -2]) {
      const t = hafsAyahPlain(s, a + d);
      if (t === null) continue;
      let sc = 0;
      for (const w of words) { const p = plain(w.w); if (p && t.includes(p)) sc++; }
      if (sc > bestScore || (sc === bestScore && d === 0)) { bestScore = sc; best = a + d; }
    }
    if (best !== a) moved++;
    const nk = s + ':' + best;
    out[nk] = (out[nk] || []).concat(words);
  }
  console.log('qiraat realigned entries:', moved);
  return out;
}

ipcMain.handle('qiraat-dump', async (_e, surahLens) => {
  const f = path.join(cacheDir(), 'qiraat-norm-v2.json');
  try {
    const st = fs.statSync(f);
    if (Date.now() - st.mtimeMs < 30 * 24 * 3600 * 1000) return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch {}
  try {
    const gz = await fetchBuf('https://quranpedia.net/dumps/qiraat.json.gz', 180000);
    let txt;
    try { txt = zlib.gunzipSync(gz).toString('utf8'); } catch { txt = gz.toString('utf8'); }
    const norm = realignByText(normalizeDump(JSON.parse(txt), surahLens));
    if (Object.keys(norm).length > 100) fs.writeFileSync(f, JSON.stringify(norm));
    return norm;
  } catch (e) {
    try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
    return null;
  }
});

const ayahCache = {};
ipcMain.handle('ayah-qiraat', async (_e, s, a) => {
  const k = s + ':' + a;
  if (ayahCache[k]) return ayahCache[k];
  const d = await cachedJSON('q-' + s + '-' + a, API + '/ayah/' + s + '/' + a + '/qiraat', 60 * 24 * 3600 * 1000);
  const list = Array.isArray(d) ? d : (d && (d.data || d.words)) || [];
  return (ayahCache[k] = list.map(normWord).filter(Boolean));
});

// المصاحف المصوّرة (PDF) وفهرس مواضع الآيات فيها
ipcMain.handle('mushaf', async (_e, name) => {
  const dir = path.join(__dirname, 'src', 'mushafs');
  return {
    pdf: new Uint8Array(fs.readFileSync(path.join(dir, name + '.pdf'))),
    index: JSON.parse(fs.readFileSync(path.join(dir, name + '.json'), 'utf8')),
  };
});

// هل الملف الصوتي موجود؟
ipcMain.handle('probe', async (_e, url) => {
  for (const method of ['HEAD', 'GET']) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 12000);
      const r = await net.fetch(url, { method, signal: ctrl.signal, headers: method === 'GET' ? { Range: 'bytes=0-1' } : {} });
      clearTimeout(t);
      const ct = (r.headers.get('content-type') || '').toLowerCase();
      if (method === 'GET') { try { r.body && r.body.cancel(); } catch {} }
      if (r.ok || r.status === 206) {
        if (ct.includes('text/html')) return false;
        return true;
      }
      if (r.status === 404) return false;
    } catch {}
  }
  return false;
});

// تحميل ملف التوقيتات (zip) وفك ضغطه وإرجاع محتواه النصي
ipcMain.handle('timing', async (_e, id, url) => {
  const f = path.join(cacheDir(), 'timing-' + id + '.zip');
  let buf;
  if (fs.existsSync(f)) buf = fs.readFileSync(f);
  else { buf = await fetchBuf(url, 120000); fs.writeFileSync(f, buf); }
  const files = unzipSync(new Uint8Array(buf));
  const out = {};
  for (const [name, data] of Object.entries(files)) {
    if (/\.(json|txt|csv)$/i.test(name)) out[name] = strFromU8(data);
  }
  return out;
});

ipcMain.handle('open-external', (_e, url) => shell.openExternal(url));

/* ---- جمع القراءات العشر مقسمًا على الآيات (ملفات محلية: S001/S001A001.mp3) ---- */
const p3 = (n) => String(n).padStart(3, '0');
const jamCfg = () => path.join(app.getPath('userData'), 'jam.json');
let jamBase = null;
function readJam() {
  if (jamBase !== null) return jamBase;
  try { jamBase = JSON.parse(fs.readFileSync(jamCfg(), 'utf8')).base || ''; } catch { jamBase = ''; }
  return jamBase;
}
// يبحث داخل المجلد المختار (حتى ٥ مستويات) عن مكان ملفات الآيات
function findJamBase(dir, depth = 0) {
  try {
    if (fs.existsSync(path.join(dir, 'S001', 'S001A001.mp3')) || fs.existsSync(path.join(dir, 'S002', 'S002A001.mp3'))) return { base: dir, nested: true };
    if (fs.existsSync(path.join(dir, 'S001A001.mp3')) || fs.existsSync(path.join(dir, 'S002A001.mp3'))) return { base: dir, nested: false };
    if (depth >= 5) return null;
    const subs = fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory());
    subs.sort((a, b) => (/taha|طه/i.test(b.name) ? 1 : 0) - (/taha|طه/i.test(a.name) ? 1 : 0));
    for (const d of subs) { const r = findJamBase(path.join(dir, d.name), depth + 1); if (r) return r; }
  } catch {}
  return null;
}
ipcMain.handle('jam-pick', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'اختر مجلد آيات الختمة الزاهرة (طه الفهد)', properties: ['openDirectory'] });
  if (r.canceled || !r.filePaths[0]) return { ok: false, canceled: true };
  const f = findJamBase(r.filePaths[0]);
  if (!f) return { ok: false, error: 'notfound' };
  jamBase = f.base;
  fs.writeFileSync(jamCfg(), JSON.stringify({ base: f.base }));
  return { ok: true, base: f.base };
});
ipcMain.handle('jam-base', () => readJam());
ipcMain.handle('jam-url', (_e, s, a) => {
  const online = 'https://sound.quraat.info/Taha/S' + p3(s) + '/S' + p3(s) + 'A' + p3(a) + '.mp3';
  const b = readJam();
  if (!b) return online;
  for (const f of [path.join(b, 'S' + p3(s), 'S' + p3(s) + 'A' + p3(a) + '.mp3'), path.join(b, 'S' + p3(s) + 'A' + p3(a) + '.mp3')]) {
    if (fs.existsSync(f)) return pathToFileURL(f).href;
  }
  return online;
});

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 850, minWidth: 900, minHeight: 600,
    title: 'مصحف الجابر للقراءات العشر الميسر',
    backgroundColor: '#f7f3ea',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.webContents.on('before-input-event', (_e, input) => {
    if (input.type === 'keyDown' && input.key === 'F12') win.webContents.toggleDevTools();
  });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

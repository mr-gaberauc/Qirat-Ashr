// يشغّل تحليل التجويد بعيدًا عن الشاشة حتى لا تتجمد
importScripts('ort/ort.wasm.min.js', 'tajweed.js');
self.onmessage = async (e) => {
  const { id, x, ayat } = e.data;
  try {
    await self.Tajweed.init('');
    const r = await self.Tajweed.analyze(x, ayat);
    self.postMessage({ id, ok: true, r });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};

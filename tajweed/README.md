# تصحيح التجويد

- `imam.py` و`config.json`: محرك قواعد التجويد ورموز الأصوات من HisnLabs/tajweed (رخصة Apache-2.0، انظر LICENSE).
- `android/.../WhisperMel.java` و`assets/mel80.bin`: حساب طيف الصوت (log-mel) الذي يحتاجه النموذج، مطابق لـ faster_whisper.
- `www/models/tajweed-int8.onnx`: النموذج مضغوطًا من نسخة fp32 (MatMul فقط، لأن ONNX Runtime Web لا يدعم ConvInteger).
- `www/tajweed.js`: نقل imam.listen إلى JavaScript، مطابق للأصل في ٩٩٪ من ملاحظات الكلمات، والمحاذاة مطابقة لـ rapidfuzz.
- `www/data/tajweed_refs.json`: النطق الصحيح وأحكام كل آية (مولّد بـ imam.expected).

القياس على qdat_bench (١٥٩ قارئًا): كشف ٦٥٪ من الأخطاء، إنذار كاذب ٦٫٥٪؛ الأطفال: كشف ٧٦٪، إنذار كاذب ١٥٪.

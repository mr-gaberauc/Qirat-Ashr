# تصحيح التجويد (قيد الإعداد)

- `imam.py` و`config.json`: محرك قواعد التجويد ورموز الأصوات من HisnLabs/tajweed (رخصة Apache-2.0، انظر LICENSE).
- `android/.../WhisperMel.java` و`assets/mel80.bin`: حساب طيف الصوت (log-mel) الذي يحتاجه النموذج، مطابق لـ faster_whisper.
- الناقص: ملف النموذج `onnx/model-int8.onnx` (٢٣ ميجا) من huggingface.co/HisnLabs/tajweed-v2.

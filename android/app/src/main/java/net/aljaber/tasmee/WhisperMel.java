package net.aljaber.tasmee;

/** Whisper log-mel (80 bins, n_fft 400, hop 160) مطابق لـ faster_whisper.FeatureExtractor(padding=0) */
public final class WhisperMel {
    public static final int N_FFT = 400, HOP = 160, BINS = 201, MELS = 80;
    private static float[] COS, SIN, WIN;

    private static synchronized void init() {
        if (COS != null) return;
        COS = new float[N_FFT * BINS]; SIN = new float[N_FFT * BINS]; WIN = new float[N_FFT];
        for (int n = 0; n < N_FFT; n++) WIN[n] = (float) (0.5 - 0.5 * Math.cos(2 * Math.PI * n / N_FFT));
        for (int k = 0; k < BINS; k++) for (int n = 0; n < N_FFT; n++) {
            double a = 2 * Math.PI * k * n / N_FFT;
            COS[k * N_FFT + n] = (float) Math.cos(a); SIN[k * N_FFT + n] = (float) Math.sin(a);
        }
    }

    /** filters: [80][201] مسطّحة؛ النتيجة [80][frames] مسطّحة صفًا صفًا، frames = len/160 */
    public static float[] compute(float[] x, float[] filters, int[] framesOut) {
        init();
        int len = x.length, pad = N_FFT / 2;
        float[] p = new float[len + 2 * pad];
        for (int i = 0; i < len; i++) p[i + pad] = x[i];
        for (int i = 0; i < pad; i++) { p[pad - 1 - i] = x[Math.min(len - 1, i + 1)]; p[pad + len + i] = x[Math.max(0, len - 2 - i)]; }
        int frames = 1 + (p.length - N_FFT) / HOP - 1; // آخر إطار يُحذف كما في Whisper
        framesOut[0] = frames;
        float[] mel = new float[MELS * frames];
        float[] fr = new float[N_FFT], mag = new float[BINS];
        float max = -1e30f;
        for (int t = 0; t < frames; t++) {
            int o = t * HOP;
            for (int n = 0; n < N_FFT; n++) fr[n] = p[o + n] * WIN[n];
            for (int k = 0; k < BINS; k++) {
                double re = 0, im = 0; int b = k * N_FFT;
                for (int n = 0; n < N_FFT; n++) { re += fr[n] * COS[b + n]; im -= fr[n] * SIN[b + n]; }
                mag[k] = (float) (re * re + im * im);
            }
            for (int m = 0; m < MELS; m++) {
                double s = 0; int b = m * BINS;
                for (int k = 0; k < BINS; k++) s += filters[b + k] * mag[k];
                float v = (float) Math.log10(Math.max(s, 1e-10));
                mel[m * frames + t] = v;
                if (v > max) max = v;
            }
        }
        float floor = max - 8f;
        for (int i = 0; i < mel.length; i++) mel[i] = (Math.max(mel[i], floor) + 4f) / 4f;
        return mel;
    }
}

package net.aljaber.tasmee;

import android.Manifest;
import android.content.Intent;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.app.Activity;
import android.media.MediaRecorder;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.File;
import java.io.FileInputStream;
import java.nio.ByteBuffer;
import java.io.IOException;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.ArrayList;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;

/**
 * ميكروفون واحد للتطبيق كله:
 * يسجّل صوت الطفل في ملف WAV لكل صفحة، ويمرّر نفس الصوت في اللحظة نفسها للتعرف على الكلام.
 * على أندرويد 13 فأحدث يُمرَّر الصوت للتعرف عبر EXTRA_AUDIO_SOURCE (جلسة متصلة بلا انقطاع)،
 * وعلى الأقدم يفتح التعرف الميكروفون بنفسه ويُعاد تشغيله تلقائيًا.
 */
@CapacitorPlugin(name = "Tasmee", permissions = { @Permission(strings = { Manifest.permission.RECORD_AUDIO }, alias = "mic") })
public class TasmeePlugin extends Plugin {

    private static final int RATE = 16000;
    private static final int CHUNK = RATE / 10; // 100ms

    private final Handler main = new Handler(Looper.getMainLooper());
    private final Object clipLock = new Object();

    private AudioRecord audio;
    private Thread audioThread, pipeThread;
    private volatile boolean audioOn;

    private RandomAccessFile clip;
    private File clipFile;
    private long clipStart;

    private SpeechRecognizer recognizer;
    private volatile boolean listening;
    private volatile boolean inject = Build.VERSION.SDK_INT >= 33;
    private volatile OutputStream pipeOut;
    private ParcelFileDescriptor pipeRead;
    private final ArrayBlockingQueue<byte[]> queue = new ArrayBlockingQueue<>(100);
    private String lang = "ar-SA";
    private long sessionStartedAt;
    private int quickFails;
    private float peak;
    private long peakSince;
    private boolean silentReported;

    // ---------------------------------------------------------------- API

    @PluginMethod
    public void start(PluginCall call) {
        if (getPermissionState("mic") != PermissionState.GRANTED) {
            requestPermissionForAlias("mic", call, "micGranted");
            return;
        }
        doStart(call);
    }

    @PermissionCallback
    private void micGranted(PluginCall call) {
        if (getPermissionState("mic") == PermissionState.GRANTED) doStart(call);
        else call.reject("not-allowed");
    }

    private void doStart(PluginCall call) {
        lang = call.getString("lang", "ar-SA");
        String clipId = call.getString("clip");
        boolean recognize = Boolean.TRUE.equals(call.getBoolean("recognize", true));
        try {
            if (clipId != null) openClip(clipId);
            startAudio();
            listening = recognize;
            if (recognize) main.post(this::startRecognizer);
            JSObject r = new JSObject();
            r.put("inject", inject);
            r.put("sdk", Build.VERSION.SDK_INT);
            r.put("available", SpeechRecognizer.isRecognitionAvailable(getContext()));
            call.resolve(r);
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    /** إيقاف مؤقت: يُغلق الميكروفون ويحفظ ملف الصفحة الحالي (ويُكمَل عليه عند الاستئناف). */
    @PluginMethod
    public void stop(PluginCall call) {
        listening = false;
        main.post(this::destroyRecognizer);
        stopAudio();
        call.resolve(clipInfo(false));
    }

    /** ينهي ملف الصفحة الحالية ويبدأ ملف الصفحة التالية دون إيقاف الميكروفون. */
    @PluginMethod
    public void rotateClip(PluginCall call) {
        JSObject done = clipInfo(true);
        String next = call.getString("clip");
        try {
            if (next != null) openClip(next);
        } catch (IOException e) {
            done.put("error", e.getMessage());
        }
        call.resolve(done);
    }

    @PluginMethod
    public void closeClip(PluginCall call) {
        call.resolve(clipInfo(true));
    }

    @PluginMethod
    public void deleteClip(PluginCall call) {
        String path = call.getString("path");
        boolean ok = false;
        if (path != null) {
            File f = new File(path);
            File dir = clipsDir();
            if (f.getParentFile() != null && f.getParentFile().equals(dir)) ok = f.delete();
        }
        JSObject r = new JSObject();
        r.put("deleted", ok);
        call.resolve(r);
    }

    // ---------------------------------------------------------------- المشاركة والربط عبر واتساب

    @Override
    public void load() {
        Intent i = getActivity().getIntent();
        if (i != null) readIncoming(i);
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        readIncoming(intent);
    }

    private static final String[] WA = { "com.whatsapp", "com.whatsapp.w4b" };

    private void launchShare(Intent send, boolean preferWhatsApp) {
        Activity a = getActivity();
        if (preferWhatsApp) {
            for (String pkg : WA) {
                try {
                    a.getPackageManager().getPackageInfo(pkg, 0);
                    Intent w = new Intent(send); w.setPackage(pkg);
                    w.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    a.startActivity(w);
                    return;
                } catch (Exception ignored) {}
            }
        }
        Intent c = Intent.createChooser(send, "مشاركة");
        c.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        a.startActivity(c);
    }

    private File shareDir() {
        File d = new File(getContext().getCacheDir(), "share");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private android.net.Uri uriOf(File f) {
        return androidx.core.content.FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
    }

    @PluginMethod
    public void shareText(PluginCall call) {
        Intent s = new Intent(Intent.ACTION_SEND);
        s.setType("text/plain");
        s.putExtra(Intent.EXTRA_TEXT, call.getString("text", ""));
        getActivity().runOnUiThread(() -> {
            try { launchShare(s, true); call.resolve(); } catch (Exception e) { call.reject(e.getMessage()); }
        });
    }

    /** صورة (الشهادة) للمشاركة أو الحفظ */
    @PluginMethod
    public void shareFile(PluginCall call) {
        try {
            byte[] data = android.util.Base64.decode(call.getString("b64", ""), android.util.Base64.DEFAULT);
            File f = new File(shareDir(), call.getString("name", "file.png").replaceAll("[/\\\\]", "_"));
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write(data); }
            Intent s = new Intent(Intent.ACTION_SEND);
            s.setType(call.getString("mime", "image/png"));
            s.putExtra(Intent.EXTRA_STREAM, uriOf(f));
            String t = call.getString("text", "");
            if (!t.isEmpty()) s.putExtra(Intent.EXTRA_TEXT, t);
            s.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().runOnUiThread(() -> {
                try { launchShare(s, false); call.resolve(); } catch (Exception e) { call.reject(e.getMessage()); }
            });
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    /** ملف الربط: بيانات + التسجيلات في zip واحد يُرسل على واتساب */
    @PluginMethod
    public void sharePack(PluginCall call) {
        new Thread(() -> {
            try {
                String name = call.getString("name", "tasmee.zip").replaceAll("[/\\\\]", "_");
                File f = new File(shareDir(), name);
                long bytes;
                try (java.util.zip.ZipOutputStream z = new java.util.zip.ZipOutputStream(new java.io.FileOutputStream(f))) {
                    z.putNextEntry(new java.util.zip.ZipEntry("tasmee.json"));
                    z.write(call.getString("json", "{}").getBytes("UTF-8"));
                    z.closeEntry();
                    com.getcapacitor.JSArray clips = call.getArray("clips");
                    File dir = clipsDir();
                    byte[] buf = new byte[65536];
                    if (clips != null) for (int k = 0; k < clips.length(); k++) {
                        File c = new File(clips.getString(k));
                        if (!c.exists() || c.getParentFile() == null || !c.getParentFile().equals(dir)) continue;
                        z.putNextEntry(new java.util.zip.ZipEntry("clips/" + c.getName()));
                        try (FileInputStream in = new FileInputStream(c)) { int n; while ((n = in.read(buf)) > 0) z.write(buf, 0, n); }
                        z.closeEntry();
                    }
                }
                bytes = f.length();
                Intent s = new Intent(Intent.ACTION_SEND);
                s.setType("application/zip");
                s.putExtra(Intent.EXTRA_STREAM, uriOf(f));
                String t = call.getString("text", "");
                if (!t.isEmpty()) s.putExtra(Intent.EXTRA_TEXT, t);
                s.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().runOnUiThread(() -> {
                    try { launchShare(s, true); JSObject r = new JSObject(); r.put("bytes", bytes); call.resolve(r); } catch (Exception e) { call.reject(e.getMessage()); }
                });
            } catch (Exception e) { call.reject(e.getMessage()); }
        }).start();
    }

    /** فُتح ملف ربط من واتساب: نفكّه وننقل التسجيلات ونرسل البيانات للواجهة */
    private void readIncoming(Intent intent) {
        String act = intent.getAction();
        android.net.Uri uri = null;
        if (Intent.ACTION_VIEW.equals(act)) uri = intent.getData();
        else if (Intent.ACTION_SEND.equals(act)) uri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
        if (uri == null) return;
        final android.net.Uri src = uri;
        intent.setAction(Intent.ACTION_MAIN);
        intent.setData(null);
        intent.removeExtra(Intent.EXTRA_STREAM);
        new Thread(() -> {
            JSObject r = new JSObject();
            try (java.util.zip.ZipInputStream z = new java.util.zip.ZipInputStream(getContext().getContentResolver().openInputStream(src))) {
                java.util.zip.ZipEntry e;
                String json = null;
                int clips = 0;
                byte[] buf = new byte[65536];
                File dir = clipsDir();
                while ((e = z.getNextEntry()) != null) {
                    String n = e.getName();
                    if (n.equals("tasmee.json")) {
                        java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
                        int k; while ((k = z.read(buf)) > 0) b.write(buf, 0, k);
                        json = b.toString("UTF-8");
                    } else if (n.startsWith("clips/") && !n.contains("..")) {
                        String fn = n.substring(6).replaceAll("[^A-Za-z0-9_.\\-]", "_");
                        if (fn.isEmpty()) continue;
                        File out = new File(dir, fn);
                        if (!out.exists()) {
                            try (java.io.FileOutputStream o = new java.io.FileOutputStream(out)) { int k; while ((k = z.read(buf)) > 0) o.write(buf, 0, k); }
                            clips++;
                        }
                    }
                }
                if (json == null) r.put("error", "not-tasmee");
                else { r.put("json", json); r.put("dir", dir.getAbsolutePath()); r.put("clips", clips); }
            } catch (Exception ex) {
                r.put("error", String.valueOf(ex.getMessage()));
            }
            notifyListeners("pack", r, true);
        }).start();
    }

    /** حجم التسجيلات المحفوظة */
    @PluginMethod
    public void storage(PluginCall call) {
        long total = 0;
        int count = 0;
        File[] fs = clipsDir().listFiles();
        if (fs != null) for (File f : fs) { total += f.length(); count++; }
        JSObject r = new JSObject();
        r.put("bytes", total);
        r.put("count", count);
        call.resolve(r);
    }

    /** تثبيت الشاشة أثناء التسميع (لا يخرج الطفل لتطبيق آخر) */
    @PluginMethod
    public void pin(PluginCall call) {
        Activity a = getActivity();
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", true));
        a.runOnUiThread(() -> {
            try { if (on) a.startLockTask(); else a.stopLockTask(); } catch (Exception ignored) {}
            call.resolve();
        });
    }

    /** خرج الطفل من التطبيق: نوقف الميكروفون فورًا ونُبلغ الواجهة */
    @Override
    protected void handleOnPause() {
        if (!audioOn && !listening) return;
        listening = false;
        main.post(this::destroyRecognizer);
        stopAudio();
        clipInfo(false);
        state("left-app", null);
    }

    @Override
    protected void handleOnDestroy() {
        listening = false;
        destroyRecognizer();
        stopAudio();
        clipInfo(true);
    }

    // ---------------------------------------------------------------- التسجيل

    private File clipsDir() {
        File d = new File(getContext().getFilesDir(), "clips");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private void openClip(String id) throws IOException {
        synchronized (clipLock) {
            String safe = id.replaceAll("[^A-Za-z0-9_\\-]", "_");
            File f = new File(clipsDir(), safe + ".wav");
            if (clip != null && f.equals(clipFile)) return; // نفس الصفحة: نُكمل عليها
            finishClipLocked();
            clipFile = f;
            clip = new RandomAccessFile(f, "rw");
            if (clip.length() >= 44) clip.seek(clip.length());
            else {
                clip.setLength(0);
                clip.write(new byte[44]);
            }
            clipStart = SystemClock.elapsedRealtime();
        }
    }

    /** close=true يُنهي الملف ويضغطه إلى m4a (حجم أصغر ٨ مرات)؛ false يحدّث رأسه فقط ويبقيه مفتوحًا للاستئناف */
    private JSObject clipInfo(boolean close) {
        JSObject r = new JSObject();
        File wav;
        long bytes;
        synchronized (clipLock) {
            if (clipFile == null) return r;
            try {
                if (clip != null) writeHeader(clip);
            } catch (IOException ignored) {}
            wav = clipFile;
            bytes = Math.max(0, clipFile.length() - 44);
            r.put("path", clipFile.getAbsolutePath());
            r.put("ms", bytes * 1000 / (RATE * 2));
            r.put("bytes", bytes);
            if (close) finishClipLocked();
        }
        if (close && bytes > 3200) {
            File m4a = new File(wav.getParentFile(), wav.getName().replace(".wav", ".m4a"));
            if (encodeAac(wav, m4a)) {
                wav.delete();
                r.put("path", m4a.getAbsolutePath());
                r.put("size", m4a.length());
            }
        }
        return r;
    }

    /** ضغط WAV إلى AAC داخل m4a */
    private static boolean encodeAac(File wav, File out) {
        MediaCodec codec = null;
        MediaMuxer mux = null;
        try (FileInputStream in = new FileInputStream(wav)) {
            in.skip(44);
            MediaFormat fmt = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, RATE, 1);
            fmt.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
            fmt.setInteger(MediaFormat.KEY_BIT_RATE, 32000);
            fmt.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
            codec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC);
            codec.configure(fmt, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            codec.start();
            mux = new MediaMuxer(out.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
            int track = -1;
            boolean inDone = false, outDone = false;
            long samples = 0;
            byte[] buf = new byte[8192];
            MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
            while (!outDone) {
                if (!inDone) {
                    int ii = codec.dequeueInputBuffer(10000);
                    if (ii >= 0) {
                        ByteBuffer ib = codec.getInputBuffer(ii);
                        ib.clear();
                        int n = in.read(buf, 0, Math.min(buf.length, ib.remaining()));
                        long pts = samples * 1000000L / RATE;
                        if (n <= 0) { codec.queueInputBuffer(ii, 0, 0, pts, MediaCodec.BUFFER_FLAG_END_OF_STREAM); inDone = true; }
                        else { ib.put(buf, 0, n); codec.queueInputBuffer(ii, 0, n, pts, 0); samples += n / 2; }
                    }
                }
                int oi = codec.dequeueOutputBuffer(info, 10000);
                if (oi == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { track = mux.addTrack(codec.getOutputFormat()); mux.start(); }
                else if (oi >= 0) {
                    ByteBuffer ob = codec.getOutputBuffer(oi);
                    if ((info.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) info.size = 0;
                    if (info.size > 0 && track >= 0) { ob.position(info.offset); ob.limit(info.offset + info.size); mux.writeSampleData(track, ob, info); }
                    codec.releaseOutputBuffer(oi, false);
                    if ((info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) outDone = true;
                }
            }
            return track >= 0;
        } catch (Exception e) {
            out.delete();
            return false;
        } finally {
            try { if (codec != null) { codec.stop(); codec.release(); } } catch (Exception ignored) {}
            try { if (mux != null) { mux.stop(); mux.release(); } } catch (Exception ignored) {}
        }
    }

    private void finishClipLocked() {
        if (clip == null) return;
        try {
            writeHeader(clip);
            clip.close();
        } catch (IOException ignored) {}
        clip = null;
        clipFile = null;
    }

    private static void writeHeader(RandomAccessFile f) throws IOException {
        long pos = f.getFilePointer();
        long dataLen = f.length() - 44;
        f.seek(0);
        f.writeBytes("RIFF");
        writeIntLE(f, (int) (36 + dataLen));
        f.writeBytes("WAVE");
        f.writeBytes("fmt ");
        writeIntLE(f, 16);
        writeShortLE(f, 1);
        writeShortLE(f, 1);
        writeIntLE(f, RATE);
        writeIntLE(f, RATE * 2);
        writeShortLE(f, 2);
        writeShortLE(f, 16);
        f.writeBytes("data");
        writeIntLE(f, (int) dataLen);
        f.seek(Math.max(pos, 44));
    }

    private static void writeIntLE(RandomAccessFile f, int v) throws IOException {
        f.write(v & 0xff); f.write((v >> 8) & 0xff); f.write((v >> 16) & 0xff); f.write((v >> 24) & 0xff);
    }

    private static void writeShortLE(RandomAccessFile f, int v) throws IOException {
        f.write(v & 0xff); f.write((v >> 8) & 0xff);
    }

    // ---------------------------------------------------------------- الميكروفون

    @SuppressWarnings("MissingPermission")
    private void startAudio() {
        if (audioOn) return;
        int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
        audio = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT, Math.max(min, CHUNK * 2 * 4));
        if (audio.getState() != AudioRecord.STATE_INITIALIZED) {
            audio.release();
            audio = null;
            throw new IllegalStateException("mic-unavailable");
        }
        audioOn = true;
        peak = 0;
        peakSince = SystemClock.elapsedRealtime();
        silentReported = false;
        audio.startRecording();
        audioThread = new Thread(this::audioLoop, "tasmee-audio");
        audioThread.start();
        pipeThread = new Thread(this::pipeLoop, "tasmee-pipe");
        pipeThread.start();
    }

    private void stopAudio() {
        audioOn = false;
        try { if (audioThread != null) audioThread.join(400); } catch (InterruptedException ignored) {}
        try { if (pipeThread != null) pipeThread.join(400); } catch (InterruptedException ignored) {}
        audioThread = null;
        pipeThread = null;
        if (audio != null) {
            try { audio.stop(); } catch (Exception ignored) {}
            audio.release();
            audio = null;
        }
        queue.clear();
    }

    private void audioLoop() {
        byte[] buf = new byte[CHUNK * 2];
        long lastLevel = 0;
        while (audioOn && audio != null) {
            int n = audio.read(buf, 0, buf.length);
            if (n <= 0) continue;
            // مستوى الصوت لعرضه في الواجهة
            long sum = 0;
            int max = 0;
            for (int i = 0; i + 1 < n; i += 2) {
                int s = (short) ((buf[i] & 0xff) | (buf[i + 1] << 8));
                sum += (long) s * s;
                int a = Math.abs(s);
                if (a > max) max = a;
            }
            double rms = Math.sqrt(sum / (double) Math.max(1, n / 2));
            float level = (float) Math.min(1.0, rms / 6000.0);
            peak = Math.max(peak, max);
            long now = SystemClock.elapsedRealtime();
            if (now - lastLevel > 90) {
                lastLevel = now;
                JSObject l = new JSObject();
                l.put("v", level);
                notifyListeners("level", l);
            }
            // لو الميكروفون يصل صامتًا تمامًا (جهاز يمنع الاستخدام المزدوج) نُبلغ الواجهة
            if (!silentReported && now - peakSince > 4000) {
                silentReported = true;
                if (peak < 2) state("silent", null);
            }
            synchronized (clipLock) {
                if (clip != null) {
                    try { clip.write(buf, 0, n); } catch (IOException ignored) {}
                }
            }
            if (listening && inject && pipeOut != null) {
                byte[] copy = new byte[n];
                System.arraycopy(buf, 0, copy, 0, n);
                queue.offer(copy);
            }
        }
    }

    private void pipeLoop() {
        while (audioOn) {
            try {
                byte[] b = queue.poll(200, TimeUnit.MILLISECONDS);
                OutputStream o = pipeOut;
                if (b != null && o != null) o.write(b);
            } catch (IOException e) {
                pipeOut = null;
            } catch (InterruptedException e) {
                return;
            }
        }
    }

    // ---------------------------------------------------------------- التعرف على الكلام

    private void startRecognizer() {
        if (!listening) return;
        destroyRecognizer();
        if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
            state("error", "unavailable");
            return;
        }
        recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
        recognizer.setRecognitionListener(new Listener());
        Intent it = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        it.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        it.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
        it.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        it.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        it.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getContext().getPackageName());
        it.putExtra("android.speech.extra.DICTATION_MODE", true);
        it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 5000);
        it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 4000);
        it.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 20000);
        if (inject && Build.VERSION.SDK_INT >= 33) {
            try {
                ParcelFileDescriptor[] p = ParcelFileDescriptor.createPipe();
                pipeRead = p[0];
                pipeOut = new ParcelFileDescriptor.AutoCloseOutputStream(p[1]);
                it.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, pipeRead);
                it.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1);
                it.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT);
                it.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, RATE);
                it.putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_AUDIO_SOURCE);
            } catch (IOException e) {
                inject = false;
            }
        }
        sessionStartedAt = SystemClock.elapsedRealtime();
        try {
            recognizer.startListening(it);
            state("listening", null);
        } catch (Exception e) {
            restartSoon(300);
        }
    }

    private void destroyRecognizer() {
        OutputStream o = pipeOut;
        pipeOut = null;
        if (o != null) try { o.close(); } catch (IOException ignored) {}
        if (recognizer != null) {
            try { recognizer.cancel(); } catch (Exception ignored) {}
            try { recognizer.destroy(); } catch (Exception ignored) {}
            recognizer = null;
        }
        if (pipeRead != null) {
            try { pipeRead.close(); } catch (IOException ignored) {}
            pipeRead = null;
        }
    }

    private void restartSoon(long ms) {
        main.removeCallbacksAndMessages(null);
        main.postDelayed(this::startRecognizer, ms);
    }

    private void state(String status, String error) {
        JSObject s = new JSObject();
        s.put("status", status);
        s.put("inject", inject);
        if (error != null) s.put("error", error);
        notifyListeners("state", s);
    }

    private static String first(Bundle b) {
        if (b == null) return null;
        ArrayList<String> m = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return m != null && !m.isEmpty() ? m.get(0) : null;
    }

    private class Listener implements RecognitionListener {
        @Override public void onReadyForSpeech(Bundle params) {}
        @Override public void onBeginningOfSpeech() { quickFails = 0; }
        @Override public void onRmsChanged(float rmsdB) {}
        @Override public void onBufferReceived(byte[] buffer) {}
        @Override public void onEndOfSpeech() {}
        @Override public void onEvent(int eventType, Bundle params) {}

        @Override
        public void onPartialResults(Bundle b) {
            String t = first(b);
            if (t == null || t.isEmpty()) return;
            JSObject r = new JSObject();
            r.put("text", t);
            notifyListeners("partial", r);
        }

        @Override
        public void onResults(Bundle b) {
            String t = first(b);
            if (t != null && !t.isEmpty()) {
                JSObject r = new JSObject();
                r.put("text", t);
                notifyListeners("final", r);
            }
            if (listening) restartSoon(30);
        }

        @Override
        public void onSegmentResults(Bundle b) {
            // نرسل نهاية المقطع حتى لو كان فارغًا، لتبدأ الواجهة مقطعًا جديدًا
            String t = first(b);
            JSObject r = new JSObject();
            r.put("text", t == null ? "" : t);
            notifyListeners("final", r);
        }

        @Override
        public void onEndOfSegmentedSession() {
            if (listening) restartSoon(30);
        }

        @Override
        public void onError(int error) {
            if (!listening) return;
            if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                state("error", "not-allowed");
                return;
            }
            long alive = SystemClock.elapsedRealtime() - sessionStartedAt;
            if (alive < 1500) quickFails++; else quickFails = 0;
            // المحرك لا يقبل تمرير الصوت: نرجع لأن يفتح الميكروفون بنفسه
            if (inject && quickFails >= 3) {
                inject = false;
                quickFails = 0;
                state("fallback", "inject-unsupported");
            }
            if (error == SpeechRecognizer.ERROR_NETWORK || error == SpeechRecognizer.ERROR_NETWORK_TIMEOUT
                    || error == SpeechRecognizer.ERROR_SERVER) {
                state("error", "network");
                restartSoon(1500);
                return;
            }
            restartSoon(error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY ? 400 : 60);
        }
    }
}

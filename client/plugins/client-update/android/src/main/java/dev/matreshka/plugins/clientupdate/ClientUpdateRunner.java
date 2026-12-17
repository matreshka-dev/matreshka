package dev.matreshka.plugins.clientupdate;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Process;
import android.util.Base64;
import com.getcapacitor.Bridge;
import com.getcapacitor.JSObject;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.zip.GZIPInputStream;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Скачивание новой версии клиента из npm.
 *
 * Шаги одной попытки:
 * 1. Спрашиваем у npm, какая версия `@matreshka/client-android` стоит под
 *    dist-tag `client-bff-protocol-<версия протокола>`.
 * 2. Если это та же версия, что уже запущена, — обновлять нечего.
 * 3. Скачиваем архив .tgz и сверяем его sha512 с хэшем, который опубликовал npm.
 * 4. Распаковываем во временную папку, кладём туда текущий `assets/config.json`
 *    и одним переименованием превращаем её в готовый снимок.
 *
 * Критичное обновление повторяется, пока не получится: пауза растёт от 2 до 60
 * секунд, а при смене сети (Wi‑Fi, мобильная сеть, VPN) попытка делается сразу.
 * Мягкое обновление делает одну попытку.
 */
final class ClientUpdateRunner {

    /** Куда отправлять события и чем завершать вызовы JS. */
    interface Listener {
        void onEvent(JSObject event);
    }

    /** Ожидающий результата вызов `download` из JS. */
    interface Completion {
        void resolve(String status, String version);

        void reject(ClientUpdateException error);
    }

    private static final String PACKAGE_NAME = "@matreshka/client-android";
    private static final long INITIAL_RETRY_MS = 2_000L;
    private static final long MAX_RETRY_MS = 60_000L;
    /** Защита от неожиданно огромного ответа: бандл весит около мегабайта. */
    private static final int MAX_DOWNLOAD_BYTES = 64 * 1024 * 1024;

    private final Bridge bridge;
    private final Context context;
    private final SnapshotStore store;
    private final String registryUrl;
    private final Listener listener;

    private final Object lock = new Object();
    /** Текущее скачивание; {@code null}, если ничего не идёт. */
    private Job active;
    /** Снимок, который скачан в этом запуске приложения и ещё не применён. */
    private volatile File downloaded;
    /** Флаг «сеть поменялась — повторить сразу», выставляется из сетевого callback. */
    private boolean wakeUp;

    private static final class Job {
        final String protocolVersion;
        final String currentVersion;
        volatile boolean critical;
        final List<Completion> completions = new ArrayList<>();

        Job(String protocolVersion, String currentVersion, boolean critical) {
            this.protocolVersion = protocolVersion;
            this.currentVersion = currentVersion;
            this.critical = critical;
        }
    }

    ClientUpdateRunner(Bridge bridge, Context context, SnapshotStore store, String registryUrl, Listener listener) {
        this.bridge = bridge;
        this.context = context.getApplicationContext();
        this.store = store;
        this.registryUrl = registryUrl.replaceAll("/+$", "");
        this.listener = listener;
    }

    File downloadedSnapshot() {
        return downloaded;
    }

    boolean isBusy() {
        synchronized (lock) {
            return active != null;
        }
    }

    /**
     * Запускает скачивание. Если оно уже идёт, новый вызов просто ждёт его результата;
     * критичный вызов при этом переводит идущее скачивание в режим «до победного».
     */
    void download(String protocolVersion, String currentVersion, boolean critical, Completion completion) {
        synchronized (lock) {
            if (active != null) {
                ClientUpdateLog.info("download already running — joining it (critical=" + critical + ")");
                active.completions.add(completion);
                if (critical) {
                    active.critical = true;
                }
                return;
            }
            Job job = new Job(protocolVersion, currentVersion, critical);
            job.completions.add(completion);
            active = job;
            Thread thread = new Thread(() -> run(job), "matreshka-client-update");
            thread.start();
        }
    }

    private void run(Job job) {
        // Скачивание не должно отнимать процессор у запуска приложения.
        Process.setThreadPriority(Process.THREAD_PRIORITY_BACKGROUND);
        long delayMs = INITIAL_RETRY_MS;
        ConnectivityManager.NetworkCallback networkCallback = null;
        try {
            for (int attempt = 1; ; attempt++) {
                ClientUpdateLog.info(
                    "attempt #" + attempt + " protocol=" + job.protocolVersion + " critical=" + job.critical
                );
                try {
                    File snapshot = downloadOnce(job);
                    if (snapshot == null) {
                        finish(job, "NO_UPDATE", job.currentVersion, null);
                    } else {
                        finish(job, "READY", versionOf(snapshot), null);
                    }
                    return;
                } catch (ClientUpdateException error) {
                    boolean retry = job.critical;
                    ClientUpdateLog.warn(
                        "attempt #" + attempt + " failed [" + error.code.code + "] " + error.getMessage() +
                        (retry ? "; retry in " + delayMs / 1000 + "s or on network change" : "; giving up")
                    );
                    JSObject event = event("VERSION_INSTALLATION_FAILED", null);
                    event.put("errorCode", error.code.code);
                    event.put("errorMessage", error.getMessage());
                    event.put("fatal", !retry);
                    event.put("attempt", attempt);
                    listener.onEvent(event);
                    if (!retry) {
                        finish(job, null, null, error);
                        return;
                    }
                    if (networkCallback == null) {
                        networkCallback = registerNetworkCallback();
                    }
                    waitBeforeRetry(delayMs);
                    delayMs = Math.min(delayMs * 2, MAX_RETRY_MS);
                }
            }
        } catch (RuntimeException error) {
            ClientUpdateLog.error("unexpected failure", error);
            finish(job, null, null, new ClientUpdateException(ClientUpdateErrorCode.UNKNOWN, String.valueOf(error.getMessage()), error));
        } finally {
            unregisterNetworkCallback(networkCallback);
        }
    }

    private void finish(Job job, String status, String version, ClientUpdateException error) {
        List<Completion> completions;
        synchronized (lock) {
            completions = new ArrayList<>(job.completions);
            active = null;
        }
        for (Completion completion : completions) {
            if (error != null) {
                completion.reject(error);
            } else {
                completion.resolve(status, version);
            }
        }
    }

    /** Одна попытка. Возвращает готовый снимок или {@code null}, если обновлять нечего. */
    private File downloadOnce(Job job) throws ClientUpdateException {
        PackageMeta meta = resolvePackage(job.protocolVersion);
        ClientUpdateLog.info("npm: " + PACKAGE_NAME + "@" + meta.version + " for protocol " + job.protocolVersion);

        if (meta.version.equals(job.currentVersion)) {
            ClientUpdateLog.info("running version is already the latest");
            listener.onEvent(event("NO_UPDATE", meta.version));
            return null;
        }

        File snapshot = store.snapshotDir(meta.version);
        if (snapshot.isDirectory()) {
            // Папка появляется только после полной распаковки (см. rename ниже), значит, она целая.
            ClientUpdateLog.info("snapshot " + snapshot.getName() + " already downloaded");
            downloaded = snapshot;
            listener.onEvent(event("VERSION_READY", meta.version));
            return snapshot;
        }

        listener.onEvent(event("VERSION_DETECTED", meta.version));

        String configJson = readCurrentConfigJson();
        byte[] tgz = httpGet(meta.tarballUrl, ClientUpdateErrorCode.DOWNLOAD_HTTP);
        ClientUpdateLog.info("downloaded " + tgz.length + " bytes");
        verifyIntegrity(tgz, meta.integrity);

        byte[] tar = gunzip(tgz);
        File tmp = new File(store.root(), snapshot.getName() + SnapshotStore.TMP_SUFFIX);
        SnapshotStore.deleteRecursive(tmp);
        if (!tmp.mkdirs()) {
            throw new ClientUpdateException(ClientUpdateErrorCode.STORAGE, "cannot create " + tmp);
        }
        try {
            extract(tar, tmp);
            // config.json не публикуется в npm: переносим текущий, чтобы новый бандл знал адрес BFF.
            TarExtractor.writeFile(new File(tmp, "assets/config.json"), configJson.getBytes(StandardCharsets.UTF_8));
            if (!new File(tmp, "index.html").isFile()) {
                throw new ClientUpdateException(ClientUpdateErrorCode.CORRUPT_ARCHIVE, "index.html not found in package");
            }
            if (!tmp.renameTo(snapshot)) {
                throw new ClientUpdateException(ClientUpdateErrorCode.STORAGE, "cannot rename " + tmp + " → " + snapshot);
            }
        } catch (ClientUpdateException error) {
            SnapshotStore.deleteRecursive(tmp);
            throw error;
        }

        ClientUpdateLog.info("snapshot ready: " + snapshot.getName());
        downloaded = snapshot;
        listener.onEvent(event("VERSION_READY", meta.version));
        return snapshot;
    }

    // --- npm ---

    private static final class PackageMeta {
        final String version;
        final String tarballUrl;
        final String integrity;

        PackageMeta(String version, String tarballUrl, String integrity) {
            this.version = version;
            this.tarballUrl = tarballUrl;
            this.integrity = integrity;
        }
    }

    private PackageMeta resolvePackage(String protocolVersion) throws ClientUpdateException {
        String encodedName = PACKAGE_NAME.replace("@", "%40").replace("/", "%2f");
        String url = registryUrl + "/" + encodedName + "/client-bff-protocol-" + protocolVersion;
        byte[] body = httpGet(url, ClientUpdateErrorCode.REGISTRY_HTTP);
        try {
            JSONObject json = new JSONObject(new String(body, StandardCharsets.UTF_8));
            JSONObject dist = json.getJSONObject("dist");
            String version = json.getString("version");
            String tarball = dist.getString("tarball");
            String integrity = dist.getString("integrity");
            if (version.isEmpty() || tarball.isEmpty() || integrity.isEmpty()) {
                throw new ClientUpdateException(ClientUpdateErrorCode.INVALID_METADATA, "empty version/tarball/integrity");
            }
            return new PackageMeta(version, tarball, integrity);
        } catch (JSONException e) {
            throw new ClientUpdateException(ClientUpdateErrorCode.INVALID_METADATA, "bad npm metadata: " + e.getMessage(), e);
        }
    }

    /**
     * GET-запрос целиком в память.
     * 404 при запросе к реестру означает, что под эту версию протокола клиент не опубликован.
     */
    private byte[] httpGet(String url, ClientUpdateErrorCode httpErrorCode) throws ClientUpdateException {
        ClientUpdateLog.info("GET " + url);
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(url).openConnection();
            conn.setConnectTimeout(30_000);
            conn.setReadTimeout(60_000);
            int code = conn.getResponseCode();
            if (code == 404 && httpErrorCode == ClientUpdateErrorCode.REGISTRY_HTTP) {
                throw new ClientUpdateException(ClientUpdateErrorCode.TAG_NOT_FOUND, "dist-tag not found (HTTP 404)");
            }
            if (code < 200 || code >= 300) {
                throw new ClientUpdateException(httpErrorCode, "HTTP " + code + " for " + url);
            }
            try (InputStream in = conn.getInputStream()) {
                return readAll(in);
            }
        } catch (IOException e) {
            throw new ClientUpdateException(ClientUpdateErrorCode.NETWORK, "network error: " + e.getMessage(), e);
        } finally {
            if (conn != null) {
                conn.disconnect();
            }
        }
    }

    /** Сверяет архив с хэшем из npm (`sha512-<base64>`), чтобы не поставить повреждённый файл. */
    private static void verifyIntegrity(byte[] data, String integrity) throws ClientUpdateException {
        String expected = null;
        // Поле может содержать несколько хэшей через пробел — берём sha512.
        for (String part : integrity.trim().split("\\s+")) {
            if (part.startsWith("sha512-")) {
                expected = part.substring("sha512-".length());
            }
        }
        if (expected == null) {
            throw new ClientUpdateException(ClientUpdateErrorCode.INVALID_METADATA, "no sha512 in integrity: " + integrity);
        }
        try {
            byte[] digest = MessageDigest.getInstance("SHA-512").digest(data);
            String actual = Base64.encodeToString(digest, Base64.NO_WRAP);
            if (!actual.equals(expected)) {
                throw new ClientUpdateException(ClientUpdateErrorCode.INTEGRITY_MISMATCH, "sha512 mismatch");
            }
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new ClientUpdateException(ClientUpdateErrorCode.UNKNOWN, "SHA-512 unavailable", e);
        }
    }

    // --- распаковка ---

    private static byte[] gunzip(byte[] tgz) throws ClientUpdateException {
        // GZIPInputStream сам проверяет контрольную сумму CRC32 и размер.
        try (InputStream in = new GZIPInputStream(new ByteArrayInputStream(tgz))) {
            return readAll(in);
        } catch (IOException e) {
            throw new ClientUpdateException(ClientUpdateErrorCode.CORRUPT_ARCHIVE, "gzip: " + e.getMessage(), e);
        }
    }

    /** Файлы пакета лежат в архиве под `package/` — эту часть пути срезаем. */
    private static void extract(byte[] tar, File into) throws ClientUpdateException {
        int[] files = { 0 };
        TarExtractor.read(tar, (path, data) -> {
            String relative = path.startsWith("./") ? path.substring(2) : path;
            if (!relative.startsWith("package/")) {
                return;
            }
            relative = relative.substring("package/".length());
            if (relative.isEmpty() || relative.equals("assets/config.json")) {
                return;
            }
            File target = TarExtractor.safeTarget(into, relative);
            if (data == null) {
                if (!target.isDirectory() && !target.mkdirs()) {
                    throw new ClientUpdateException(ClientUpdateErrorCode.STORAGE, "cannot create " + target);
                }
                return;
            }
            TarExtractor.writeFile(target, data);
            files[0]++;
        });
        ClientUpdateLog.info("extracted " + files[0] + " files");
    }

    // --- config.json ---

    /** Текущий `assets/config.json`: из активного снимка или из встроенного в приложение бандла. */
    private String readCurrentConfigJson() throws ClientUpdateException {
        String basePath = bridge.getServerBasePath();
        if (basePath != null && !basePath.isEmpty()) {
            File fromSnapshot = new File(basePath, "assets/config.json");
            if (fromSnapshot.isFile()) {
                try (InputStream in = new FileInputStream(fromSnapshot)) {
                    return new String(readAll(in), StandardCharsets.UTF_8);
                } catch (IOException e) {
                    throw new ClientUpdateException(ClientUpdateErrorCode.STORAGE, "cannot read " + fromSnapshot, e);
                }
            }
        }
        try (InputStream in = context.getAssets().open("public/assets/config.json")) {
            return new String(readAll(in), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new ClientUpdateException(ClientUpdateErrorCode.CONFIG_MISSING, "assets/config.json not found", e);
        }
    }

    // --- ожидание повтора и сеть ---

    /** Ждёт {@code delayMs} или до смены сети — что наступит раньше. */
    private void waitBeforeRetry(long delayMs) {
        synchronized (lock) {
            wakeUp = false;
            long deadline = System.currentTimeMillis() + delayMs;
            long left = delayMs;
            while (!wakeUp && left > 0) {
                try {
                    lock.wait(left);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
                left = deadline - System.currentTimeMillis();
            }
            if (wakeUp) {
                ClientUpdateLog.info("network changed — retrying now");
            }
        }
    }

    private ConnectivityManager.NetworkCallback registerNetworkCallback() {
        ConnectivityManager cm = context.getSystemService(ConnectivityManager.class);
        if (cm == null) {
            return null;
        }
        // Будим повтор только при настоящей смене подключения: другая сеть,
        // включился/выключился VPN или сеть стала реально рабочей. Частые
        // обновления вроде уровня сигнала игнорируем.
        Network active = cm.getActiveNetwork();
        NetworkCapabilities activeCaps = active != null ? cm.getNetworkCapabilities(active) : null;
        ConnectivityManager.NetworkCallback callback = new ConnectivityManager.NetworkCallback() {
            private Network lastNetwork = active;
            private boolean lastValidated =
                activeCaps != null && activeCaps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
            private boolean lastVpn = activeCaps != null && activeCaps.hasTransport(NetworkCapabilities.TRANSPORT_VPN);

            @Override
            public void onCapabilitiesChanged(Network network, NetworkCapabilities capabilities) {
                boolean validated = capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
                boolean vpn = capabilities.hasTransport(NetworkCapabilities.TRANSPORT_VPN);
                boolean changed =
                    !network.equals(lastNetwork) || (validated && !lastValidated) || vpn != lastVpn;
                lastNetwork = network;
                lastValidated = validated;
                lastVpn = vpn;
                if (changed && validated) {
                    wake();
                }
            }
        };
        try {
            cm.registerDefaultNetworkCallback(callback);
            return callback;
        } catch (RuntimeException e) {
            ClientUpdateLog.warn("cannot watch network changes: " + e.getMessage());
            return null;
        }
    }

    private void unregisterNetworkCallback(ConnectivityManager.NetworkCallback callback) {
        if (callback == null) {
            return;
        }
        ConnectivityManager cm = context.getSystemService(ConnectivityManager.class);
        if (cm != null) {
            try {
                cm.unregisterNetworkCallback(callback);
            } catch (RuntimeException ignored) {}
        }
    }

    private void wake() {
        synchronized (lock) {
            wakeUp = true;
            lock.notifyAll();
        }
    }

    // --- утилиты ---

    private static JSObject event(String type, String version) {
        JSObject event = new JSObject();
        event.put("type", type);
        if (version != null) {
            event.put("version", version);
        }
        return event;
    }

    private static String versionOf(File snapshot) {
        return snapshot.getName().substring(SnapshotStore.SNAPSHOT_PREFIX.length());
    }

    private static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16 * 1024];
        int n;
        while ((n = in.read(buf)) != -1) {
            out.write(buf, 0, n);
            if (out.size() > MAX_DOWNLOAD_BYTES) {
                throw new IOException("response is larger than " + MAX_DOWNLOAD_BYTES + " bytes");
            }
        }
        return out.toByteArray();
    }
}

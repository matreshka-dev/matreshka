package dev.matreshka.plugins.clientupdate;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;
import com.getcapacitor.Bridge;
import com.getcapacitor.plugin.WebView;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicReference;
import java.util.zip.GZIPInputStream;
import org.json.JSONObject;

final class ClientUpdateRunner {

    private static final String TAG = "ClientUpdate";
    private static final String PACKAGE_NAME = "@matreshka/client-android";
    private static final long INITIAL_RETRY_MS = 2_000L;
    private static final long MAX_RETRY_MS = 60_000L;

    private final Bridge bridge;
    private final Context context;

    ClientUpdateRunner(Bridge bridge, Context context) {
        this.bridge = bridge;
        this.context = context.getApplicationContext();
    }

    void updateToProtocolVersion(String protocolVersion) throws Exception {
        long delayMs = INITIAL_RETRY_MS;
        int attempt = 1;
        while (true) {
            try {
                Log.i(TAG, "attempt #" + attempt + " start (protocolVersion=" + protocolVersion + ")");
                updateOnce(protocolVersion);
                Log.i(TAG, "attempt #" + attempt + " succeeded");
                return;
            } catch (Exception error) {
                Log.e(
                    TAG,
                    "attempt #" +
                    attempt +
                    " failed: " +
                    error.getMessage() +
                    "; retry in " +
                    (delayMs / 1000) +
                    "s",
                    error
                );
                Thread.sleep(delayMs);
                delayMs = Math.min(delayMs * 2, MAX_RETRY_MS);
                attempt++;
            }
        }
    }

    private void updateOnce(String protocolVersion) throws Exception {
        Log.i(
            TAG,
            "resolve npm package " + PACKAGE_NAME + " @ client-bff-protocol-" + protocolVersion
        );
        PackageMeta meta = resolvePackage(protocolVersion);
        Log.i(
            TAG,
            "resolved " +
            PACKAGE_NAME +
            "@" +
            meta.version +
            "; tarball=" +
            meta.tarballUrl
        );

        Log.i(TAG, "read current assets/config.json from web root");
        String configJson = readCurrentConfigJson();
        Log.i(TAG, "config.json preserved (" + configJson.getBytes(StandardCharsets.UTF_8).length + " bytes)");

        String snapshotName = "client-android-" + meta.version;
        File snapshotDir = new File(snapshotsRoot(), snapshotName);
        Log.i(TAG, "snapshot dir: " + snapshotDir.getAbsolutePath());

        downloadAndExtract(meta.tarballUrl, snapshotDir);

        File configFile = new File(snapshotDir, "assets/config.json");
        File parent = configFile.getParentFile();
        if (parent != null && !parent.exists() && !parent.mkdirs()) {
            throw new Exception("failed to create assets dir");
        }
        try (FileOutputStream out = new FileOutputStream(configFile)) {
            out.write(configJson.getBytes(StandardCharsets.UTF_8));
        }
        Log.i(TAG, "wrote preserved config.json → " + configFile.getAbsolutePath());

        applyServerBasePath(snapshotDir);
        removeOtherSnapshots(snapshotDir);
    }

    private static final class PackageMeta {
        final String version;
        final String tarballUrl;

        PackageMeta(String version, String tarballUrl) {
            this.version = version;
            this.tarballUrl = tarballUrl;
        }
    }

    private PackageMeta resolvePackage(String protocolVersion) throws Exception {
        String encoded = PACKAGE_NAME.replace("@", "%40").replace("/", "%2f");
        String tag = "client-bff-protocol-" + protocolVersion;
        URL url = new URL("https://registry.npmjs.org/" + encoded + "/" + tag);

        Log.i(TAG, "GET " + url);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setConnectTimeout(30_000);
        conn.setReadTimeout(30_000);
        conn.setRequestMethod("GET");
        int code = conn.getResponseCode();
        InputStream stream =
            code >= 200 && code < 300 ? conn.getInputStream() : conn.getErrorStream();
        byte[] body = TarExtractor.readAll(
            stream != null ? stream : new ByteArrayInputStream(new byte[0])
        );
        conn.disconnect();

        Log.i(TAG, "npm resolve HTTP " + code + ", body " + body.length + " bytes");
        if (code < 200 || code >= 300) {
            throw new Exception("npm resolve HTTP " + code);
        }

        JSONObject json = new JSONObject(new String(body, StandardCharsets.UTF_8));
        String version = json.getString("version");
        String tarball = json.getJSONObject("dist").getString("tarball");
        if (version.isEmpty() || tarball.isEmpty()) {
            throw new Exception("npm package metadata missing version/tarball");
        }
        return new PackageMeta(version, tarball);
    }

    private String readCurrentConfigJson() throws Exception {
        String basePath = bridge.getServerBasePath();
        Log.i(TAG, "current serverBasePath=" + basePath);
        if (basePath != null && !basePath.isEmpty()) {
            File fromFs = new File(basePath, "assets/config.json");
            if (fromFs.isFile()) {
                Log.i(TAG, "config from filesystem " + fromFs.getAbsolutePath());
                try (FileInputStream in = new FileInputStream(fromFs)) {
                    return new String(TarExtractor.readAll(in), StandardCharsets.UTF_8);
                }
            }
            String assetPath = trimSlashes(basePath) + "/assets/config.json";
            try (InputStream in = context.getAssets().open(assetPath)) {
                Log.i(TAG, "config from assets " + assetPath);
                return new String(TarExtractor.readAll(in), StandardCharsets.UTF_8);
            } catch (Exception e) {
                Log.w(TAG, "assets open failed for " + assetPath + ": " + e.getMessage());
            }
        }

        Log.i(TAG, "config from assets public/assets/config.json");
        try (InputStream in = context.getAssets().open("public/assets/config.json")) {
            return new String(TarExtractor.readAll(in), StandardCharsets.UTF_8);
        }
    }

    private File snapshotsRoot() throws Exception {
        File root = new File(context.getFilesDir(), "ionic_built_snapshots");
        if (!root.exists() && !root.mkdirs()) {
            throw new Exception("failed to create snapshots root");
        }
        return root;
    }

    /** После успешного switch оставляет только активный snapshot. */
    private void removeOtherSnapshots(File keep) throws Exception {
        File root = snapshotsRoot();
        String keepName = keep.getName();
        File[] children = root.listFiles();
        if (children == null) {
            return;
        }
        for (File child : children) {
            if (keepName.equals(child.getName())) {
                continue;
            }
            Log.i(TAG, "remove unused snapshot " + child.getAbsolutePath());
            deleteRecursive(child);
        }
    }

    private void downloadAndExtract(String tarballUrl, File snapshotDir) throws Exception {
        Log.i(TAG, "download tarball " + tarballUrl);
        URL url = new URL(tarballUrl);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setConnectTimeout(60_000);
        conn.setReadTimeout(120_000);
        conn.setRequestMethod("GET");
        int code = conn.getResponseCode();
        if (code < 200 || code >= 300) {
            conn.disconnect();
            throw new Exception("download HTTP " + code);
        }
        Log.i(TAG, "download HTTP " + code);

        byte[] tarBytes;
        try (InputStream gzipStream = new GZIPInputStream(conn.getInputStream())) {
            tarBytes = TarExtractor.readAll(gzipStream);
        } finally {
            conn.disconnect();
        }
        Log.i(TAG, "gunzip+read tar " + tarBytes.length + " bytes");

        List<TarExtractor.Entry> entries = TarExtractor.untar(tarBytes);
        Log.i(TAG, "tar entries: " + entries.size());

        if (snapshotDir.exists()) {
            Log.i(TAG, "remove existing snapshot " + snapshotDir.getAbsolutePath());
            deleteRecursive(snapshotDir);
        }
        if (!snapshotDir.mkdirs()) {
            throw new Exception("failed to create snapshot dir");
        }

        int filesWritten = 0;
        int dirsCreated = 0;
        for (TarExtractor.Entry entry : entries) {
            String relative = stripPackagePrefix(entry.path);
            if (relative == null) {
                continue;
            }
            if (relative.equals("assets/config.json")) {
                Log.i(TAG, "skip package config.json (will write preserved)");
                continue;
            }
            File target = new File(snapshotDir, relative);
            if (entry.directory) {
                if (!target.exists() && !target.mkdirs()) {
                    throw new Exception("mkdir failed: " + relative);
                }
                dirsCreated++;
                continue;
            }
            File parent = target.getParentFile();
            if (parent != null && !parent.exists() && !parent.mkdirs()) {
                throw new Exception("mkdir parent failed: " + relative);
            }
            try (OutputStream out = new FileOutputStream(target)) {
                out.write(entry.data);
            }
            filesWritten++;
        }
        Log.i(
            TAG,
            "extract done: files=" +
            filesWritten +
            " dirs=" +
            dirsCreated +
            " → " +
            snapshotDir.getAbsolutePath()
        );
    }

    private void applyServerBasePath(File snapshotDir) throws Exception {
        String path = snapshotDir.getAbsolutePath();
        if (!snapshotDir.isDirectory()) {
            throw new Exception("snapshot missing at " + path);
        }

        Activity activity = bridge.getActivity();
        if (activity == null) {
            throw new Exception("Capacitor activity unavailable");
        }

        Log.i(TAG, "setServerBasePath " + path);
        CountDownLatch done = new CountDownLatch(1);
        AtomicReference<Exception> failure = new AtomicReference<>();

        activity.runOnUiThread(
            () -> {
                try {
                    bridge.setServerBasePath(path);
                    SharedPreferences prefs = context.getSharedPreferences(
                        WebView.WEBVIEW_PREFS_NAME,
                        Activity.MODE_PRIVATE
                    );
                    prefs.edit().putString(WebView.CAP_SERVER_PATH, path).apply();
                    String applied = bridge.getServerBasePath();
                    Log.i(TAG, "getServerBasePath → " + applied);
                    if (applied == null || !applied.endsWith(snapshotDir.getName())) {
                        failure.set(
                            new Exception(
                                "setServerBasePath did not apply (got " + applied + ")"
                            )
                        );
                    } else {
                        Log.i(TAG, "persistServerBasePath saved; WebView reload via setServerBasePath");
                    }
                } catch (Exception e) {
                    failure.set(e);
                } finally {
                    done.countDown();
                }
            }
        );

        done.await();
        Exception error = failure.get();
        if (error != null) {
            throw error;
        }
    }

    private static String stripPackagePrefix(String path) {
        String normalized = path;
        if (normalized.startsWith("./")) {
            normalized = normalized.substring(2);
        }
        if (!normalized.equals("package") && !normalized.startsWith("package/")) {
            return null;
        }
        String rest = normalized.substring("package".length());
        if (rest.startsWith("/")) {
            rest = rest.substring(1);
        }
        return rest.isEmpty() ? null : rest;
    }

    private static String trimSlashes(String path) {
        String out = path;
        while (out.startsWith("/")) {
            out = out.substring(1);
        }
        while (out.endsWith("/")) {
            out = out.substring(0, out.length() - 1);
        }
        return out;
    }

    private static void deleteRecursive(File file) {
        File[] children = file.listFiles();
        if (children != null) {
            for (File child : children) {
                deleteRecursive(child);
            }
        }
        //noinspection ResultOfMethodCallIgnored
        file.delete();
    }
}

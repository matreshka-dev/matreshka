package dev.matreshka.plugins.clientupdate;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.plugin.WebView;
import java.io.File;
import java.util.Set;

/**
 * Где лежат скачанные бандлы («снимки») и какой из них основной.
 *
 * - Снимки: `filesDir/ionic_built_snapshots/client-android-<версия>/`.
 * - Основной снимок — тот, путь к которому сохранён в настройках Capacitor
 *   (`CapWebViewSettings.serverBasePath`). Capacitor сам открывает его при старте.
 * - «Ожидающий» снимок — скачан и должен включиться при следующем холодном старте.
 */
final class SnapshotStore {

    private static final String PREFS = "MatreshkaClientUpdate";
    private static final String PENDING_PATH = "pendingPath";
    static final String SNAPSHOT_PREFIX = "client-android-";
    static final String TMP_SUFFIX = ".tmp";

    private final Context context;

    SnapshotStore(Context context) {
        this.context = context.getApplicationContext();
    }

    File root() throws ClientUpdateException {
        File root = new File(context.getFilesDir(), "ionic_built_snapshots");
        if (!root.isDirectory() && !root.mkdirs()) {
            throw new ClientUpdateException(ClientUpdateErrorCode.STORAGE, "cannot create " + root);
        }
        return root;
    }

    File snapshotDir(String version) throws ClientUpdateException {
        return new File(root(), SNAPSHOT_PREFIX + version);
    }

    boolean isSnapshot(String path) {
        try {
            return path != null && new File(path).getCanonicalPath().startsWith(root().getCanonicalPath() + File.separator);
        } catch (Exception e) {
            return false;
        }
    }

    // --- основной снимок (настройки Capacitor) ---

    String persistedPath() {
        return capacitorPrefs().getString(WebView.CAP_SERVER_PATH, null);
    }

    /** Синхронная запись: Capacitor читает это значение сразу после загрузки плагинов. */
    void setPersistedPath(String path) {
        SharedPreferences.Editor editor = capacitorPrefs().edit();
        if (path == null) {
            editor.remove(WebView.CAP_SERVER_PATH);
        } else {
            editor.putString(WebView.CAP_SERVER_PATH, path);
        }
        editor.commit();
    }

    // --- ожидающий снимок ---

    String pendingPath() {
        return ownPrefs().getString(PENDING_PATH, null);
    }

    void setPendingPath(String path) {
        SharedPreferences.Editor editor = ownPrefs().edit();
        if (path == null) {
            editor.remove(PENDING_PATH);
        } else {
            editor.putString(PENDING_PATH, path);
        }
        editor.commit();
    }

    /** Удаляет все снимки, кроме перечисленных, и недокачанные `.tmp` (если не {@code keepTmp}). */
    void removeAllExcept(Set<String> keepPaths, boolean keepTmp) {
        File[] children;
        try {
            children = root().listFiles();
        } catch (ClientUpdateException e) {
            return;
        }
        if (children == null) {
            return;
        }
        for (File child : children) {
            boolean isTmp = child.getName().endsWith(TMP_SUFFIX);
            if (keepPaths.contains(child.getAbsolutePath()) || (keepTmp && isTmp)) {
                continue;
            }
            ClientUpdateLog.info("remove snapshot " + child.getName());
            deleteRecursive(child);
        }
    }

    static void deleteRecursive(File file) {
        File[] children = file.listFiles();
        if (children != null) {
            for (File child : children) {
                deleteRecursive(child);
            }
        }
        //noinspection ResultOfMethodCallIgnored
        file.delete();
    }

    private SharedPreferences capacitorPrefs() {
        return context.getSharedPreferences(WebView.WEBVIEW_PREFS_NAME, Activity.MODE_PRIVATE);
    }

    private SharedPreferences ownPrefs() {
        return context.getSharedPreferences(PREFS, Activity.MODE_PRIVATE);
    }
}

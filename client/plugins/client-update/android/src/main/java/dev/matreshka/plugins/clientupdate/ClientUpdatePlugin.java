package dev.matreshka.plugins.clientupdate;

import android.os.Handler;
import android.os.Looper;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.util.HashSet;
import java.util.Set;

/**
 * Обновление клиента «по воздуху».
 *
 * Жизнь скачанного бандла:
 * - скачан — лежит на диске, но не используется;
 * - ожидающий — включится при следующем холодном старте ({@code applyOnNextLaunch});
 * - временный — уже открыт в WebView, но путь к нему не сохранён: если приложение
 *   упадёт или закроется до {@code markReady}, следующий запуск будет со старым бандлом;
 * - основной — JS подтвердил через {@code markReady}, что бандл получил settings от BFF.
 *   Только теперь путь сохраняется, а остальные снимки удаляются.
 */
@CapacitorPlugin(name = "ClientUpdate")
public class ClientUpdatePlugin extends Plugin {

    private static final String DEFAULT_REGISTRY = "https://registry.npmjs.org";

    private SnapshotStore store;
    private ClientUpdateRunner runner;

    @Override
    public void load() {
        store = new SnapshotStore(getContext());
        String registryUrl = getConfig().getString("registryUrl", DEFAULT_REGISTRY);
        runner = new ClientUpdateRunner(getBridge(), getContext(), store, registryUrl, this::emitEvent);
        startPendingSnapshotIfAny();
    }

    /**
     * Если прошлый запуск отложил бандл «на следующий старт», включаем его временно.
     *
     * Плагины загружаются раньше, чем Capacitor читает сохранённый путь и открывает
     * WebView. Поэтому подкладываем путь ожидающего снимка в настройки Capacitor,
     * а сразу после старта WebView возвращаем прежнее значение. Так новый бандл
     * открывается без лишней перезагрузки, но основным не становится.
     */
    private void startPendingSnapshotIfAny() {
        String pending = store.pendingPath();
        String persisted = store.persistedPath();
        // Отметка одноразовая: если этот запуск упадёт, следующий будет со старым бандлом.
        store.setPendingPath(null);

        if (pending == null || !new File(pending).isDirectory()) {
            // Чистим после старта WebView: только тогда известен открытый бандл.
            new Handler(Looper.getMainLooper()).post(this::cleanupInBackground);
            return;
        }
        ClientUpdateLog.info("start pending snapshot temporarily: " + new File(pending).getName());
        store.setPersistedPath(pending);
        new Handler(Looper.getMainLooper()).post(() -> {
            // Capacitor сбрасывает путь в "" при установке новой версии приложения из стора —
            // тогда старый ожидающий бандл не нужен и возвращать нечего.
            if (pending.equals(store.persistedPath())) {
                store.setPersistedPath(persisted);
            } else {
                ClientUpdateLog.info("new app binary — pending snapshot dropped");
            }
            cleanupInBackground();
        });
    }

    @PluginMethod
    public void download(PluginCall call) {
        String protocolVersion = call.getString("protocolVersion");
        String currentVersion = call.getString("currentClientVersion");
        Boolean critical = call.getBoolean("critical", false);
        if (isBlank(protocolVersion) || isBlank(currentVersion)) {
            reject(call, new ClientUpdateException(ClientUpdateErrorCode.INVALID_ARGUMENT, "protocolVersion and currentClientVersion are required"));
            return;
        }
        runner.download(
            protocolVersion,
            currentVersion,
            Boolean.TRUE.equals(critical),
            new ClientUpdateRunner.Completion() {
                @Override
                public void resolve(String status, String version) {
                    JSObject result = new JSObject();
                    result.put("status", status);
                    result.put("version", version);
                    call.resolve(result);
                }

                @Override
                public void reject(ClientUpdateException error) {
                    ClientUpdatePlugin.this.reject(call, error);
                }
            }
        );
    }

    /** Открыть скачанный бандл прямо сейчас (временно, до {@code markReady}). */
    @PluginMethod
    public void applyNow(PluginCall call) {
        File snapshot = runner.downloadedSnapshot();
        if (snapshot == null || !snapshot.isDirectory()) {
            reject(call, new ClientUpdateException(ClientUpdateErrorCode.NOTHING_TO_APPLY, "no downloaded snapshot"));
            return;
        }
        ClientUpdateLog.info("apply now (temporary): " + snapshot.getName());
        // Ответ отправляем до перезагрузки: после неё отвечать будет некому.
        call.resolve();
        getBridge()
            .executeOnMainThread(() -> {
                try {
                    getBridge().setServerBasePath(snapshot.getAbsolutePath());
                } catch (RuntimeException e) {
                    ClientUpdateLog.error("apply failed", e);
                }
            });
    }

    /** Включить скачанный бандл при следующем холодном старте (тоже временно). */
    @PluginMethod
    public void applyOnNextLaunch(PluginCall call) {
        File snapshot = runner.downloadedSnapshot();
        if (snapshot == null || !snapshot.isDirectory()) {
            reject(call, new ClientUpdateException(ClientUpdateErrorCode.NOTHING_TO_APPLY, "no downloaded snapshot"));
            return;
        }
        ClientUpdateLog.info("apply on next launch: " + snapshot.getName());
        store.setPendingPath(snapshot.getAbsolutePath());
        call.resolve();
    }

    /** Текущий бандл рабочий: делаем его основным и удаляем остальные снимки. */
    @PluginMethod
    public void markReady(PluginCall call) {
        String current = getBridge().getServerBasePath();
        if (store.isSnapshot(current) && !current.equals(store.persistedPath())) {
            ClientUpdateLog.info("mark ready: " + new File(current).getName() + " is now the main bundle");
            store.setPersistedPath(current);
        }
        cleanupInBackground();
        call.resolve();
    }

    /** Удаляет всё, кроме основного, открытого сейчас, ожидающего и только что скачанного снимков. */
    private void cleanupInBackground() {
        Set<String> keep = new HashSet<>();
        addIfPresent(keep, store.persistedPath());
        addIfPresent(keep, getBridge().getServerBasePath());
        addIfPresent(keep, store.pendingPath());
        File downloaded = runner.downloadedSnapshot();
        if (downloaded != null) {
            keep.add(downloaded.getAbsolutePath());
        }
        // Во время скачивания его временную папку `.tmp` трогать нельзя.
        boolean keepTmp = runner.isBusy();
        new Thread(() -> store.removeAllExcept(keep, keepTmp), "matreshka-client-update-cleanup").start();
    }

    private static void addIfPresent(Set<String> set, String path) {
        if (!isBlank(path)) {
            set.add(new File(path).getAbsolutePath());
        }
    }

    private void emitEvent(JSObject event) {
        notifyListeners("updateEvent", event);
    }

    private void reject(PluginCall call, ClientUpdateException error) {
        call.reject(error.getMessage(), error.code.code);
    }

    private static boolean isBlank(String value) {
        return value == null || value.isEmpty();
    }
}

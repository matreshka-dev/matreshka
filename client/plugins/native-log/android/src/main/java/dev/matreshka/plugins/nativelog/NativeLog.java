package dev.matreshka.plugins.nativelog;

import android.util.Log;
import com.getcapacitor.JSObject;
import java.lang.ref.WeakReference;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;

/**
 * Единая точка логирования для нативных плагинов Matreshka.
 *
 * Каждое сообщение пишется в Logcat и отправляется в JS, где попадает в `console`
 * рядом с логами Angular. Пока JS не слушает (страница ещё грузится или
 * перезагружается), сообщения копятся в буфере и забираются через `getBufferedLogs()`.
 */
public final class NativeLog {

    /** Сколько сообщений хранить, пока JS не подписался. Старые вытесняются новыми. */
    private static final int BUFFER_LIMIT = 200;

    private static final Object lock = new Object();
    private static final ArrayDeque<JSObject> buffer = new ArrayDeque<>();
    private static WeakReference<NativeLogPlugin> plugin = new WeakReference<>(null);

    private NativeLog() {}

    /** Записать сообщение. Можно вызывать из любого потока. */
    public static void write(String source, LogLevel level, String message) {
        Log.println(priority(level), source, message);
        deliver(source, level, message);
    }

    /** Сообщение с исключением: в Logcat уходит стек, в JS — текст ошибки. */
    public static void write(String source, LogLevel level, String message, Throwable error) {
        Log.println(priority(level), source, message + "\n" + Log.getStackTraceString(error));
        String details = error.getMessage() != null ? error.getMessage() : error.getClass().getSimpleName();
        deliver(source, level, message + ": " + details);
    }

    static void attach(NativeLogPlugin instance) {
        synchronized (lock) {
            plugin = new WeakReference<>(instance);
        }
    }

    /** Забрать накопленные сообщения и очистить буфер. */
    static List<JSObject> drainBuffer() {
        synchronized (lock) {
            List<JSObject> entries = new ArrayList<>(buffer);
            buffer.clear();
            return entries;
        }
    }

    private static void deliver(String source, LogLevel level, String message) {
        JSObject entry = new JSObject();
        entry.put("source", source);
        entry.put("level", level.code);
        entry.put("message", message);
        entry.put("time", System.currentTimeMillis());

        NativeLogPlugin target;
        boolean deliverNow;
        synchronized (lock) {
            target = plugin.get();
            // Если JS сейчас слушает — отдаём сразу, иначе откладываем в буфер.
            deliverNow = target != null && target.hasLogListeners();
            if (!deliverNow) {
                buffer.addLast(entry);
                while (buffer.size() > BUFFER_LIMIT) {
                    buffer.removeFirst();
                }
            }
        }
        if (deliverNow) {
            target.emit(entry);
        }
    }

    private static int priority(LogLevel level) {
        switch (level) {
            case DEBUG:
                return Log.DEBUG;
            case WARN:
                return Log.WARN;
            case ERROR:
                return Log.ERROR;
            default:
                return Log.INFO;
        }
    }
}

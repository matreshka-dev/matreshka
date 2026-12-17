package dev.matreshka.plugins.nativelog;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * JS-сторона нативного лога: событие `log` и метод `getBufferedLogs`.
 * Сами сообщения пишутся через {@link NativeLog#write}.
 */
@CapacitorPlugin(name = "NativeLog")
public class NativeLogPlugin extends Plugin {

    private static final String EVENT = "log";

    @Override
    public void load() {
        NativeLog.attach(this);
    }

    @PluginMethod
    public void getBufferedLogs(PluginCall call) {
        JSArray entries = new JSArray();
        for (JSObject entry : NativeLog.drainBuffer()) {
            entries.put(entry);
        }
        JSObject result = new JSObject();
        result.put("entries", entries);
        call.resolve(result);
    }

    boolean hasLogListeners() {
        return hasListeners(EVENT);
    }

    void emit(JSObject entry) {
        notifyListeners(EVENT, entry);
    }
}

package dev.matreshka.plugins.clientupdate;

import android.util.Log;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ClientUpdate")
public class ClientUpdatePlugin extends Plugin {

    private static final String TAG = "ClientUpdate";

    @Override
    public void load() {
        Log.i(TAG, "plugin load");
    }

    @PluginMethod
    public void updateToProtocolVersion(PluginCall call) {
        String protocolVersion = call.getString("protocolVersion");
        if (protocolVersion == null || protocolVersion.isEmpty()) {
            Log.e(TAG, "reject: missing protocolVersion");
            call.reject("protocolVersion is required");
            return;
        }

        Log.i(TAG, "JS → native updateToProtocolVersion(" + protocolVersion + ")");
        new Thread(
            () -> {
                try {
                    new ClientUpdateRunner(getBridge(), getContext()).updateToProtocolVersion(
                        protocolVersion
                    );
                    Log.i(TAG, "native finished successfully → resolve");
                    // После setServerBasePath WebView перезагружается; resolve на всякий случай.
                    getBridge().executeOnMainThread(call::resolve);
                } catch (Exception error) {
                    String message =
                        error.getMessage() != null ? error.getMessage() : "ClientUpdate failed";
                    Log.e(TAG, "native failed → reject: " + message, error);
                    call.reject(message);
                }
            },
            "matreshka-client-update"
        )
            .start();
    }
}

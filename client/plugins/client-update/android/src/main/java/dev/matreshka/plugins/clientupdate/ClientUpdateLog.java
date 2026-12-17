package dev.matreshka.plugins.clientupdate;

import dev.matreshka.plugins.nativelog.LogLevel;
import dev.matreshka.plugins.nativelog.NativeLog;

/** Короткие обёртки над NativeLog с источником `ClientUpdate`. */
final class ClientUpdateLog {

    private static final String SOURCE = "ClientUpdate";

    private ClientUpdateLog() {}

    static void info(String message) {
        NativeLog.write(SOURCE, LogLevel.INFO, message);
    }

    static void warn(String message) {
        NativeLog.write(SOURCE, LogLevel.WARN, message);
    }

    static void error(String message, Throwable error) {
        NativeLog.write(SOURCE, LogLevel.ERROR, message, error);
    }
}

package dev.matreshka.plugins.nativelog;

/** Уровень важности сообщения. Строки совпадают с `LogLevel` в TS и Swift. */
public enum LogLevel {
    DEBUG("DEBUG"),
    INFO("INFO"),
    WARN("WARN"),
    ERROR("ERROR");

    public final String code;

    LogLevel(String code) {
        this.code = code;
    }
}

import type { PluginListenerHandle } from '@capacitor/core';
/** Уровень важности сообщения. Одинаковые строки в TS, Swift и Java. */
export declare enum LogLevel {
    Debug = "DEBUG",
    Info = "INFO",
    Warn = "WARN",
    Error = "ERROR"
}
/** Одна запись нативного лога. */
export interface NativeLogEntry {
    /** Кто написал сообщение, например `ClientUpdate`. */
    source: string;
    level: LogLevel;
    message: string;
    /** Время записи, миллисекунды с 1970-01-01 (как `Date.now()`). */
    time: number;
}
export interface GetBufferedLogsResult {
    entries: NativeLogEntry[];
}
export interface NativeLogPlugin {
    /**
     * Отдаёт сообщения, накопленные, пока JS не слушал событие `log`
     * (холодный старт, перезагрузка страницы), и очищает буфер.
     */
    getBufferedLogs(): Promise<GetBufferedLogsResult>;
    /** Новые сообщения нативного кода в реальном времени. */
    addListener(eventName: 'log', listener: (entry: NativeLogEntry) => void): Promise<PluginListenerHandle>;
}

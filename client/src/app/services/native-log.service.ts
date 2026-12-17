import { Injectable } from '@angular/core';
import {
  LogLevel,
  NativeLog,
  type NativeLogEntry,
} from '@matreshka/capacitor-native-log';

/**
 * Выводит логи нативных плагинов в JS-консоль, чтобы нативные и JS-сообщения
 * шли одним потоком (их видно в инструментах отладки WebView).
 */
@Injectable({
  providedIn: 'root',
})
export class NativeLogService {
  private started = false;

  async start(): Promise<void> {
    if (this.started) {
      return;
    }
    this.started = true;
    // Сначала подписываемся, потом забираем буфер — так ничего не потеряется.
    await NativeLog.addListener('log', (entry) => this.print(entry));
    const { entries } = await NativeLog.getBufferedLogs();
    entries.forEach((entry) => this.print(entry));
  }

  private print(entry: NativeLogEntry): void {
    const time = new Date(entry.time).toISOString().slice(11, 23);
    const text = `[${entry.source}:native] ${time} ${entry.message}`;
    switch (entry.level) {
      case LogLevel.Error:
        console.error(text);
        break;
      case LogLevel.Warn:
        console.warn(text);
        break;
      case LogLevel.Debug:
        console.debug(text);
        break;
      default:
        console.log(text);
    }
  }
}

import Capacitor
import Foundation

/// Уровень важности сообщения. Строки совпадают с `LogLevel` в TS и Java.
public enum LogLevel: String {
  case debug = "DEBUG"
  case info = "INFO"
  case warn = "WARN"
  case error = "ERROR"
}

/// Единая точка логирования для нативных плагинов Matreshka.
///
/// Каждое сообщение пишется в системный лог Xcode и отправляется в JS,
/// где попадает в `console` рядом с логами Angular. Пока JS не слушает
/// (страница ещё грузится или перезагружается), сообщения копятся в буфере
/// и забираются через `getBufferedLogs()`.
public enum NativeLog {
  /// Сколько сообщений хранить, пока JS не подписался. Старые вытесняются новыми.
  private static let bufferLimit = 200

  private static let lock = NSLock()
  private static var buffer: [[String: Any]] = []
  private static weak var plugin: NativeLogPlugin?

  /// Записать сообщение. Можно вызывать из любого потока.
  public static func write(source: String, level: LogLevel, message: String) {
    CAPLog.print("⚡️  [\(source)] \(level.rawValue) \(message)")

    let entry: [String: Any] = [
      "source": source,
      "level": level.rawValue,
      "message": message,
      "time": Int64(Date().timeIntervalSince1970 * 1000),
    ]

    lock.lock()
    let target = plugin
    // Если JS сейчас слушает — отдаём сразу, иначе откладываем в буфер.
    let deliverNow = target?.hasListeners("log") ?? false
    if !deliverNow {
      buffer.append(entry)
      if buffer.count > bufferLimit {
        buffer.removeFirst(buffer.count - bufferLimit)
      }
    }
    lock.unlock()

    if deliverNow {
      target?.notifyListeners("log", data: entry)
    }
  }

  static func attach(_ plugin: NativeLogPlugin) {
    lock.lock()
    self.plugin = plugin
    lock.unlock()
  }

  /// Забрать накопленные сообщения и очистить буфер.
  static func drainBuffer() -> [[String: Any]] {
    lock.lock()
    defer { lock.unlock() }
    let entries = buffer
    buffer.removeAll()
    return entries
  }
}

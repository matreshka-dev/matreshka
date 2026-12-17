import NativeLogPlugin

/// Короткие обёртки над NativeLog с источником `ClientUpdate`.
enum ClientUpdateLog {
  private static let source = "ClientUpdate"

  static func info(_ message: String) {
    NativeLog.write(source: source, level: .info, message: message)
  }

  static func warn(_ message: String) {
    NativeLog.write(source: source, level: .warn, message: message)
  }

  static func error(_ message: String) {
    NativeLog.write(source: source, level: .error, message: message)
  }
}

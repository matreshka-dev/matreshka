import Capacitor
import Foundation

/// Где лежат скачанные бандлы («снимки») и какой из них основной.
///
/// - Снимки: `Library/NoCloud/ionic_built_snapshots/client-ios-<версия>/`.
///   Это место задано Capacitor: при старте он ищет основной снимок именно там.
/// - Основной снимок — тот, путь к которому сохранён в `KeyValueStore` Capacitor
///   (ключ `serverBasePath`). Capacitor сам открывает его при старте.
/// - «Ожидающий» снимок — скачан и должен включиться при следующем холодном старте.
enum SnapshotStore {
  static let snapshotPrefix = "client-ios-"
  static let tmpSuffix = ".tmp"
  private static let capacitorKey = "serverBasePath"
  private static let pendingKey = "MatreshkaClientUpdate.pendingPath"

  static func root() throws -> URL {
    let library = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0]
    let root = library
      .appendingPathComponent("NoCloud", isDirectory: true)
      .appendingPathComponent("ionic_built_snapshots", isDirectory: true)
    do {
      try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
    } catch {
      throw ClientUpdateError(.storage, "cannot create \(root.path): \(error.localizedDescription)")
    }
    return root
  }

  static func snapshotDir(version: String) throws -> URL {
    try root().appendingPathComponent(snapshotPrefix + version, isDirectory: true)
  }

  static func isSnapshot(_ path: String) -> Bool {
    guard let root = try? root() else { return false }
    return URL(fileURLWithPath: path).standardizedFileURL.path
      .hasPrefix(root.standardizedFileURL.path + "/")
  }

  // MARK: основной снимок (настройки Capacitor)

  static var persistedPath: String? {
    get { KeyValueStore.standard[capacitorKey, as: String.self] }
    set { KeyValueStore.standard[capacitorKey] = newValue }
  }

  // MARK: ожидающий снимок

  static var pendingPath: String? {
    get { UserDefaults.standard.string(forKey: pendingKey) }
    set { UserDefaults.standard.set(newValue, forKey: pendingKey) }
  }

  /// Удаляет все снимки, кроме перечисленных, и недокачанные `.tmp` (если не `keepTmp`).
  static func removeAll(except keepPaths: Set<String>, keepTmp: Bool) {
    guard let root = try? root(),
      let children = try? FileManager.default.contentsOfDirectory(
        at: root, includingPropertiesForKeys: nil)
    else { return }
    let keep = Set(keepPaths.map { URL(fileURLWithPath: $0).lastPathComponent })
    for child in children {
      let name = child.lastPathComponent
      if keep.contains(name) || (keepTmp && name.hasSuffix(tmpSuffix)) { continue }
      ClientUpdateLog.info("remove snapshot \(name)")
      try? FileManager.default.removeItem(at: child)
    }
  }
}

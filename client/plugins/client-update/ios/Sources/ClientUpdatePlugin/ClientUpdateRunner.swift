import Foundation
import Capacitor

enum ClientUpdateError: Error, LocalizedError {
  case missingProtocolVersion
  case npmResolveFailed(String)
  case missingTarball
  case downloadFailed(String)
  case configMissing
  case bridgeUnavailable

  var errorDescription: String? {
    switch self {
    case .missingProtocolVersion:
      return "protocolVersion is required"
    case .npmResolveFailed(let detail):
      return "npm resolve failed: \(detail)"
    case .missingTarball:
      return "npm package metadata missing version/tarball"
    case .downloadFailed(let detail):
      return "download failed: \(detail)"
    case .configMissing:
      return "assets/config.json not found in current web root"
    case .bridgeUnavailable:
      return "Capacitor bridge / view controller unavailable"
    }
  }
}

final class ClientUpdateRunner {
  private let packageName = "@matreshka/client-ios"
  private let initialRetryNs: UInt64 = 2_000_000_000
  private let maxRetryNs: UInt64 = 60_000_000_000

  weak var bridge: CAPBridgeProtocol?

  private func log(_ message: String) {
    CAPLog.print("⚡️  [ClientUpdate] \(message)")
  }

  func updateToProtocolVersion(_ protocolVersion: String) async throws {
    var delay = initialRetryNs
    var attempt = 1
    while true {
      do {
        log("attempt #\(attempt) start (protocolVersion=\(protocolVersion))")
        try await updateOnce(protocolVersion: protocolVersion)
        log("attempt #\(attempt) succeeded")
        return
      } catch {
        log("attempt #\(attempt) failed: \(error.localizedDescription); retry in \(delay / 1_000_000_000)s")
        try await Task.sleep(nanoseconds: delay)
        delay = min(delay * 2, maxRetryNs)
        attempt += 1
      }
    }
  }

  private func updateOnce(protocolVersion: String) async throws {
    log("resolve npm package \(packageName) @ client-bff-protocol-\(protocolVersion)")
    let meta = try await resolvePackage(protocolVersion: protocolVersion)
    log("resolved \(packageName)@\(meta.version); tarball=\(meta.tarballUrl.absoluteString)")

    log("read current assets/config.json from web root")
    let configJson = try readCurrentConfigJson()
    log("config.json preserved (\(configJson.utf8.count) bytes)")

    let snapshotName = "client-ios-\(meta.version)"
    let snapshotDir = try snapshotsRoot().appendingPathComponent(snapshotName, isDirectory: true)
    log("snapshot dir: \(snapshotDir.path)")

    try await downloadAndExtract(tarballUrl: meta.tarballUrl, into: snapshotDir)

    let configURL = snapshotDir.appendingPathComponent("assets/config.json")
    try FileManager.default.createDirectory(
      at: configURL.deletingLastPathComponent(),
      withIntermediateDirectories: true
    )
    try configJson.write(to: configURL, atomically: true, encoding: .utf8)
    log("wrote preserved config.json → \(configURL.path)")

    try await applyServerBasePath(snapshotDir)
    try removeOtherSnapshots(keeping: snapshotDir)
  }

  private struct PackageMeta {
    let version: String
    let tarballUrl: URL
  }

  private func resolvePackage(protocolVersion: String) async throws -> PackageMeta {
    let encoded = packageName
      .replacingOccurrences(of: "@", with: "%40")
      .replacingOccurrences(of: "/", with: "%2f")
    let tag = "client-bff-protocol-\(protocolVersion)"
    guard let url = URL(string: "https://registry.npmjs.org/\(encoded)/\(tag)") else {
      throw ClientUpdateError.npmResolveFailed("bad url")
    }

    log("GET \(url.absoluteString)")
    let (data, response) = try await URLSession.shared.data(from: url)
    guard let http = response as? HTTPURLResponse else {
      throw ClientUpdateError.npmResolveFailed("non-http response")
    }
    log("npm resolve HTTP \(http.statusCode), body \(data.count) bytes")
    guard (200..<300).contains(http.statusCode) else {
      throw ClientUpdateError.npmResolveFailed("HTTP \(http.statusCode)")
    }

    guard
      let json = try JSONSerialization.jsonObject(with: data) as? [String: Any],
      let version = json["version"] as? String,
      let dist = json["dist"] as? [String: Any],
      let tarball = dist["tarball"] as? String,
      let tarballUrl = URL(string: tarball)
    else {
      throw ClientUpdateError.missingTarball
    }

    return PackageMeta(version: version, tarballUrl: tarballUrl)
  }

  private func readCurrentConfigJson() throws -> String {
    guard let bridge else { throw ClientUpdateError.bridgeUnavailable }
    let root = bridge.config.appLocation
    let configURL = root.appendingPathComponent("assets/config.json")
    log("web root=\(root.path); config path=\(configURL.path)")
    guard FileManager.default.fileExists(atPath: configURL.path) else {
      throw ClientUpdateError.configMissing
    }
    return try String(contentsOf: configURL, encoding: .utf8)
  }

  private func snapshotsRoot() throws -> URL {
    let library = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask).first!
    let root = library
      .appendingPathComponent("NoCloud", isDirectory: true)
      .appendingPathComponent("ionic_built_snapshots", isDirectory: true)
    try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
    return root
  }

  /// После успешного switch оставляет только активный snapshot.
  private func removeOtherSnapshots(keeping keep: URL) throws {
    let root = try snapshotsRoot()
    let keepName = keep.lastPathComponent
    let children = try FileManager.default.contentsOfDirectory(
      at: root,
      includingPropertiesForKeys: [.isDirectoryKey],
      options: [.skipsHiddenFiles]
    )
    for child in children {
      guard child.lastPathComponent != keepName else { continue }
      log("remove unused snapshot \(child.path)")
      try FileManager.default.removeItem(at: child)
    }
  }

  private func downloadAndExtract(tarballUrl: URL, into snapshotDir: URL) async throws {
    log("download tarball \(tarballUrl.absoluteString)")
    let (tmpUrl, response) = try await URLSession.shared.download(from: tarballUrl)
    guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
      let code = (response as? HTTPURLResponse)?.statusCode ?? -1
      throw ClientUpdateError.downloadFailed("HTTP \(code)")
    }
    log("download HTTP \(http.statusCode); tmp=\(tmpUrl.path)")

    let gzipped = try Data(contentsOf: tmpUrl)
    try? FileManager.default.removeItem(at: tmpUrl)
    log("gunzip \(gzipped.count) bytes")
    let tar = try Gzip.gunzip(gzipped)
    log("untar \(tar.count) bytes")
    let entries = Tar.untar(tar)
    log("tar entries: \(entries.count)")

    if FileManager.default.fileExists(atPath: snapshotDir.path) {
      log("remove existing snapshot \(snapshotDir.path)")
      try FileManager.default.removeItem(at: snapshotDir)
    }
    try FileManager.default.createDirectory(at: snapshotDir, withIntermediateDirectories: true)

    var filesWritten = 0
    var dirsCreated = 0
    for entry in entries {
      guard let relative = stripPackagePrefix(entry.path) else { continue }
      if relative == "assets/config.json" {
        log("skip package config.json (will write preserved)")
        continue
      }

      let target = snapshotDir.appendingPathComponent(relative)
      if entry.isDirectory {
        try FileManager.default.createDirectory(at: target, withIntermediateDirectories: true)
        dirsCreated += 1
        continue
      }
      try FileManager.default.createDirectory(
        at: target.deletingLastPathComponent(),
        withIntermediateDirectories: true
      )
      try entry.data.write(to: target, options: .atomic)
      filesWritten += 1
    }
    log("extract done: files=\(filesWritten) dirs=\(dirsCreated) → \(snapshotDir.path)")
  }

  private func stripPackagePrefix(_ path: String) -> String? {
    var normalized = path
    if normalized.hasPrefix("./") {
      normalized = String(normalized.dropFirst(2))
    }
    guard normalized == "package" || normalized.hasPrefix("package/") else {
      return nil
    }
    let rest = String(normalized.dropFirst("package".count))
    if rest.hasPrefix("/") {
      return String(rest.dropFirst())
    }
    return rest.isEmpty ? nil : rest
  }

  @MainActor
  private func applyServerBasePath(_ snapshotDir: URL) throws {
    guard let bridge,
          let viewController = bridge.viewController as? CAPBridgeViewController
    else {
      throw ClientUpdateError.bridgeUnavailable
    }

    let path = snapshotDir.path
    guard FileManager.default.fileExists(atPath: path) else {
      throw ClientUpdateError.downloadFailed("snapshot missing at \(path)")
    }

    log("setServerBasePath \(path)")
    viewController.setServerBasePath(path: path)
    let applied = viewController.getServerBasePath()
    log("getServerBasePath → \(applied)")
    guard applied.hasSuffix(snapshotDir.lastPathComponent) else {
      throw ClientUpdateError.downloadFailed(
        "setServerBasePath did not apply (got \(applied))"
      )
    }
    KeyValueStore.standard["serverBasePath"] = path
    log("persistServerBasePath saved; reload WebView")
    bridge.webView?.reload()
  }
}

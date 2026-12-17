import CryptoKit
import Foundation
import Network

/// Скачивание новой версии клиента из npm.
///
/// Шаги одной попытки:
/// 1. Спрашиваем у npm, какая версия `@matreshka/client-ios` стоит под
///    dist-tag `client-bff-protocol-<версия протокола>`.
/// 2. Если это та же версия, что уже запущена, — обновлять нечего.
/// 3. Скачиваем архив .tgz и сверяем его sha512 с хэшем, который опубликовал npm.
/// 4. Распаковываем во временную папку, кладём туда текущий `assets/config.json`
///    и одним переименованием превращаем её в готовый снимок.
///
/// Критичное обновление повторяется, пока не получится: пауза растёт от 2 до 60
/// секунд, а при смене сети (Wi‑Fi, мобильная сеть, VPN) попытка делается сразу.
/// Мягкое обновление делает одну попытку.
/// Изменяемое состояние меняется только под `lock`, поэтому объект можно делить между потоками.
final class ClientUpdateRunner: @unchecked Sendable {
  enum Status: String {
    case ready = "READY"
    case noUpdate = "NO_UPDATE"
  }

  typealias Completion = (Result<(Status, String), ClientUpdateError>) -> Void
  typealias EventSink = ([String: Any]) -> Void

  private static let packageName = "@matreshka/client-ios"
  private static let initialRetry: TimeInterval = 2
  private static let maxRetry: TimeInterval = 60

  private let registryUrl: String
  private let currentConfigURL: () -> URL?
  private let emit: EventSink
  private let session: URLSession

  private let lock = NSLock()
  /// Текущее скачивание; `nil`, если ничего не идёт.
  private var active: Job?
  /// Снимок, который скачан в этом запуске приложения и ещё не применён.
  private var downloadedSnapshot: URL?
  /// Ожидание перед повтором; его можно прервать при смене сети.
  private var retryWait: (id: Int, continuation: CheckedContinuation<Void, Never>)?
  private var retryWaitId = 0

  private final class Job {
    let protocolVersion: String
    let currentVersion: String
    var critical: Bool
    var completions: [Completion] = []

    init(protocolVersion: String, currentVersion: String, critical: Bool) {
      self.protocolVersion = protocolVersion
      self.currentVersion = currentVersion
      self.critical = critical
    }
  }

  init(registryUrl: String, currentConfigURL: @escaping () -> URL?, emit: @escaping EventSink) {
    var url = registryUrl
    while url.hasSuffix("/") { url.removeLast() }
    self.registryUrl = url
    self.currentConfigURL = currentConfigURL
    self.emit = emit
    let config = URLSessionConfiguration.ephemeral
    config.timeoutIntervalForRequest = 30
    config.timeoutIntervalForResource = 120
    self.session = URLSession(configuration: config)
  }

  var downloaded: URL? {
    lock.withLock { downloadedSnapshot }
  }

  var isBusy: Bool {
    lock.withLock { active != nil }
  }

  /// Запускает скачивание. Если оно уже идёт, новый вызов просто ждёт его результата;
  /// критичный вызов при этом переводит идущее скачивание в режим «до победного».
  func download(
    protocolVersion: String, currentVersion: String, critical: Bool,
    completion: @escaping Completion
  ) {
    let job: Job? = lock.withLock {
      if let active {
        active.completions.append(completion)
        if critical { active.critical = true }
        return nil
      }
      let job = Job(
        protocolVersion: protocolVersion, currentVersion: currentVersion, critical: critical)
      job.completions.append(completion)
      active = job
      return job
    }
    guard let job else {
      ClientUpdateLog.info("download already running — joining it (critical=\(critical))")
      return
    }
    // Фоновый приоритет: скачивание не должно отнимать ресурсы у запуска приложения.
    Task.detached(priority: .background) { [self] in
      await run(job)
    }
  }

  private func run(_ job: Job) async {
    var delay = Self.initialRetry
    var monitor: NWPathMonitor?
    defer { monitor?.cancel() }

    for attempt in 1... {
      let critical = lock.withLock { job.critical }
      ClientUpdateLog.info(
        "attempt #\(attempt) protocol=\(job.protocolVersion) critical=\(critical)")
      do {
        if let snapshot = try await downloadOnce(job) {
          finish(job, .success((.ready, versionOf(snapshot))))
        } else {
          finish(job, .success((.noUpdate, job.currentVersion)))
        }
        return
      } catch {
        let failure =
          error as? ClientUpdateError ?? ClientUpdateError(.unknown, error.localizedDescription)
        let retry = lock.withLock { job.critical }
        ClientUpdateLog.warn(
          "attempt #\(attempt) failed [\(failure.code.rawValue)] \(failure.message)"
            + (retry ? "; retry in \(Int(delay))s or on network change" : "; giving up"))
        emit([
          "type": "VERSION_INSTALLATION_FAILED",
          "errorCode": failure.code.rawValue,
          "errorMessage": failure.message,
          "fatal": !retry,
          "attempt": attempt,
        ])
        guard retry else {
          finish(job, .failure(failure))
          return
        }
        if monitor == nil { monitor = startNetworkMonitor() }
        await waitBeforeRetry(seconds: delay)
        delay = min(delay * 2, Self.maxRetry)
      }
    }
  }

  private func finish(_ job: Job, _ result: Result<(Status, String), ClientUpdateError>) {
    let completions = lock.withLock {
      active = nil
      return job.completions
    }
    completions.forEach { $0(result) }
  }

  /// Одна попытка. Возвращает готовый снимок или `nil`, если обновлять нечего.
  private func downloadOnce(_ job: Job) async throws -> URL? {
    let meta = try await resolvePackage(protocolVersion: job.protocolVersion)
    ClientUpdateLog.info(
      "npm: \(Self.packageName)@\(meta.version) for protocol \(job.protocolVersion)")

    if meta.version == job.currentVersion {
      ClientUpdateLog.info("running version is already the latest")
      emit(["type": "NO_UPDATE", "version": meta.version])
      return nil
    }

    let snapshot = try SnapshotStore.snapshotDir(version: meta.version)
    if FileManager.default.fileExists(atPath: snapshot.path) {
      // Папка появляется только после полной распаковки (см. moveItem ниже), значит, она целая.
      ClientUpdateLog.info("snapshot \(snapshot.lastPathComponent) already downloaded")
      setDownloaded(snapshot)
      emit(["type": "VERSION_READY", "version": meta.version])
      return snapshot
    }

    emit(["type": "VERSION_DETECTED", "version": meta.version])

    let configJson = try readCurrentConfigJson()
    let tgz = try await httpGet(meta.tarballUrl, httpErrorCode: .downloadHttp)
    ClientUpdateLog.info("downloaded \(tgz.count) bytes")
    try verifyIntegrity(tgz, meta.integrity)

    let tar = try Gzip.gunzip(tgz)
    let fm = FileManager.default
    let tmp = try SnapshotStore.root().appendingPathComponent(
      snapshot.lastPathComponent + SnapshotStore.tmpSuffix, isDirectory: true)
    try? fm.removeItem(at: tmp)
    do {
      try storage { try fm.createDirectory(at: tmp, withIntermediateDirectories: true) }
      try extract(tar, into: tmp)
      // config.json не публикуется в npm: переносим текущий, чтобы новый бандл знал адрес BFF.
      try write(configJson, to: tmp.appendingPathComponent("assets/config.json"))
      guard fm.fileExists(atPath: tmp.appendingPathComponent("index.html").path) else {
        throw ClientUpdateError(.corruptArchive, "index.html not found in package")
      }
      try storage { try fm.moveItem(at: tmp, to: snapshot) }
    } catch {
      try? fm.removeItem(at: tmp)
      throw error
    }

    ClientUpdateLog.info("snapshot ready: \(snapshot.lastPathComponent)")
    setDownloaded(snapshot)
    emit(["type": "VERSION_READY", "version": meta.version])
    return snapshot
  }

  // MARK: npm

  private struct PackageMeta {
    let version: String
    let tarballUrl: URL
    let integrity: String
  }

  private func resolvePackage(protocolVersion: String) async throws -> PackageMeta {
    let encodedName = Self.packageName
      .replacingOccurrences(of: "@", with: "%40")
      .replacingOccurrences(of: "/", with: "%2f")
    guard
      let url = URL(string: "\(registryUrl)/\(encodedName)/client-bff-protocol-\(protocolVersion)")
    else {
      throw ClientUpdateError(.invalidArgument, "bad registry url")
    }
    let body = try await httpGet(url, httpErrorCode: .registryHttp)
    guard
      let json = try? JSONSerialization.jsonObject(with: body) as? [String: Any],
      let version = json["version"] as? String, !version.isEmpty,
      let dist = json["dist"] as? [String: Any],
      let tarball = dist["tarball"] as? String, let tarballUrl = URL(string: tarball),
      let integrity = dist["integrity"] as? String, !integrity.isEmpty
    else {
      throw ClientUpdateError(.invalidMetadata, "bad npm metadata")
    }
    return PackageMeta(version: version, tarballUrl: tarballUrl, integrity: integrity)
  }

  /// GET-запрос целиком в память.
  /// 404 при запросе к реестру означает, что под эту версию протокола клиент не опубликован.
  private func httpGet(_ url: URL, httpErrorCode: ClientUpdateErrorCode) async throws -> Data {
    ClientUpdateLog.info("GET \(url.absoluteString)")
    let data: Data
    let response: URLResponse
    do {
      (data, response) = try await session.data(from: url)
    } catch {
      throw ClientUpdateError(.network, "network error: \(error.localizedDescription)")
    }
    let status = (response as? HTTPURLResponse)?.statusCode ?? -1
    if status == 404 && httpErrorCode == .registryHttp {
      throw ClientUpdateError(.tagNotFound, "dist-tag not found (HTTP 404)")
    }
    guard (200..<300).contains(status) else {
      throw ClientUpdateError(httpErrorCode, "HTTP \(status) for \(url.absoluteString)")
    }
    return data
  }

  /// Сверяет архив с хэшем из npm (`sha512-<base64>`), чтобы не поставить повреждённый файл.
  private func verifyIntegrity(_ data: Data, _ integrity: String) throws {
    // Поле может содержать несколько хэшей через пробел — берём sha512.
    guard
      let expected = integrity.split(separator: " ")
        .first(where: { $0.hasPrefix("sha512-") })?
        .dropFirst("sha512-".count)
    else {
      throw ClientUpdateError(.invalidMetadata, "no sha512 in integrity: \(integrity)")
    }
    let actual = Data(SHA512.hash(data: data)).base64EncodedString()
    guard actual == expected else {
      throw ClientUpdateError(.integrityMismatch, "sha512 mismatch")
    }
  }

  // MARK: распаковка

  /// Файлы пакета лежат в архиве под `package/` — эту часть пути срезаем.
  private func extract(_ tar: Data, into root: URL) throws {
    var files = 0
    let fm = FileManager.default
    try Tar.read(tar) { path, data in
      var relative = path.hasPrefix("./") ? String(path.dropFirst(2)) : path
      guard relative.hasPrefix("package/") else { return }
      relative = String(relative.dropFirst("package/".count))
      guard !relative.isEmpty, relative != "assets/config.json" else { return }

      let target = try Tar.safeTarget(root: root, relative: relative)
      guard let data else {
        try storage { try fm.createDirectory(at: target, withIntermediateDirectories: true) }
        return
      }
      try storage {
        try fm.createDirectory(
          at: target.deletingLastPathComponent(), withIntermediateDirectories: true)
        try data.write(to: target)
      }
      files += 1
    }
    ClientUpdateLog.info("extracted \(files) files")
  }

  // MARK: config.json

  /// Текущий `assets/config.json` из открытого сейчас бандла (снимка или встроенного).
  private func readCurrentConfigJson() throws -> String {
    guard let url = currentConfigURL(),
      let text = try? String(contentsOf: url, encoding: .utf8)
    else {
      throw ClientUpdateError(.configMissing, "assets/config.json not found")
    }
    return text
  }

  private func write(_ text: String, to url: URL) throws {
    try storage {
      try FileManager.default.createDirectory(
        at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
      try text.write(to: url, atomically: true, encoding: .utf8)
    }
  }

  // MARK: ожидание повтора и сеть

  /// Ждёт `seconds` или до смены сети — что наступит раньше.
  private func waitBeforeRetry(seconds: TimeInterval) async {
    await withCheckedContinuation { (continuation: CheckedContinuation<Void, Never>) in
      let id: Int = lock.withLock {
        retryWaitId += 1
        retryWait = (retryWaitId, continuation)
        return retryWaitId
      }
      DispatchQueue.global().asyncAfter(deadline: .now() + seconds) { [weak self] in
        self?.endRetryWait(id: id, networkChanged: false)
      }
    }
  }

  private func endRetryWait(id: Int?, networkChanged: Bool) {
    let continuation: CheckedContinuation<Void, Never>? = lock.withLock {
      guard let wait = retryWait, id == nil || wait.id == id else { return nil }
      retryWait = nil
      return wait.continuation
    }
    guard let continuation else { return }
    if networkChanged { ClientUpdateLog.info("network changed — retrying now") }
    continuation.resume()
  }

  /// Будим повтор только при настоящей смене подключения: появилась сеть,
  /// сменился набор интерфейсов (Wi‑Fi ↔ сотовая) или включился/выключился VPN.
  private func startNetworkMonitor() -> NWPathMonitor {
    let monitor = NWPathMonitor()
    var lastSignature: String?
    monitor.pathUpdateHandler = { [weak self] path in
      let signature =
        "\(path.status)|" + path.availableInterfaces.map { "\($0.type):\($0.name)" }.joined(separator: ",")
      defer { lastSignature = signature }
      // Первое уведомление описывает текущую сеть — это не смена.
      guard let previous = lastSignature, previous != signature, path.status == .satisfied else {
        return
      }
      self?.endRetryWait(id: nil, networkChanged: true)
    }
    monitor.start(queue: DispatchQueue(label: "matreshka.client-update.network"))
    return monitor
  }

  // MARK: утилиты

  private func setDownloaded(_ snapshot: URL) {
    lock.withLock { downloadedSnapshot = snapshot }
  }

  private func versionOf(_ snapshot: URL) -> String {
    String(snapshot.lastPathComponent.dropFirst(SnapshotStore.snapshotPrefix.count))
  }

  /// Любая ошибка файловой системы — код `STORAGE`.
  private func storage(_ body: () throws -> Void) throws {
    do {
      try body()
    } catch let error as ClientUpdateError {
      throw error
    } catch {
      throw ClientUpdateError(.storage, error.localizedDescription)
    }
  }
}

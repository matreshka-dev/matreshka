import Capacitor
import Foundation

/// Обновление клиента «по воздуху».
///
/// Жизнь скачанного бандла:
/// - скачан — лежит на диске, но не используется;
/// - ожидающий — включится при следующем холодном старте (`applyOnNextLaunch`);
/// - временный — уже открыт в WebView, но путь к нему не сохранён: если приложение
///   упадёт или закроется до `markReady`, следующий запуск будет со старым бандлом;
/// - основной — JS подтвердил через `markReady`, что бандл получил settings от BFF.
///   Только теперь путь сохраняется, а остальные снимки удаляются.
@objc(ClientUpdatePlugin)
public class ClientUpdatePlugin: CAPPlugin, CAPBridgedPlugin {
  public let identifier = "ClientUpdatePlugin"
  public let jsName = "ClientUpdate"
  public let pluginMethods: [CAPPluginMethod] = [
    CAPPluginMethod(name: "download", returnType: CAPPluginReturnPromise),
    CAPPluginMethod(name: "applyNow", returnType: CAPPluginReturnPromise),
    CAPPluginMethod(name: "applyOnNextLaunch", returnType: CAPPluginReturnPromise),
    CAPPluginMethod(name: "markReady", returnType: CAPPluginReturnPromise),
  ]

  private static let defaultRegistry = "https://registry.npmjs.org"
  private var runner: ClientUpdateRunner!

  public override func load() {
    let registryUrl = getConfig().getString("registryUrl", Self.defaultRegistry) ?? Self.defaultRegistry
    runner = ClientUpdateRunner(
      registryUrl: registryUrl,
      currentConfigURL: { [weak self] in
        self?.bridge?.config.appLocation.appendingPathComponent("assets/config.json")
      },
      emit: { [weak self] event in
        self?.notifyListeners("updateEvent", data: event)
      })
    startPendingSnapshotIfAny()
  }

  /// Если прошлый запуск отложил бандл «на следующий старт», включаем его временно.
  ///
  /// Плагины загружаются раньше, чем Capacitor читает сохранённый путь и открывает
  /// WebView. Поэтому подкладываем путь ожидающего снимка в настройки Capacitor,
  /// а сразу после старта WebView возвращаем прежнее значение. Так новый бандл
  /// открывается без лишней перезагрузки, но основным не становится.
  private func startPendingSnapshotIfAny() {
    let pending = SnapshotStore.pendingPath
    let persisted = SnapshotStore.persistedPath
    // Отметка одноразовая: если этот запуск упадёт, следующий будет со старым бандлом.
    SnapshotStore.pendingPath = nil

    guard let pending, FileManager.default.fileExists(atPath: pending) else {
      // Чистим после старта WebView: только тогда известен открытый бандл.
      DispatchQueue.main.async { [weak self] in self?.cleanupInBackground() }
      return
    }
    ClientUpdateLog.info(
      "start pending snapshot temporarily: \(URL(fileURLWithPath: pending).lastPathComponent)")
    SnapshotStore.persistedPath = pending
    DispatchQueue.main.async { [weak self] in
      // Capacitor сбрасывает путь при установке новой версии приложения из стора —
      // тогда старый ожидающий бандл не нужен и возвращать нечего.
      if SnapshotStore.persistedPath == pending {
        SnapshotStore.persistedPath = persisted
      } else {
        ClientUpdateLog.info("new app binary — pending snapshot dropped")
      }
      self?.cleanupInBackground()
    }
  }

  @objc func download(_ call: CAPPluginCall) {
    guard let protocolVersion = call.getString("protocolVersion"), !protocolVersion.isEmpty,
      let currentVersion = call.getString("currentClientVersion"), !currentVersion.isEmpty
    else {
      reject(call, ClientUpdateError(.invalidArgument, "protocolVersion and currentClientVersion are required"))
      return
    }
    runner.download(
      protocolVersion: protocolVersion,
      currentVersion: currentVersion,
      critical: call.getBool("critical") ?? false
    ) { [weak self] result in
      switch result {
      case .success(let (status, version)):
        call.resolve(["status": status.rawValue, "version": version])
      case .failure(let error):
        self?.reject(call, error)
      }
    }
  }

  /// Открыть скачанный бандл прямо сейчас (временно, до `markReady`).
  @objc func applyNow(_ call: CAPPluginCall) {
    guard let snapshot = runner.downloaded else {
      reject(call, ClientUpdateError(.nothingToApply, "no downloaded snapshot"))
      return
    }
    guard let viewController = bridge?.viewController as? CAPBridgeViewController else {
      reject(call, ClientUpdateError(.applyFailed, "Capacitor view controller unavailable"))
      return
    }
    ClientUpdateLog.info("apply now (temporary): \(snapshot.lastPathComponent)")
    // Ответ отправляем до перезагрузки: после неё отвечать будет некому.
    call.resolve()
    DispatchQueue.main.async {
      // setServerBasePath сам перезагружает WebView, отдельный reload не нужен.
      viewController.setServerBasePath(path: snapshot.path)
    }
  }

  /// Включить скачанный бандл при следующем холодном старте (тоже временно).
  @objc func applyOnNextLaunch(_ call: CAPPluginCall) {
    guard let snapshot = runner.downloaded else {
      reject(call, ClientUpdateError(.nothingToApply, "no downloaded snapshot"))
      return
    }
    ClientUpdateLog.info("apply on next launch: \(snapshot.lastPathComponent)")
    SnapshotStore.pendingPath = snapshot.path
    call.resolve()
  }

  /// Текущий бандл рабочий: делаем его основным и удаляем остальные снимки.
  @objc func markReady(_ call: CAPPluginCall) {
    if let current = currentBundlePath(), SnapshotStore.isSnapshot(current),
      current != SnapshotStore.persistedPath
    {
      ClientUpdateLog.info(
        "mark ready: \(URL(fileURLWithPath: current).lastPathComponent) is now the main bundle")
      SnapshotStore.persistedPath = current
    }
    cleanupInBackground()
    call.resolve()
  }

  /// Удаляет всё, кроме основного, открытого сейчас, ожидающего и только что скачанного снимков.
  private func cleanupInBackground() {
    var keep = Set<String>()
    [SnapshotStore.persistedPath, currentBundlePath(), SnapshotStore.pendingPath, runner.downloaded?.path]
      .compactMap { $0 }
      .forEach { keep.insert($0) }
    // Во время скачивания его временную папку `.tmp` трогать нельзя.
    let keepTmp = runner.isBusy
    DispatchQueue.global(qos: .background).async {
      SnapshotStore.removeAll(except: keep, keepTmp: keepTmp)
    }
  }

  private func currentBundlePath() -> String? {
    bridge?.config.appLocation.path
  }

  private func reject(_ call: CAPPluginCall, _ error: ClientUpdateError) {
    call.reject(error.message, error.code.rawValue)
  }
}

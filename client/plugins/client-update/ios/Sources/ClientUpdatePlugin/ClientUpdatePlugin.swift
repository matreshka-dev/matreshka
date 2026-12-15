import Foundation
import Capacitor

@objc(ClientUpdatePlugin)
public class ClientUpdatePlugin: CAPPlugin, CAPBridgedPlugin {
  public let identifier = "ClientUpdatePlugin"
  public let jsName = "ClientUpdate"
  public let pluginMethods: [CAPPluginMethod] = [
    CAPPluginMethod(name: "updateToProtocolVersion", returnType: CAPPluginReturnPromise)
  ]

  private let runner = ClientUpdateRunner()

  public override func load() {
    CAPLog.print("⚡️  [ClientUpdate] plugin load")
    runner.bridge = bridge
  }

  @objc func updateToProtocolVersion(_ call: CAPPluginCall) {
    guard let protocolVersion = call.getString("protocolVersion"),
          !protocolVersion.isEmpty
    else {
      CAPLog.print("⚡️  [ClientUpdate] reject: missing protocolVersion")
      call.reject(ClientUpdateError.missingProtocolVersion.localizedDescription)
      return
    }

    CAPLog.print("⚡️  [ClientUpdate] JS → native updateToProtocolVersion(\(protocolVersion))")
    runner.bridge = bridge
    Task {
      do {
        try await runner.updateToProtocolVersion(protocolVersion)
        CAPLog.print("⚡️  [ClientUpdate] native finished successfully → resolve")
        call.resolve()
      } catch {
        // При штатном успехе WebView reload обрывает контекст;
        // reject только если цикл прервался исключением вне retry.
        CAPLog.print("⚡️  [ClientUpdate] native failed → reject: \(error.localizedDescription)")
        call.reject(error.localizedDescription)
      }
    }
  }
}

import Capacitor
import Foundation

/// JS-сторона нативного лога: событие `log` и метод `getBufferedLogs`.
/// Сами сообщения пишутся через `NativeLog.write(...)`.
@objc(NativeLogPlugin)
public class NativeLogPlugin: CAPPlugin, CAPBridgedPlugin {
  public let identifier = "NativeLogPlugin"
  public let jsName = "NativeLog"
  public let pluginMethods: [CAPPluginMethod] = [
    CAPPluginMethod(name: "getBufferedLogs", returnType: CAPPluginReturnPromise)
  ]

  public override func load() {
    NativeLog.attach(self)
  }

  @objc func getBufferedLogs(_ call: CAPPluginCall) {
    call.resolve(["entries": NativeLog.drainBuffer()])
  }
}

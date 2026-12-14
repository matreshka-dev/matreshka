import SwiftUI
import Capacitor

// Cap 9: @main переехал из AppDelegate в SwiftUI App (UIKit entry point удалён).
@main
struct CapacitorApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

    var body: some Scene {
        WindowGroup {
            CapacitorView()
                // Полный экран WebView; insets обрабатывает System Bars / CSS env().
                .ignoresSafeArea()
                // Cap 9: URL schemes и universal links идут через SwiftUI, не через AppDelegate.
                .onOpenURL { url in
                    SceneDelegateProxy.shared.handle(openURL: url)
                }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
                    SceneDelegateProxy.shared.handle(userActivity: activity)
                }
        }
    }
}

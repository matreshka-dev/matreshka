import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        // Cap 9 удалил Main.storyboard: кастомный VC больше не подключается через storyboard.
        // MyViewController включает allowsBackForwardNavigationGestures (свайп назад).
        MyViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

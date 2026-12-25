import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        SaedViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

class SaedViewController: CAPBridgeViewController {
    // يسلّم الواجهةَ الإشعارَ الذي فتح التطبيق وهو مغلق، فتفتح أداته
    override func capacitorDidLoad() {
        guard let response = AppDelegate.openedFrom else { return }
        AppDelegate.openedFrom = nil
        bridge?.notificationRouter.localNotificationHandler?.didReceive(response: response)
    }
}

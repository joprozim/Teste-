import SwiftUI

@main
struct ZIMAdminApp: App {
    var body: some Scene {
        WindowGroup {
            AdminWebView()
                .ignoresSafeArea(edges: .bottom)
                .preferredColorScheme(.dark)
        }
    }
}

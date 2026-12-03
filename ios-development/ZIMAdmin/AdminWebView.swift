import SwiftUI
import WebKit

struct AdminWebView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = context.coordinator
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 7/255, green: 17/255, blue: 31/255, alpha: 1)
        webView.scrollView.backgroundColor = webView.backgroundColor
        webView.allowsBackForwardNavigationGestures = false
        webView.load(URLRequest(url: WorkerConfig.baseURL,
                                cachePolicy: .reloadIgnoringLocalCacheData,
                                timeoutInterval: 25))
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    final class Coordinator: NSObject, WKNavigationDelegate {
        func webView(_ webView: WKWebView,
                     decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url,
                  url.scheme == "https",
                  url.host == WorkerConfig.allowedHost else {
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }

        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            showConnectionError(in: webView)
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            showConnectionError(in: webView)
        }

        private func showConnectionError(in webView: WKWebView) {
            let page = """
            <!doctype html><html lang="pt-BR"><meta name="viewport" content="width=device-width,initial-scale=1">
            <body style="margin:0;background:#07111f;color:#eefaff;font:16px -apple-system;padding:32px">
            <h2>Não foi possível conectar</h2>
            <p style="color:#9bb8c8">Confira sua internet e tente novamente.</p>
            <button onclick="location.reload()" style="padding:13px 18px;border:0;border-radius:12px;background:#25c9f5;font-weight:700">Tentar novamente</button>
            </body></html>
            """
            webView.loadHTMLString(page, baseURL: WorkerConfig.baseURL)
        }
    }
}

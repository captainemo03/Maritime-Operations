import UIKit
import WebKit

final class OyunEkrani: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private var web: WKWebView!

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func viewDidLoad() {
        super.viewDidLoad()
        let zemin = UIColor(named: "Zemin")
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Dosyalar(), forURLScheme: "navlun")
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        // Zayıf tutulur, yoksa ekran ile web görünümü birbirini bellekte tutar
        c.userContentController.add(Aracı(self), name: "navlun")
        c.userContentController.addUserScript(WKUserScript(source: "window.NAVLUN_YEDEK=\(Yedek.oku());",
                                                           injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: view.bounds, configuration: c)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = zemin
        web.scrollView.backgroundColor = zemin
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.allowsLinkPreview = false
        view.backgroundColor = zemin
        view.addSubview(web)
        web.load(URLRequest(url: Dosyalar.kok))
    }

    // MARK: Oyundan gelen istekler

    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame, let b = m.body as? [String: Any], let is_ = b["is"] as? String else { return }
        switch is_ {
        case "yedek": if let v = b["veri"] as? String { Yedek.yaz(v) }
        case "dosya": if let ad = b["ad"] as? String, let s = b["veri"] as? String, let d = Data(base64Encoded: s) { paylas(ad, d) }
        case "yazdir": yazdir()
        default: break
        }
    }

    private func paylas(_ ad: String, _ d: Data) {
        let f = FileManager.default.temporaryDirectory.appendingPathComponent((ad as NSString).lastPathComponent)
        do { try d.write(to: f, options: .atomic) } catch { return }
        let a = UIActivityViewController(activityItems: [f], applicationActivities: nil)
        a.popoverPresentationController?.sourceView = view
        a.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        a.popoverPresentationController?.permittedArrowDirections = []
        a.completionWithItemsHandler = { _, _, _, _ in try? FileManager.default.removeItem(at: f) }
        present(a, animated: true)
    }

    private func yazdir() {
        let p = UIPrintInteractionController.shared
        p.printFormatter = web.viewPrintFormatter()
        p.present(from: CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1), in: view, animated: true)
    }

    // MARK: Bağlantılar

    /// Oyunun kendi sayfası dışındaki her bağlantı Safari'de açılır
    func webView(_ v: WKWebView, decidePolicyFor n: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = n.request.url else { return decisionHandler(.cancel) }
        if ["navlun", "about", "blob", "data"].contains(u.scheme ?? "") { return decisionHandler(.allow) }
        if n.navigationType == .linkActivated { disarida(u) }
        decisionHandler(.cancel)
    }

    func webView(_ v: WKWebView, createWebViewWith c: WKWebViewConfiguration, for n: WKNavigationAction, windowFeatures w: WKWindowFeatures) -> WKWebView? {
        if let u = n.request.url { disarida(u) }
        return nil
    }

    private func disarida(_ u: URL) {
        if ["https", "http", "mailto"].contains(u.scheme ?? "") { UIApplication.shared.open(u) }
    }

    /// iOS bellek için web sürecini kapatırsa oyun yeniden açılır, kayıt durur
    func webViewWebContentProcessDidTerminate(_ v: WKWebView) { v.load(URLRequest(url: Dosyalar.kok)) }
}

private final class Aracı: NSObject, WKScriptMessageHandler {
    private weak var h: WKScriptMessageHandler?
    init(_ h: WKScriptMessageHandler) { self.h = h }
    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) { h?.userContentController(u, didReceive: m) }
}

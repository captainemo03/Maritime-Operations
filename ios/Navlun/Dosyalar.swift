import WebKit

/// Oyunun dosyalarını uygulamanın içinden verir (navlun://oyun/...). İnternet kullanılmaz.
final class Dosyalar: NSObject, WKURLSchemeHandler {
    static let kok = URL(string: "navlun://oyun/index.html")!
    private let dizin = Bundle.main.resourceURL!.appendingPathComponent("www").standardizedFileURL
    private let turler = ["html": "text/html", "js": "text/javascript", "css": "text/css", "svg": "image/svg+xml",
                          "woff2": "font/woff2", "mp3": "audio/mpeg", "mp4": "video/mp4", "png": "image/png", "jpg": "image/jpeg", "txt": "text/plain"]

    func webView(_ v: WKWebView, start t: WKURLSchemeTask) {
        guard let u = t.request.url else { return t.didFailWithError(URLError(.badURL)) }
        let f = dizin.appendingPathComponent(u.path).standardizedFileURL
        guard f.path.hasPrefix(dizin.path + "/"), let d = try? Data(contentsOf: f, options: .mappedIfSafe) else {
            return t.didFailWithError(URLError(.fileDoesNotExist))
        }
        let tur = turler[f.pathExtension] ?? "application/octet-stream"
        let metin = tur.hasPrefix("text/") || tur.hasSuffix("xml")
        let r = HTTPURLResponse(url: u, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: [
            "Content-Type": metin ? tur + "; charset=utf-8" : tur, "Content-Length": String(d.count), "Cache-Control": "no-cache"])!
        t.didReceive(r); t.didReceive(d); t.didFinish()
    }

    func webView(_ v: WKWebView, stop t: WKURLSchemeTask) {}
}

/// Oyun kaydının ikinci kopyası. iOS yer açmak için web verisini silerse kayıt buradan döner,
/// cihaz yedeğine de girer.
enum Yedek {
    private static var dosya: URL {
        let d = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d.appendingPathComponent("kayit.json")
    }
    static func yaz(_ s: String) { try? Data(s.utf8).write(to: dosya, options: .atomic) }
    static func oku() -> String {
        guard let d = try? Data(contentsOf: dosya), (try? JSONSerialization.jsonObject(with: d)) is [String: String],
              let s = String(data: d, encoding: .utf8) else { return "null" }
        return s
    }
}

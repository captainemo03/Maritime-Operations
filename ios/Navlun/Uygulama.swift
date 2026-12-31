import UIKit
import AVFoundation

@main
final class Uygulama: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ app: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Sessiz anahtarına uyar, kullanıcının çalan müziğini kesmez
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = OyunEkrani()
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

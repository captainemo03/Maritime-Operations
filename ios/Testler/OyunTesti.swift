import XCTest

final class OyunTesti: XCTestCase {
    /// Oyun uygulamanın içinde açılır, şirket kurulur, uygulama kapanıp açılınca kayıt durur
    func testAcilisVeKayit() {
        continueAfterFailure = false
        let u = XCUIApplication()
        u.launch()
        let kur = u.webViews.buttons["Şirketi kur"]
        XCTAssertTrue(kur.waitForExistence(timeout: 90), "Oyun açılmadı")
        XCTAssertFalse(u.webViews.buttons["Turnuva ve lig"].exists, "Sunucu isteyen bölüm görünüyor")
        sleep(4); resim(u, "acilis")
        while !kur.isHittable { u.webViews.firstMatch.swipeUp() }
        kur.tap()
        sleep(12); resim(u, "oyun")
        XCTAssertFalse(kur.exists, "Şirket kurulmadı")
        let basla = u.webViews.buttons["Oyuna başla"]
        if basla.exists { basla.tap(); sleep(3); resim(u, "masa") }
        XCUIDevice.shared.orientation = .landscapeLeft; sleep(4); resim(u, "yatay")
        XCUIDevice.shared.orientation = .portrait; sleep(2)
        XCUIDevice.shared.press(.home); sleep(3)
        u.terminate(); u.launch()
        let devam = u.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Devam et'")).firstMatch
        XCTAssertTrue(devam.waitForExistence(timeout: 90), "Kayıt bulunamadı")
        resim(u, "kayit")
    }

    /// Hikâyenin açılış videosu uygulamanın içinden oynar. Video açılamazsa oyun onu kendiliğinden kapatır
    func testHikayeVideosu() {
        continueAfterFailure = false
        let u = XCUIApplication()
        u.launch()
        let h = u.webViews.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Hikâye modu'")).firstMatch
        XCTAssertTrue(h.waitForExistence(timeout: 90), "Oyun açılmadı")
        sleep(4); h.tap()
        let b = u.webViews.buttons["Hikâyeye başla"]
        XCTAssertTrue(b.waitForExistence(timeout: 20)); b.tap()
        let gec = u.webViews.buttons["Geç"]
        XCTAssertTrue(gec.waitForExistence(timeout: 20), "Video açılmadı")
        sleep(6); resim(u, "video")
        XCTAssertTrue(gec.exists, "Video oynamadı")
    }

    private func resim(_ u: XCUIApplication, _ ad: String) {
        let a = XCTAttachment(screenshot: u.screenshot()); a.name = ad; a.lifetime = .keepAlways; add(a)
    }
}

# Navlun iOS uygulaması

Oyunun dosyaları uygulamanın içindedir, internet gerekmez. Mac gerekmez: derleme GitHub Actions'taki Mac'te yapılır (`.github/workflows/ios.yml`).

- `hazirla.js`: `oyun/` klasöründen `ios/www` klasörünü kurar. Oyunun kaynağına dokunmaz. Oyunda ilgili bir cümle değişirse durur ve neyin güncelleneceğini yazar.
- `ek/`: uygulamaya özgü betik, stil, yazı tipi ve cümle değişiklikleri (`metin.json`). Sunucu isteyen bölümler (sınıf odası, lig, canlı pazarlık) burada gizlenir.
- `Navlun/`: Swift kabuğu. Dosya paylaşma, yazdırma, dış bağlantılar ve kaydın ikinci kopyası.
- `Testler/`: simülatörde açılış, şirket kurma ve kaydın durması denenir.

## App Store'a yükleme

1. [Apple Developer Program](https://developer.apple.com/programs/enroll/) üyeliği (yılda 99 USD).
2. [App Store Connect](https://appstoreconnect.apple.com) > Uygulamalar > + > Yeni uygulama. Paket kimliği `com.captainemogames.navlun`. Kimlik listede yoksa önce [Identifiers](https://developer.apple.com/account/resources/identifiers/list) sayfasında açılır. İlk yüklemeden sonra değiştirilemez.
3. App Store Connect > Kullanıcılar ve Erişim > Entegrasyonlar > App Store Connect API: **Admin** yetkili anahtar üretin. `.p8` dosyası yalnız bir kez iner.
4. GitHub deposunda Settings > Secrets and variables > Actions altına dört gizli değer: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (dosyanın tüm içeriği), `APPLE_TEAM_ID` ([Membership](https://developer.apple.com/account#MembershipDetailsCard) sayfasında). Bu değerleri kimseye ve hiçbir sohbete yazmayın.
5. Actions > iOS > Run workflow, `main` dalı, "App Store Connect'e yükle" işaretli. Sürüm TestFlight'ta görünür.
6. Kendi iPhone'unuzda TestFlight ile deneyin, sonra mağaza sayfasını doldurup incelemeye gönderin.

Yeni sürümde `project.yml` içindeki `MARKETING_VERSION` artırılır. Derleme numarası kendiliğinden artar.

Ücretli sürüm yapılırsa Apple'ın uygulama içi satın alması kullanılmalıdır. Lisans kodu ile açma iOS'ta yasaktır (kural 3.1.1).

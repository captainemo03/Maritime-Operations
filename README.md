# Navlun

Denizcilik öğrencileri ve şirket eğitimleri için Türkçe navlun hesaplama ve denizcilik şirketi yönetim oyunu. Tarayıcıda çalışır, kurulum gerektirmez.

## Oynamak

`navlun-oyunu.html` dosyasını indirip tarayıcıda açın. İnternet gerekmez.

Sınıfta aynı ağdaki bilgisayarlardan oynamak için `sinif-sunucusu` klasöründeki `OKU.txt` dosyasını izleyin.

## İçerik

- 22 gemi türü, 3D yükleme, evrak, kalkış ve sefer
- Navlun ve TCE hesabı, kiracıyla pazarlık, doğa olayları
- Zaman çarteri, uzun vadeli taşıma sözleşmesi (COA) ve çıplak gemi kiralama
- Hukuk dosyaları, P&I ve H&M sigortası
- Korsanlık, savaş riski ve liman devleti denetimi
- 2008 navlun çöküşü, pandemi konteyner patlaması ve Süveyş senaryoları
- Tek başına, arkadaşlarla ve eğitmenli sınıf oyunu, kriz paneli, hata karnesi
- Köprüüstü, drone, güverte ve su altı kameraları, radar ve göstergeler
- Süveyş, Panama ve İstanbul Boğazı geçişleri, demirleme, yakıt ikmali, can kurtarma
- Oyuncunun yaptığı yanaşma manevrası, fırtınada dalgaya göre rota ve hız
- Yükleme sırası, trim, yatma ve eğilme momenti kesiti
- Sefer tekrarı
- Banka kredisi, tefeci ve iflas

## Kaynak kod

`oyun/` klasöründe derleme adımı olmayan düz JavaScript vardır. `oyun/index.html` dosyasını açmak yeterlidir (Three.js internetten yüklenir).

| Dosya | Görevi |
|---|---|
| `data.js`, `geo.js` | Gemiler, yükler, limanlar, dünya haritası |
| `events.js`, `scen.js`, `law.js` | Olaylar, senaryolar ve krizler, hukuk dosyaları |
| `engine.js` | Piyasa, sefer hesabı, pazarlık, puanlama |
| `scene.js`, `scene2.js` | 3D sahne, geçişler ve kameralar |
| `man.js` | Yanaşma, denizde salınım ve yükleme dengesi hesapları |
| `net.js` | Oda ve takım bağlantısı |
| `guide.js`, `izle.js`, `ui.js` | Kaptan Defne, izleme ekranları, oyun ekranları |

Piyasa, ücret ve prim değerleri öğretim amaçlı temsili değerlerdir. Hukuk metinleri hukuki görüş değildir.

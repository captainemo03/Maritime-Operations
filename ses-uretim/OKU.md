# Ses kayıtları

Oyundaki sözler ElevenLabs ile önceden seslendirilir ve `ses/` klasörüne mp3 olarak konur. Oyun çalışırken ElevenLabs'a bağlanmaz, API anahtarı oyunda ya da depoda bulunmaz. Kaydı olmayan ya da inmeyen sözü cihazın kendi sesi okur.

1. `node ses-uretim/liste.js` okunan bütün sözleri `sozler.json` dosyasına toplar ve karakter sayısını yazar. Önce `npm i acorn playwright` gerekir. Tarayıcı yolu `CHROME` değişkeniyle verilebilir.
2. `node ses-uretim/uret.js sesler tr` kullanılabilecek sesleri listeler. Seçilen seslerin kimliği `sesler.json` dosyasına yazılır. İstenirse sesin yanına `etiket` ile ton yazılır, örnek: `[menacing]`. Etiket okunmaz ve yalnızca v3 ile v4 modellerinde çalışır.
3. `node ses-uretim/uret.js uret tr` eksik kayıtları üretir. Var olan kaydı yeniden üretmez. Anahtar `ELEVENLABS_API_KEY` ortam değişkeninden okunur.
4. `node ses-uretim/derle.js 2026-12-24.9` tek dosyalık sayfaları yeniden üretir. Son değer sürüm adıdır.
5. `node ses-uretim/dene.js` kayıtların oyunda çaldığını dener.

Bir söz değişince dosya adı da değişir. 1. ve 3. adım yalnızca değişen sözleri seslendirir ve eski kaydı siler.

İçinde ad ya da rakam geçen söz ekranda olduğu gibi yazılır, kayıtta sabit karşılığı okunur: `soz(ekrandaki, okunan)`. Sabit karşılığı unutulan sözü `liste.js` hata olarak bildirir.

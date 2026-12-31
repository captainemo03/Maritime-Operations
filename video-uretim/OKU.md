# Hikâyenin ara videoları

Bütün görüntüler oyunun kendi 3D sahnesinden ve `masa.js` içindeki kodla kurulan masa sahnesinden çekilir. Müzik ve ortam sesleri `ses/` klasöründendir. Dışarıdan alınmış görüntü yoktur.

1. `node video-uretim/cek.js tam /tmp/k` gemi ve liman planları. Fırtına planlarını (`f_dalga`, `f_gec`, `f_kop`) ayrı ayrı çalıştırın.
2. `node video-uretim/masa.js tam /tmp/k` masa planları. Pencere ve fotoğraf için önce 1. adım biter.
3. `python3 video-uretim/kur.py /tmp/k [video ...]` planları, müziği ve sesleri birleştirir, `oyun/video/` klasörüne yazar.

Playwright ve ffmpeg gerekir. `on` yazınca her plandan üç küçük deneme karesi çıkar. Gemi modelleri değişince videolar bu adımlarla yenilenir, sonra `oyun/arafilm.js` içindeki `ARS` bir artırılır.

Sözler videoda değildir: `oyun/arafilm.js` içindeki `ARF` listesindedir. Plan süresi değişirse oradaki zamanları da düzeltin.

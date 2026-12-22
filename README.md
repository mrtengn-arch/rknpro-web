# RKNPRO Web Sitesi (`rknpro.com`)

RKNPRO'nun tek sayfalık kurumsal sitesi. Renkler, mizanpajdaki rakun ve süreç bölümündeki kuyruk deseni RKN PRO logosundan gelir.

## Dosyalar
- `index.html`: Sayfa yapısı ve Türkçe metinler
- `styles.css`: Renkler, tipografi ve mobil düzen
- `script.js`: İngilizce metinler, dil seçimi, TMOS tema önizlemesi ve iletişim formu
- `assets/`: Logo (SVG), TripMate ürün görselleri ve Archivo yazı tipi
- `gas/`: Apps Script kopyası. Sitede bir şey değişince `python gas/build.py` ile yeniden üretilir

## Yerel Önizleme
`index.html` dosyasını doğrudan tarayıcıda açabilir veya hafif bir yerel sunucu ile görüntüleyebilirsiniz:

```powershell
cd C:\Users\murat\Projects\rknpro-web
python -m http.server 8080
```

Ardından tarayıcıda `http://localhost:8080` adresini açın.

## Yayınlama
Tamamen statik olduğu için Cloudflare Pages, Vercel, Netlify veya mevcut cPanel/Nginx sunucusuna doğrudan yüklenerek yayınlanabilir. İsterseniz ileride gerçek ürün fotoğrafları, özel SVG/PNG logo veya sunucu taraflı bir form servisi (Formspree, Cloudflare Workers vb.) kolayca eklenebilir.

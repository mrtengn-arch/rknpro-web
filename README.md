# RKNPRO Web Sitesi (`rknpro.com`)

Modern, koyu ve minimalist teknoloji/donanım estetiğiyle sıfırdan hazırlanmış tek sayfalık kurumsal web sitesi.

## Dosyalar
- `index.html` — Sayfa yapısı ve Türkçe varsayılan içerik
- `styles.css` — Tasarım sistemi, animasyonlar ve responsive stiller
- `script.js` — TR/EN çoklu dil desteği, marka detay modalı, scroll-reveal ve iletişim formu
- `README.md` — Önizleme ve yayınlama notları

## Özellikler
- **TR / EN Dil Değiştirici:** Anlık geçiş ve `localStorage` ile tercih hatırlama
- **Hizmetler:** Teknoloji Danışmanlığı, Ürün Geliştirme, Marka İnşası
- **Markalar & Ürünler Vitrini:** TripMate (Ride Play serisi), Otomotiv & Teknoloji Çözümleri ve TMOS platformu için detay modalı
- **Süreç & Hakkımızda:** RKNPRO çalışma modeli ve kurumsal bilgiler
- **İletişim:** Tek tıkla e-posta kopyalama, doğrudan `tel:` / `mailto:` bağlantıları ve e-posta istemcisini önceden doldurulmuş şekilde açan iletişim formu

## Yerel Önizleme
`index.html` dosyasını doğrudan tarayıcıda açabilir veya hafif bir yerel sunucu ile görüntüleyebilirsiniz:

```powershell
cd C:\Users\murat\Projects\rknpro-web
python -m http.server 8080
```

Ardından tarayıcıda `http://localhost:8080` adresini açın.

## Yayınlama
Tamamen statik olduğu için Cloudflare Pages, Vercel, Netlify veya mevcut cPanel/Nginx sunucusuna doğrudan yüklenerek yayınlanabilir. İsterseniz ileride gerçek ürün fotoğrafları, özel SVG/PNG logo veya sunucu taraflı bir form servisi (Formspree, Cloudflare Workers vb.) kolayca eklenebilir.

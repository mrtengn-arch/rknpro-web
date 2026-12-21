# RKNPRO Web — Google Apps Script (GAS) Kurulum Rehberi

Önemli teknik not: **Google Apps Script doğrudan özel DNS (A/CNAME) kaydı kabul etmez.** Bu nedenle `rknpro.com` alan adınızı yönlendirmek için iki seçeneğiniz var:

## Seçenek 1 (Önerilen): Hibrit Kurulum — Gerçek DNS + GAS Form Backend
1. Ana klasördeki `index.html`, `styles.css`, `script.js` dosyalarını **Cloudflare Pages**, **Netlify** veya **GitHub Pages** üzerinde ücretsiz yayınlayın.
2. `rknpro.com` DNS (CNAME/A) kayıtlarını o platforma yönlendirin → **Hızlı, ücretsiz SSL, Google uyarı şeridi yok, tam SEO.**
3. Google Sheets veya [script.google.com](https://script.google.com) üzerinde yeni bir proje açıp `Code.gs` içeriğini yapıştırın (`CONFIG.SPREADSHEET_ID` alanına Sheets ID’nizi girin veya doğrudan bir Google Sheets içinden **Uzantılar → Apps Script** ile açın).
4. **Dağıt → Yeni Dağıtım → Web Uygulaması** seçin:
   - *Şu kişi olarak çalıştır:* **Ben**
   - *Erişimi olanlar:* **Herkes**
5. Çıkan `https://script.google.com/macros/s/.../exec` URL’sini `script.js` içindeki iletişim formu için kullanabilirsiniz.

## Seçenek 2: Tamamen GAS Üzerinde Yayınlama
1. [script.google.com](https://script.google.com) üzerinde yeni proje açın.
2. Şu 4 dosyayı ekleyin (Apps Script editöründe `.html` dosyalarını `index`, `styles`, `script` adlarıyla oluşturun):
   - `Code.gs`
   - `index.html` (CSS ve JS'yi `<?!= include('styles'); ?>` ve `<?!= include('script'); ?>` ile çeker)
   - `styles.html`
   - `script.html`
3. **Dağıt → Yeni Dağıtım → Web Uygulaması** (Erişim: **Herkes**) olarak yayınlayın.
4. `rknpro.com` domaininizi Cloudflare/hosting panelinizden çıkan `/exec` URL’sine **301/302 Yönlendirme (Redirect)** ile bağlayın. (A/CNAME ile doğrudan `script.google.com` yönlendirmesi çalışmaz.)

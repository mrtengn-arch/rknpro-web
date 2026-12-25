/**
 * RKNPRO Web Sitesi — Google Apps Script Backend & Web App
 *
 * Kullanım Modu A (Tam GAS):
 *   Bu projeyi doğrudan Web App olarak yayınlayın (doGet arayüzü sunar,
 *   iletişim formu google.script.run.submitContactForm ile çalışır).
 *
 * Kullanım Modu B (Hibrit — Önerilen, rknpro.com DNS yönlendirmeli):
 *   Statik siteyi Cloudflare Pages / Netlify / GitHub Pages üzerinde yayınlayın,
 *   bu betiği yalnızca form backend'i (doPost) olarak Web App URL'si ile kullanın.
 */

const CONFIG = {
  NOTIFY_EMAIL: 'info@rknpro.com',
  // İsteğe bağlı: Gelen mesajların yazılacağı Google Sheets ID'si.
  // Bu betik bir Google Sheets içinden açıldıysa boş bırakabilirsiniz.
  SPREADSHEET_ID: '',
  SHEET_NAME: 'Mesajlar',
  SITE_TITLE: 'RKNPRO | Motosiklet ekranı, gömülü yazılım ve ürün geliştirme',
  // Spam koruması
  MIN_ELAPSED_MS: 3000,   // sayfa açıldıktan sonra bundan hızlı gönderim bot sayılır
  MAX_PER_EMAIL_HOUR: 3,
  MAX_TOTAL_HOUR: 20,
  MAX_LENGTH: { name: 100, email: 150, topic: 100, message: 5000 }
};

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle(CONFIG.SITE_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Hibrit kurulum için HTTP POST endpoint'i (fetch ile çağrılır)
 */
function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);
    const result = submitContactForm(payload);
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: err && err.message ? err.message : 'Server error' })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Bot gönderimlerini ayırır. Engelleme nedenini, sorun yoksa boş metin döndürür.
 * Form adresi herkese açık olduğu için denetim tarayıcıda değil burada yapılır.
 */
function spamReason(payload, fields) {
  // Sitedeki form bu iki alanı her zaman gönderir
  if (typeof payload.website !== 'string' || typeof payload.elapsed !== 'number') return 'eksik alan';
  if (payload.website !== '') return 'tuzak alan dolu';
  if (!(payload.elapsed >= CONFIG.MIN_ELAPSED_MS)) return 'çok hızlı gönderim';
  const tooLong = Object.keys(CONFIG.MAX_LENGTH).some(function (key) {
    return fields[key].length > CONFIG.MAX_LENGTH[key];
  });
  return tooLong ? 'çok uzun alan' : '';
}

/**
 * Cloudflare Turnstile doğrulaması. Gizli anahtar depoya yazılmaz; Apps Script'te
 * Proje Ayarları > Komut dosyası özellikleri altında TURNSTILE_SECRET adıyla durur.
 * Anahtar yoksa doğrulama kapalıdır.
 */
function passesTurnstile(token) {
  const secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) return true;
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'post',
      payload: { secret: secret, response: token },
      muteHttpExceptions: true
    });
    const result = JSON.parse(res.getContentText());
    if (!result.success) console.warn('Turnstile reddetti: ' + (result['error-codes'] || []).join(', '));
    return result.success === true;
  } catch (err) {
    console.error('Turnstile doğrulanamadı:', err);
    return false;
  }
}

/**
 * Editörden bir kez elle çalıştırılır: dış bağlantı iznini ister, anahtarı denetler.
 */
function turnstileKurulum() {
  const secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) throw new Error('TURNSTILE_SECRET komut dosyası özelliği eklenmemiş.');
  const res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'post', payload: { secret: secret, response: 'deneme' }, muteHttpExceptions: true
  });
  const codes = JSON.parse(res.getContentText())['error-codes'] || [];
  if (codes.indexOf('invalid-input-secret') !== -1) throw new Error('Gizli anahtar yanlış.');
  console.log('Tamam: izin verildi, gizli anahtar geçerli.');
}

/**
 * Saatlik gönderim sınırı. Apps Script ziyaretçinin IP adresini vermediği için
 * sınır e-posta adresine ve toplam mesaj sayısına uygulanır.
 */
function overLimit(email) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return true;
  try {
    const cache = CacheService.getScriptCache();
    const hour = Math.floor(Date.now() / 3600000);
    const totalKey = 'total:' + hour;
    const emailKey = 'email:' + hour + ':' + email.toLowerCase();
    const total = Number(cache.get(totalKey)) || 0;
    const mine = Number(cache.get(emailKey)) || 0;
    if (total >= CONFIG.MAX_TOTAL_HOUR || mine >= CONFIG.MAX_PER_EMAIL_HOUR) return true;
    cache.put(totalKey, String(total + 1), 3600);
    cache.put(emailKey, String(mine + 1), 3600);
    return false;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Form verisini doğrular, Google Sheets'e kaydeder ve e-posta bildirimi gönderir.
 * Hem google.script.run hem de doPost tarafından kullanılır.
 */
function submitContactForm(payload) {
  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim();
  const topic = String(payload.topic || 'Genel').trim();
  const message = String(payload.message || '').trim();
  const lang = String(payload.lang || 'tr').trim();

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
    return {
      ok: false,
      error: lang === 'en'
        ? 'Please enter your name, a valid email, and a message.'
        : 'Lütfen ad, geçerli e-posta ve mesaj alanlarını doldurun.'
    };
  }

  const blocked = spamReason(payload, { name: name, email: email, topic: topic, message: message })
    || (passesTurnstile(payload.token) ? '' : 'Turnstile')
    || (overLimit(email) ? 'gönderim sınırı' : '');
  if (blocked) {
    console.warn('Form engellendi: ' + blocked);
    return {
      ok: false,
      error: lang === 'en'
        ? 'Message could not be sent. Please email info@rknpro.com.'
        : 'Mesaj gönderilemedi. Lütfen doğrudan info@rknpro.com adresine yazın.'
    };
  }

  const timestamp = new Date();
  let savedToSheet = false;

  try {
    const ss = CONFIG.SPREADSHEET_ID
      ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
      : SpreadsheetApp.getActiveSpreadsheet();

    if (ss) {
      let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
      if (!sheet) {
        sheet = ss.insertSheet(CONFIG.SHEET_NAME);
        sheet.appendRow(['Tarih', 'Ad Soyad', 'E-posta', 'Konu', 'Mesaj', 'Dil']);
        sheet.getRange(1, 1, 1, 6).setFontWeight('bold');
      }
      sheet.appendRow([timestamp, name, email, topic, message, lang]);
      savedToSheet = true;
    }
  } catch (sheetErr) {
    console.error('Sheet kayıt hatası:', sheetErr);
  }

  try {
    const subject = '[RKNPRO Web] ' + topic + ' — ' + name;
    const body =
      'Yeni iletişim formu mesajı alındı:\n\n' +
      'Ad Soyad: ' + name + '\n' +
      'E-posta: ' + email + '\n' +
      'Konu: ' + topic + '\n' +
      'Dil: ' + lang.toUpperCase() + '\n' +
      'Tarih: ' + timestamp.toLocaleString('tr-TR') + '\n\n' +
      'Mesaj:\n' + message + '\n';

    MailApp.sendEmail({
      to: CONFIG.NOTIFY_EMAIL,
      replyTo: email,
      subject: subject,
      body: body
    });
  } catch (mailErr) {
    console.error('E-posta gönderim hatası:', mailErr);
    if (!savedToSheet) {
      return {
        ok: false,
        error: lang === 'en'
          ? 'Message could not be sent right now. Please email info@rknpro.com.'
          : 'Mesaj şu an gönderilemedi. Lütfen doğrudan info@rknpro.com adresine yazın.'
      };
    }
  }

  return {
    ok: true,
    savedToSheet: savedToSheet
  };
}

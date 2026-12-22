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
  SITE_TITLE: 'RKNPRO | Motosiklet ekranı, gömülü yazılım ve ürün geliştirme'
};

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle(CONFIG.SITE_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .addMetaTag('theme-color', '#c9222a')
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

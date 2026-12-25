(() => {
  // Form mesajlarını alan Apps Script web uygulaması (gas/Code.gs, doPost)
  const FORM_URL = 'https://script.google.com/macros/s/AKfycbzL1d39wSrxDSGHPF1g-CSawhHjYoYyHhOZ4VLvy3xu-mEcCO12BoRID1tbq7spjjO5/exec';
  // Cloudflare Turnstile site anahtarı (herkese açıktır). Boşsa doğrulama kutusu gösterilmez.
  const TURNSTILE_SITE_KEY = '';

  // Türkçe metin index.html içindedir; burada yalnızca İngilizcesi tutulur.
  const en = {
    'title': 'RKNPRO | Motorcycle displays, embedded software and product development',
    'skip': 'Skip to content',
    'nav.services': 'Services',
    'nav.brands': 'Brands and products',
    'nav.process': 'Process',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.menu': 'Menu',
    'hero.t1': 'We built our own product first.',
    'hero.t2': 'Yours is next',
    'hero.sub': 'We developed the TripMate motorcycle displays and TMOS, the operating system inside them. We bring the same experience to your hardware, embedded software and brand projects.',
    'hero.cta1': 'Tell us about your project',
    'hero.cta2': 'See our products',
    'facts.k1': 'Founded',
    'facts.k2': 'Based in',
    'facts.k3': 'Our brands',
    'facts.k4': 'Our own operating system',
    'services.title': 'Three jobs, from first advice to the shelf',
    'services.s1': 'Technology consulting',
    'services.d1': 'Which processor, which display, which supplier? We run the technical feasibility, choose the hardware and software architecture and write the R&D roadmap.',
    'services.s1a': 'Architecture and system selection',
    'services.s1b': 'Embedded systems strategy',
    'services.s1c': 'Manufacturing and quality processes',
    'services.s2': 'Product development',
    'services.d2': 'We take on firmware, interface and hardware integration from prototype to mass production, and plan for updates after the product is sold.',
    'services.s2a': 'Custom firmware and operating systems',
    'services.s2b': 'Industrial interface design',
    'services.s2c': 'OTA updates and after-sales infrastructure',
    'services.s3': 'Brand building',
    'services.d3': 'We set up the product’s name, identity and store, and run its e-commerce and marketplace operations.',
    'services.s3a': 'Brand strategy and identity',
    'services.s3b': 'E-commerce and marketplace setup',
    'services.s3c': 'Customer support',
    'tm.title': 'TripMate, the displays we make for motorcycles',
    'tm.desc': 'The Ride Play series lets your phone stay in your pocket and brings navigation, music and calls to the handlebar over wireless Apple CarPlay and Android Auto. It works with gloves and reads in sunlight.',
    'tm.elite': '6.25-inch display, dual dash cameras, blind-spot warning and tyre pressure monitoring',
    'tm.basic': '5-inch, magnetic quick-release bracket, quick to install',
    'tmos.title': 'TMOS, the operating system inside the display',
    'tmos.desc': 'A motorcycle display should not behave like a phone. We wrote TMOS so riders keep their eyes on the road: it starts quickly, connects to the phone by itself and changes colour with the time of day.',
    'tmos.f1': 'Ride statistics and GPX route recording',
    'tmos.f2': 'Break reminder and tyre pressure monitoring',
    'tmos.f3': 'Software updates over Wi-Fi',
    'tmos.f4': 'Multi-language interface',
    'tmos.day': 'Day',
    'tmos.dusk': 'Dusk',
    'tmos.night': 'Night',
    'lift.title': 'Rakun Bilişim, the stackable lift pad',
    'lift.desc': 'The world’s first and only stackable lift pad with a registered design. Joined together, all four take up about as much space as a half-litre water bottle, and stand shorter. They act as a buffer between the battery pack and the lift arm while the car is raised. They fit Tesla Model S, 3, X and Y and come as a set of four in a fabric pouch. We make them in Türkiye, package them and sell them ourselves. The same channel carries automotive and tech accessories.',
    'lift.f1': 'Turkish Patent design registration no. 2025 007170',
    'lift.f4': 'Made in Türkiye',
    'lift.f2': 'Custom moulds and packaging',
    'lift.f3': 'Direct sales and after-sales support',
    'gpu.title': 'GPU.com.tr, a marketplace for computer hardware',
    'gpu.desc': 'Our marketplace for buying and selling new and used hardware, from graphics cards and processors to laptops and monitors.',
    'gpu.f1': 'PC build wizard',
    'gpu.f2': 'Price-drop alerts',
    'gpu.f3': 'Repair shop finder and forum',
    'gpu.f4': 'Bulk quotes for corporate inventory',
    'process.title': 'Four steps from idea to market',
    'process.p1': 'Discovery and strategy',
    'process.d1': 'We pin down the target user, the technical limits and the market, then draw up the roadmap.',
    'process.p2': 'Prototype and engineering',
    'process.d2': 'We turn hardware, firmware and interface into a prototype you can hold and try.',
    'process.p3': 'Testing and production',
    'process.d3': 'We try it in the field, verify its durability and prepare it for mass production.',
    'process.p4': 'Brand and sales',
    'process.d4': 'We prepare the launch, the store and the documentation, and keep the software up to date.',
    'about.title': 'We advise because we have been down the same road',
    'about.p1': 'RKNPRO was founded in Istanbul in 2021. We develop hardware, software and consumer brands.',
    'about.p2': 'What we learned in the field, in production and in e-commerce while making our own products goes into every project we advise on.',
    'about.k1': 'Legal name',
    'about.k2': 'Address',
    'contact.title': 'Tell us about the product you have in mind',
    'contact.desc': 'Reach us directly about consulting, product development partnerships or our brands.',
    'contact.copy': 'Copy',
    'contact.name': 'Full name',
    'contact.email': 'Email',
    'contact.topic': 'Topic',
    'contact.t1': 'Technology consulting',
    'contact.t2': 'Product development and prototyping',
    'contact.t3': 'Brand and partnership',
    'contact.t4': 'TripMate product information',
    'contact.t5': 'Other',
    'contact.message': 'Your message',
    'contact.submit': 'Send',
    'contact.note': 'Your message goes straight to the RKNPRO team.',
    'footer.copy': '© 2026 RKNPRO Bilişim Teknolojileri Tic. Ltd. Şti. All rights reserved.',
    'alt.elite': 'TripMate Ride Play Elite motorcycle display showing speed, tyre pressure and heading',
    'alt.day': 'TMOS day theme at 13:00',
    'alt.dusk': 'TMOS dusk theme at 18:48',
    'alt.night': 'TMOS night theme at 22:08',
    'alt.lift': 'Stacked cylindrical lift pads for Tesla',
    'alt.gpu': 'GPU.com.tr home page with search, listings and hardware tools',
    'copied': 'Copied',
    'invalid': 'Please enter your name, a valid email and a message.',
    'verify': 'The security check has not finished. Wait a few seconds and send again. If it stays stuck, write to info@rknpro.com.',
    'sending': 'Sending',
    'sent': 'Your message has been sent. We will reply by email.',
    'failed': 'The message could not be sent. Please write to info@rknpro.com.'
  };

  const tr = {
    'title': document.title,
    'copied': 'Kopyalandı',
    'invalid': 'Lütfen adınızı, geçerli bir e-posta adresini ve mesajınızı yazın.',
    'verify': 'Güvenlik doğrulaması tamamlanmadı. Birkaç saniye bekleyip yeniden gönderin. Takılı kalırsa info@rknpro.com adresine yazın.',
    'sending': 'Gönderiliyor',
    'sent': 'Mesajınız iletildi. E-posta ile dönüş yapacağız.',
    'failed': 'Mesaj gönderilemedi. Lütfen info@rknpro.com adresine yazın.'
  };

  const $ = (id) => document.getElementById(id);
  const all = (sel) => [...document.querySelectorAll(sel)];
  const texts = all('[data-i18n]');
  const alts = all('[data-i18n-alt]');
  texts.forEach((el) => { tr[el.dataset.i18n] = el.textContent; });
  alts.forEach((el) => { tr[el.dataset.i18nAlt] = el.alt; });

  // Sayfa Apps Script üzerinde açıldıysa google.script.run hazırdır
  const gas = window.google && window.google.script && window.google.script.run;

  const store = {
    get() { try { return localStorage.getItem('rknpro_lang'); } catch { return null; } },
    set(v) { try { localStorage.setItem('rknpro_lang', v); } catch { /* depolama kapalı */ } }
  };
  let lang = store.get() === 'en' ? 'en' : 'tr';
  const t = (key) => (lang === 'en' ? en : tr)[key];

  function applyLanguage(next) {
    lang = next;
    document.documentElement.lang = lang;
    document.title = t('title');
    texts.forEach((el) => { el.textContent = t(el.dataset.i18n) ?? tr[el.dataset.i18n]; });
    alts.forEach((el) => { el.alt = t(el.dataset.i18nAlt); });
    $('form-status').classList.remove('error');
    all('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }
  all('[data-lang]').forEach((b) => b.addEventListener('click', () => {
    store.set(b.dataset.lang);
    applyLanguage(b.dataset.lang);
  }));

  // Mobil menü
  const nav = $('main-nav');
  const toggle = $('menu-toggle');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
  });

  // Apps Script sayfayı iframe içinde gösterdiği için # bağlantıları elle kaydırılır
  if (gas) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      const target = a && $(a.getAttribute('href').slice(1));
      if (target) { e.preventDefault(); target.scrollIntoView(); }
    });
  }

  // Menüde bulunulan bölüm
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) all('.nav a').forEach((a) => a.classList.toggle('active', a.hash === `#${en.target.id}`));
  }), { rootMargin: '-40% 0px -55% 0px' });
  all('main section[id]').forEach((s) => spy.observe(s));

  // TMOS teması ziyaretçinin saatine göre açılır
  function setTime(key) {
    all('[data-time]').forEach((i) => i.classList.toggle('on', i.dataset.time === key));
    all('[data-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === key)));
  }
  all('[data-set]').forEach((b) => b.addEventListener('click', () => setTime(b.dataset.set)));
  const hour = new Date().getHours();
  setTime(hour >= 7 && hour < 17 ? 'day' : hour >= 17 && hour < 20 ? 'dusk' : 'night');

  // E-posta kopyalama
  const copy = $('copy-email');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      copy.textContent = t('copied');
      setTimeout(() => { copy.textContent = t('contact.copy'); }, 2000);
    } catch {
      getSelection().selectAllChildren(copy.previousElementSibling);
    }
  });

  // İletişim formu
  const form = $('contact-form');
  const status = $('form-status');
  const say = (key, error = false) => { status.textContent = t(key); status.classList.toggle('error', error); };

  // Token 5 dakika geçerli ve tek kullanımlıktır; widget süresi dolunca kendisi yeniler
  let widgetId;
  if (TURNSTILE_SITE_KEY) {
    window.onTurnstileLoad = () => {
      $('turnstile').hidden = false;
      widgetId = window.turnstile.render('#turnstile', {
        sitekey: TURNSTILE_SITE_KEY, theme: 'light', size: 'flexible', language: lang
      });
    };
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
    s.async = true;
    document.head.append(s);
  }

  function send(data) {
    if (gas) {
      return new Promise((resolve, reject) => {
        window.google.script.run.withSuccessHandler(resolve).withFailureHandler(reject).submitContactForm(data);
      });
    }
    // text/plain: Apps Script, JSON başlığının gerektirdiği CORS ön isteğini yanıtlamaz
    return fetch(FORM_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data)
    }).then((res) => res.json());
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = form.elements;
    const v = { name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim() };
    const ok = { name: !!v.name, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email), message: !!v.message };
    Object.keys(ok).forEach((k) => f[k].setAttribute('aria-invalid', String(!ok[k])));
    const bad = Object.keys(ok).find((k) => !ok[k]);
    if (bad) { say('invalid', true); f[bad].focus(); return; }

    const token = widgetId === undefined ? '' : window.turnstile.getResponse(widgetId) || '';
    if (TURNSTILE_SITE_KEY && !token) { say('verify', true); return; }

    // website: gizli tuzak alan, elapsed: sayfa açılalı geçen süre (ms); ikisini de Code.gs denetler
    const btn = $('submit');
    btn.disabled = true;
    say('sending');
    try {
      const res = await send({ ...v, topic: f.topic.selectedOptions[0].text, lang, website: f.website.value, elapsed: Math.round(performance.now()), token });
      if (!res || !res.ok) throw new Error(res && res.error);
      form.reset();
      say('sent');
    } catch {
      say('failed', true);
    } finally {
      btn.disabled = false;
      if (widgetId !== undefined) window.turnstile.reset(widgetId);
    }
  });

  applyLanguage(lang);
})();

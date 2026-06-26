(function () {
  'use strict';

  // ---- Language toggle (EN / KO) ----
  var body = document.body;
  var buttons = document.querySelectorAll('.lang-toggle button');

  function setLang(lang) {
    body.classList.remove('lang-en', 'lang-ko');
    body.classList.add('lang-' + lang);
    document.documentElement.lang = lang;
    buttons.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-lang') === lang);
    });
    try { localStorage.setItem('hsi-lang', lang); } catch (e) {}
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      setLang(b.getAttribute('data-lang'));
    });
  });

  var saved;
  try { saved = localStorage.getItem('hsi-lang'); } catch (e) {}
  if (saved === 'ko' || saved === 'en') setLang(saved);

  // ---- Mobile menu ----
  var header = document.querySelector('.site-header');
  var menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.main-nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        header.classList.remove('nav-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ---- Demo contact form (no real submission) ----
  var form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.querySelectorAll('.form-note').forEach(function (n) { n.hidden = false; });
      form.querySelectorAll('input, select, textarea').forEach(function (el) { el.value = ''; });
    });
  }
})();

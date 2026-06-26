(function () {
  'use strict';
  var body = document.body;

  // ---- Language toggle ----
  var buttons = document.querySelectorAll('.lang button');
  function setLang(lang) {
    body.classList.remove('lang-en', 'lang-ko');
    body.classList.add('lang-' + lang);
    document.documentElement.lang = lang;
    buttons.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-lang') === lang); });
    try { localStorage.setItem('hsi-lang', lang); } catch (e) {}
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); }); });
  var saved; try { saved = localStorage.getItem('hsi-lang'); } catch (e) {}
  if (saved === 'ko' || saved === 'en') setLang(saved);

  // ---- Mobile menu ----
  var hd = document.querySelector('.hd');
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = hd.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    hd.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { hd.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });
    });
  }

  // ---- Scroll reveal ----
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reveals = document.querySelectorAll('.sec-body, .duo, .pillars, .cats, .flow, .barriers, .punch, .cta-band, .contact-wrap');
  if (!reduce && 'IntersectionObserver' in window) {
    reveals.forEach(function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // ---- Scroll-spy nav ----
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav a');
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var id = e.target.getAttribute('id');
          navLinks.forEach(function (a) { a.classList.toggle('current', a.getAttribute('href') === '#' + id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  // ---- Demo contact form ----
  var form = document.querySelector('.form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.querySelectorAll('.form-note').forEach(function (n) { n.hidden = false; });
      form.querySelectorAll('input, select, textarea').forEach(function (el) { el.value = ''; });
    });
  }
})();

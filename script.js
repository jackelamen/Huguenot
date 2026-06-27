(function () {
  'use strict';
  var body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- language ----
  var langBtns = document.querySelectorAll('.lang button');
  function setLang(l) {
    body.classList.remove('lang-en', 'lang-ko');
    body.classList.add('lang-' + l);
    document.documentElement.lang = l;
    langBtns.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-lang') === l); });
    try { localStorage.setItem('hsi-lang', l); } catch (e) {}
  }
  langBtns.forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); }); });
  var saved; try { saved = localStorage.getItem('hsi-lang'); } catch (e) {}
  if (saved === 'ko' || saved === 'en') setLang(saved);

  // ---- reveals ----
  var reveals = document.querySelectorAll('.reveal, .wall');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.18, rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // ---- pinned route ----
  var route = document.querySelector('.route-scene');
  var routeUpdate = null;
  function enableRoute() {
    if (routeUpdate || !route || reduce || window.innerWidth <= 760) return;
    route.classList.add('motion-on');
    var track = route.querySelector('.route-track');
    var pin = route.querySelector('.route-pin');
    var stages = route.querySelectorAll('.rstage');
    var stops = route.querySelectorAll('.rstop');
    routeUpdate = function () {
      var rect = track.getBoundingClientRect();
      var total = track.offsetHeight - window.innerHeight;
      var sc = Math.min(Math.max(-rect.top, 0), total);
      var p = total > 0 ? sc / total : 0;
      pin.style.setProperty('--rp', p.toFixed(4));
      var si = p < 0.34 ? 0 : (p < 0.7 ? 1 : 2);
      stages.forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-stage') === si); });
      stops.forEach(function (s) {
        var at = parseFloat(s.style.getPropertyValue('--at')) || 0;
        s.classList.toggle('on', p >= at - 0.02);
      });
    };
    routeUpdate();
  }
  enableRoute();

  // ---- thread progress ----
  var root = document.documentElement;
  function thread() {
    var max = root.scrollHeight - root.clientHeight;
    var sc = window.scrollY || root.scrollTop || 0;
    var p = max > 0 ? sc / max : 0;
    root.style.setProperty('--p', p.toFixed(4));
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      thread();
      if (routeUpdate) routeUpdate();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { enableRoute(); onScroll(); });
  onScroll();

  // ---- demo form ----
  var form = document.querySelector('.cta-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.querySelectorAll('.sent').forEach(function (n) { n.hidden = false; });
      form.querySelectorAll('input').forEach(function (el) { el.value = ''; });
    });
  }
})();

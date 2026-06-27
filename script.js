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

  // ---- thread progress (needle & thread tracker) ----
  var root = document.documentElement;
  var threadEl = document.querySelector('.thread');
  var nodesWrap = threadEl ? threadEl.querySelector('.thread-nodes') : null;
  var label = threadEl ? threadEl.querySelector('.thread-label') : null;
  var acts = Array.prototype.slice.call(document.querySelectorAll('[data-act]'));
  var nodes = [];

  function buildNodes() {
    if (!nodesWrap || nodes.length) return;
    acts.forEach(function () {
      var n = document.createElement('span');
      n.className = 'thread-node';
      nodesWrap.appendChild(n);
      nodes.push(n);
    });
  }
  function placeNodes() {
    var max = root.scrollHeight - root.clientHeight;
    if (max <= 0) return;
    acts.forEach(function (sec, i) {
      var frac = Math.min(Math.max(sec.offsetTop / max, 0), 1);
      if (nodes[i]) { nodes[i].style.top = (frac * 100) + '%'; nodes[i].dataset.frac = frac; }
    });
  }
  buildNodes();
  placeNodes();

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function thread() {
    var max = root.scrollHeight - root.clientHeight;
    var sc = window.scrollY || root.scrollTop || 0;
    var p = max > 0 ? sc / max : 0;
    root.style.setProperty('--p', p.toFixed(4));
    nodes.forEach(function (n) { n.classList.toggle('on', p >= (parseFloat(n.dataset.frac) || 0) - 0.005); });
    if (route) {
      // dark header-mode is on exactly while the dark route scene sits behind
      // the header band (top ~100px) — so it flips only as the backdrop changes.
      var rr = route.getBoundingClientRect();
      body.classList.toggle('at-route', rr.top <= 100 && rr.bottom > 100);
    }
    if (label) {
      var mid = sc + root.clientHeight * 0.42;
      var active = 1;
      acts.forEach(function (sec, i) { if (sec.offsetTop <= mid) active = i + 1; });
      label.textContent = pad(active) + ' / ' + pad(acts.length);
    }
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
  window.addEventListener('resize', function () { enableRoute(); placeNodes(); onScroll(); });
  window.addEventListener('load', function () { placeNodes(); onScroll(); });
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

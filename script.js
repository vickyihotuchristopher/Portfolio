/* Victoria Ihotu Abah — portfolio interactions (vanilla JS, no dependencies) */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hasIO = 'IntersectionObserver' in window;

  /* Footer year */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Nav state + floating CTA ---------- */
  var nav = $('#nav');
  var floatCta = $('#floatCta');
  var hero = $('#top');
  var contact = $('#contact');
  var ticking = false;
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    var goingUp = y < lastY - 2;
    var goingDown = y > lastY + 2;
    lastY = y;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    root.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
    nav.classList.toggle('is-scrolled', y > 40);
    if (floatCta) {
      var pastHero = y > hero.offsetHeight * 0.8;
      var atContact = contact.getBoundingClientRect().top < window.innerHeight;
      if (!pastHero || atContact || goingDown) floatCta.classList.remove('is-visible');
      else if (goingUp) floatCta.classList.add('is-visible');
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = $('#navToggle');
  var links = $('#navLinks');
  function setMenu(open) {
    root.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setMenu(!root.classList.contains('nav-open')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('nav-open')) { setMenu(false); toggle.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });

  /* ---------- Active nav link ---------- */
  var navMap = {};
  $$('.nav__links a[href^="#"]').forEach(function (a) {
    if (!a.classList.contains('nav__cta')) navMap[a.getAttribute('href').slice(1)] = a;
  });
  if (hasIO) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(navMap).forEach(function (k) { navMap[k].classList.toggle('is-active', k === en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Scroll reveals (with sibling stagger) ---------- */
  var reveals = $$('.reveal');
  if (hasIO && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.transitionDelay = Math.min(i, 6) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Section in-view flag (drives CSS line/underline animations) ---------- */
  var sections = $$('main section, .tools');
  if (hasIO && !reduceMotion) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in-view'); sio.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    sections.forEach(function (s) { sio.observe(s); });
  } else {
    sections.forEach(function (s) { s.classList.add('in-view'); });
  }

  /* ---------- Counters ---------- */
  function runCounter(el, delay) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    if (reduceMotion) { el.textContent = target.toLocaleString('en-US'); return; }
    var dur = 1600 + Math.min(target, 500) * 1.2;
    setTimeout(function () {
      var start = null;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }, delay || 0);
  }
  var counters = $$('.count');
  if (hasIO && !reduceMotion) {
    counters.forEach(function (c) { c.textContent = '0'; });
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target, 900); cio.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    counters.forEach(function (c) { c.textContent = c.getAttribute('data-target'); });
  }

  /* ---------- Resume preview expand ---------- */
  var sheet = $('#sheet'), sheetToggle = $('#sheetToggle');
  if (sheet && sheetToggle) {
    sheetToggle.addEventListener('click', function () {
      var open = !sheet.classList.contains('is-open');
      sheet.classList.toggle('is-open', open);
      sheetToggle.setAttribute('aria-expanded', String(open));
      sheetToggle.textContent = open ? 'Show less' : 'Show full résumé';
      if (!open) sheet.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('#lightboxImg'), lbCap = $('#lightboxCap'), lbClose = $('#lightboxClose');
  var lastFocus = null;
  function openLb(btn) {
    var img = $('img', btn);
    lastFocus = btn;
    lbImg.src = btn.getAttribute('data-full') || (img && img.src) || '';
    lbImg.alt = (img && img.alt) || btn.getAttribute('data-caption') || '';
    lbCap.textContent = btn.getAttribute('data-caption') || '';
    lb.classList.toggle('is-wide', !!btn.closest('.tile'));
    lb.hidden = false;
    lbImg.parentNode.scrollLeft = 0;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    lbClose.focus();
  }
  function closeLb() {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(function () { lb.hidden = true; lbImg.src = ''; }, reduceMotion ? 0 : 300);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var z = e.target.closest('.zoom');
    if (z) openLb(z);
  });
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'Tab') { e.preventDefault(); lbClose.focus(); }
  });
})();

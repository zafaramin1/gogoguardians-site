/* GoGo Guardians loading screen: Pages of Wonder (owner, 2026-12-13). Copied from iddas-platform
   frontend/public/books/book-loader.js; replaces the old phone-and-emerald loader. Same API:
   GGLoad.show() / GGLoad.hide(). Needs /book-loader.css next to it. */
window.BOOK_LOADER = { design: 'gogo', auto: false, css: '/book-loader.css' };
/* Book loading screen (owner, 2026-12-13). One line opts a book in, right after <body>:

     <script src="../book-loader.js" data-brand="Company Name"></script>

   Designs (approved from the "CandleMe Book Loading Gallery"):
   - data-design="gogo"  "Pages of Wonder": GoGo interactive books and games.
   - anything else       "Midnight Folio": corporate books and every other gift book (the default).
   Optional attributes (on the script tag, or on <html> as data-book-loader / data-book-brand /
   data-book-logo / data-book-message): data-brand (company name in the caption, default
   "CandleMe"), data-logo (logo image above the name), data-message, data-wait="manual" (the page
   calls BookLoader.ready() itself), data-auto="off" (show only through the API).

   The screen goes away the moment the book is ready: the window load event, then web fonts,
   then two frames so the book's own fit-to-screen has painted. No minimum wait, no timer.
   If part of the book fails (an image, script or stylesheet from this site, or the connection
   drops), it shows Try again / Open anyway. Page API: BookLoader.ready(), .fail(), .hide(),
   .show(). GGLoad.show()/.hide() is kept as an alias so GoGo pages can swap their old loader. */
(function (root) {
  'use strict';

  var STRINGS = {
    en: {
      gogo: 'Your story is coming to life…',
      folio: 'Preparing your reading experience…',
      error: 'Part of this book did not load.',
      offline: 'You seem to be offline.',
      slow: 'This is taking longer than usual.',
      retry: 'Try again',
      open: 'Open anyway',
    },
    pt: {
      gogo: 'Sua história está ganhando vida…',
      folio: 'Preparando sua experiência de leitura…',
      error: 'Parte deste livro não carregou.',
      offline: 'Parece que você está sem conexão.',
      slow: 'Está demorando mais do que o normal.',
      retry: 'Tentar de novo',
      open: 'Abrir mesmo assim',
    },
  };
  var DEFAULT_BRAND = 'CandleMe';
  var GOGO_BRAND = 'GoGo Guardians';
  /* After this long with no ready signal the screen offers Try again / Open anyway. It never
     hides the screen by itself. */
  var SLOW_AFTER_MS = 20000;

  function pick() {
    for (var i = 0; i < arguments.length; i++) {
      var v = arguments[i];
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    return '';
  }

  /* Which design, name, logo and words a page gets. `script`, `html` and `global` are plain
     objects of the settings found on the script tag, <html> and window.BOOK_LOADER. */
  function resolveOptions(input) {
    var s = input.script || {};
    var h = input.html || {};
    var g = input.global || {};
    var lang = String(input.lang || 'en').toLowerCase().slice(0, 2);
    var strings = STRINGS[lang] || STRINGS.en;
    var design = pick(s.design, h.loader, g.design) === 'gogo' ? 'gogo' : 'folio';
    var brand = pick(s.brand, h.brand, g.brand, design === 'gogo' ? GOGO_BRAND : input.metaBrand) ||
      DEFAULT_BRAND;
    return {
      design: design,
      brand: brand,
      logo: pick(s.logo, h.logo, g.logo),
      message: pick(s.message, h.message, g.message) || strings[design],
      manual: pick(s.wait, h.wait, g.wait) === 'manual',
      auto: pick(s.auto, h.auto, g.auto === false ? 'off' : '') !== 'off',
      strings: strings,
    };
  }

  /* The 12 orbiting sparks of Pages of Wonder, exactly as the prototype spaces them. */
  function particles() {
    var out = [];
    for (var j = 0; j < 12; j++) out.push({ r: 55 + j * 4, t: 5 + j * 0.3, d: -j * 0.73 });
    return out;
  }

  /* Ready once every named step is done. Fires onReady once; later calls do nothing. */
  function createGate(steps, onReady) {
    var pending = {};
    var fired = false;
    steps.forEach(function (n) { pending[n] = true; });
    function check() {
      if (fired) return;
      for (var k in pending) if (pending[k]) return;
      fired = true;
      onReady();
    }
    return {
      done: function (name) { if (name in pending) pending[name] = false; check(); },
      isReady: function () { return fired; },
      check: check,
    };
  }

  /* Whether a failed resource counts against the book: only this site's own images, scripts
     and stylesheets, and never a lazy image the reader has not reached. */
  function countsAsBookFailure(tag, url, origin, lazy) {
    if (lazy) return false;
    if (['IMG', 'SCRIPT', 'LINK'].indexOf(String(tag).toUpperCase()) < 0) return false;
    if (!url) return false;
    try { return new URL(url, origin).origin === origin; } catch (e) { return false; }
  }

  var core = {
    STRINGS: STRINGS,
    resolveOptions: resolveOptions,
    particles: particles,
    createGate: createGate,
    countsAsBookFailure: countsAsBookFailure,
  };
  root.BookLoaderCore = core;
  if (typeof document === 'undefined' || root.BookLoader) return;

  var doc = document;
  var script = doc.currentScript;
  var reduced = false;
  try { reduced = root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old browser */ }

  function attrs(el, names) {
    var o = {};
    if (!el) return o;
    names.forEach(function (n) { o[n[0]] = el.getAttribute(n[1]) || ''; });
    return o;
  }
  var meta = doc.querySelector('meta[name="book-brand"]');
  var opts = resolveOptions({
    script: attrs(script, [['design', 'data-design'], ['brand', 'data-brand'], ['logo', 'data-logo'],
      ['message', 'data-message'], ['wait', 'data-wait'], ['auto', 'data-auto']]),
    html: attrs(doc.documentElement, [['loader', 'data-book-loader'], ['brand', 'data-book-brand'],
      ['logo', 'data-book-logo'], ['message', 'data-book-message'], ['wait', 'data-book-wait']]),
    global: root.BOOK_LOADER || {},
    lang: doc.documentElement.getAttribute('lang') || 'en',
    metaBrand: meta ? meta.getAttribute('content') : '',
  });

  /* The stylesheet sits next to this script. */
  var cssHref = (root.BOOK_LOADER && root.BOOK_LOADER.css) ||
    (script && script.src ? new URL('book-loader.css', script.src).href : '/books/book-loader.css');
  if (!doc.querySelector('link[data-book-loader-css]')) {
    var link = doc.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssHref;
    link.setAttribute('data-book-loader-css', '');
    (doc.head || doc.documentElement).appendChild(link);
  }

  var el = null;
  var msgEl = null;
  var slowTimer = 0;
  var failed = false;
  var hidden = false;

  function button(label, onClick) {
    var b = doc.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  function build(message) {
    el = doc.createElement('div');
    el.className = 'bkl bkl--' + opts.design;
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-busy', 'true');
    /* Covers the page with the right color before the stylesheet arrives. */
    el.style.cssText = 'position:fixed;inset:0;z-index:2147482999;background:' +
      (opts.design === 'gogo' ? '#172b25' : '#111e32');
    var frame = doc.createElement('div');
    frame.className = 'bkl-frame';
    var scene = doc.createElement('div');
    scene.className = 'bkl-scene';
    scene.setAttribute('aria-hidden', 'true');
    scene.innerHTML = '<div class="bkl-openbook"></div><div class="bkl-page"></div>' +
      '<div class="bkl-page"></div><div class="bkl-page"></div>';
    if (opts.design === 'gogo') {
      particles().forEach(function (p, i) {
        var dot = doc.createElement('i');
        dot.className = 'bkl-particle';
        dot.style.cssText = '--r:' + p.r + 'px;--t:' + p.t + 's;--d:' + p.d + 's;--i:' + i;
        scene.appendChild(dot);
      });
    }
    var cap = doc.createElement('div');
    cap.className = 'bkl-caption';
    if (opts.logo) {
      var img = doc.createElement('img');
      img.className = 'bkl-logo';
      img.src = opts.logo;
      img.alt = '';
      cap.appendChild(img);
    }
    var brand = doc.createElement('div');
    brand.className = 'bkl-brand';
    brand.textContent = opts.brand;
    msgEl = doc.createElement('div');
    msgEl.className = 'bkl-message';
    msgEl.textContent = message || opts.message;
    var line = doc.createElement('div');
    line.className = 'bkl-line';
    line.setAttribute('aria-hidden', 'true');
    var actions = doc.createElement('div');
    actions.className = 'bkl-actions';
    actions.appendChild(button(opts.strings.retry, function () { root.location.reload(); }));
    actions.appendChild(button(opts.strings.open, function () { hide(); }));
    cap.appendChild(brand);
    cap.appendChild(msgEl);
    cap.appendChild(line);
    cap.appendChild(actions);
    frame.appendChild(scene);
    frame.appendChild(cap);
    el.appendChild(frame);
    if (opts.design === 'folio') {
      var sweep = doc.createElement('div');
      sweep.className = 'bkl-sweep';
      sweep.setAttribute('aria-hidden', 'true');
      el.appendChild(sweep);
    }
    (doc.body || doc.documentElement).appendChild(el);
  }

  function show(message) {
    hidden = false;
    if (el && el.parentNode) {
      el.classList.remove('bkl-out', 'bkl-error', 'bkl-slow');
      if (message) msgEl.textContent = message;
      return;
    }
    build(message);
    clearTimeout(slowTimer);
    slowTimer = setTimeout(function () {
      if (!el || hidden || failed) return;
      el.classList.add('bkl-slow');
      msgEl.textContent = opts.strings.slow;
    }, SLOW_AFTER_MS);
  }

  function hide() {
    clearTimeout(slowTimer);
    if (!el || hidden) return;
    hidden = true;
    var gone = el;
    gone.setAttribute('aria-busy', 'false');
    gone.classList.add('bkl-out');
    var remove = function () { if (gone.parentNode && gone.classList.contains('bkl-out')) gone.remove(); };
    if (reduced) remove();
    else setTimeout(remove, 260);
    try { root.dispatchEvent(new Event('bookloader:hidden')); } catch (e) { /* old browser */ }
  }

  function fail(message) {
    failed = true;
    if (!el || hidden) return;
    clearTimeout(slowTimer);
    el.classList.remove('bkl-slow');
    el.classList.add('bkl-error');
    el.setAttribute('aria-busy', 'false');
    msgEl.textContent = message || opts.strings.error;
    var retry = el.querySelector('.bkl-actions button');
    if (retry) retry.focus();
  }

  /* Ready: load, then fonts, then two frames so the book has laid itself out. */
  var steps = ['load'];
  if (opts.manual) steps.push('page');
  /* Failures that happened before this script ran (files in <head>, early images). */
  function earlierFailure() {
    var origin = root.location.origin;
    var imgs = doc.images;
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      var lazy = im.getAttribute('loading') === 'lazy';
      if (im.complete && im.currentSrc && !im.naturalWidth &&
        countsAsBookFailure('IMG', im.currentSrc, origin, lazy)) return true;
    }
    var links = doc.querySelectorAll('link[rel="stylesheet"]');
    for (var j = 0; j < links.length; j++) {
      if (!links[j].sheet && countsAsBookFailure('LINK', links[j].href, origin, false)) return true;
    }
    var entries = root.performance && performance.getEntriesByType ? performance.getEntriesByType('resource') : [];
    for (var k = 0; k < entries.length; k++) {
      var en = entries[k];
      if (en.responseStatus >= 400 && /^(img|script|link|css)$/.test(en.initiatorType) &&
        countsAsBookFailure('IMG', en.name, origin, false)) return true;
    }
    return false;
  }

  var gate = createGate(steps, function () {
    if (failed || earlierFailure()) { fail(); return; }
    var fonts = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    fonts.then(function () {
      root.requestAnimationFrame(function () {
        root.requestAnimationFrame(function () { if (!failed) hide(); });
      });
    });
  });

  root.addEventListener('error', function (ev) {
    var t = ev.target;
    if (!t || t === root || gate.isReady()) return;
    var lazy = t.getAttribute && t.getAttribute('loading') === 'lazy';
    if (t.tagName === 'LINK' && t.rel !== 'stylesheet') return;
    if (countsAsBookFailure(t.tagName, t.src || t.href, root.location.origin, lazy)) failed = true;
  }, true);
  root.addEventListener('offline', function () { if (!gate.isReady()) fail(opts.strings.offline); });
  root.addEventListener('pageshow', function (ev) { if (ev.persisted && gate.isReady() && !failed) hide(); });

  var api = {
    ready: function () { gate.done('page'); },
    fail: function (message) { fail(message); },
    hide: hide,
    show: function (message) { failed = false; show(message); },
  };
  root.BookLoader = api;
  if (!root.GGLoad) {
    root.GGLoad = {
      /* The old loader's rotating lines are dropped: the approved message stays. */
      show: function () { api.show(); },
      hide: hide,
    };
  }

  /* A page that is already loaded (bfcache, late include) never shows the screen. */
  if (opts.auto && doc.readyState !== 'complete') {
    show();
    root.addEventListener('load', function () { gate.done('load'); });
  } else {
    gate.done('load');
  }
})(typeof window !== 'undefined' ? window : globalThis);

/* =========================================================================
   BRIJESH KUMAR CHOUDHURY — PORTFOLIO
   Vanilla JS, no dependencies. If this file fails to load, the pages are
   still fully readable and every link works.
   ========================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------------------------------------------------------------
     1. THEME
     The site is dark by default. A visitor's choice is saved, and a small
     script in each page's <head> re-applies it before the page is drawn.
     --------------------------------------------------------------------- */
  var themeToggle = $('themeToggle');

  function isLight() { return root.getAttribute('data-theme') === 'light'; }
  function labelToggle() {
    var text = isLight() ? 'Switch to dark theme' : 'Switch to light theme';
    themeToggle.setAttribute('aria-label', text);
    themeToggle.title = text;
  }
  if (themeToggle) {
    labelToggle();
    themeToggle.addEventListener('click', function () {
      var next = isLight() ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('site-theme', next); } catch (e) { /* private mode */ }
      labelToggle();
    });
  }

  /* ---------------------------------------------------------------------
     2. MOBILE MENU
     --------------------------------------------------------------------- */
  var navToggle = $('navToggle');
  var navLinks  = $('navLinks');

  if (navToggle && navLinks) {
    var setMenu = function (open) {
      navLinks.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    };
    navToggle.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('is-open'));
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        setMenu(false);
        navToggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.nav')) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------------
     3. CURRENT SECTION IN THE NAV
     --------------------------------------------------------------------- */
  var linkFor = {};
  document.querySelectorAll('.nav-link[href^="#"]').forEach(function (link) {
    linkFor[link.getAttribute('href').slice(1)] = link;
  });
  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = linkFor[entry.target.id];
        if (!link) return;
        link.classList.toggle('is-active', entry.isIntersecting);
        if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------------------------------------------------------------------
     4. LIME BAND — slides sideways as the page scrolls
     --------------------------------------------------------------------- */
  var bandTrack = $('bandTrack');
  if (bandTrack && !reducedMotion) {
    var moveBand = function () {
      bandTrack.style.setProperty('--band-x', (24 - window.scrollY * 0.45).toFixed(1));
    };
    window.addEventListener('scroll', function () { window.requestAnimationFrame(moveBand); }, { passive: true });
    moveBand();
  }

  /* ---------------------------------------------------------------------
     5. COPY EMAIL
     --------------------------------------------------------------------- */
  var copyBtn = $('copyEmailBtn');
  var copyLabel = $('copyEmailLabel');

  function legacyCopy(text) {
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.left = '-9999px';
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(field);
    return ok;
  }

  if (copyBtn && copyLabel) {
    var copyText = copyLabel.textContent;
    var copyTimer;
    var showCopy = function (ok) {
      copyLabel.textContent = ok ? 'Email copied' : 'Select the address to copy it';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { copyLabel.textContent = copyText; }, 2200);
    };
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email)
          .then(function () { showCopy(true); })
          .catch(function () { showCopy(legacyCopy(email)); });
      } else {
        showCopy(legacyCopy(email));
      }
    });
  }

  /* ---------------------------------------------------------------------
     6. SMALL THINGS — footer year, back to top, open all roles for print
     --------------------------------------------------------------------- */
  if ($('year')) $('year').textContent = String(new Date().getFullYear());
  if ($('backToTop')) {
    $('backToTop').addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }
  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details').forEach(function (d) { d.open = true; });
  });

  /* ---------------------------------------------------------------------
     7. INTERACTIVE CURSOR
     Mouse only, and only if the visitor hasn't asked for reduced motion.
     classify() decides what the ring should become from whatever is under
     the pointer; frame() eases the ring towards that shape.
     --------------------------------------------------------------------- */
  var dot = $('cursorDot');
  var ring = $('cursorRing');
  var ringLabel = $('cursorLabel');
  var stage = $('stage');
  var paused = false;                        // true while the video dialog is open

  if (dot && ring && !reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var FREE = 38, LABEL = 104, LENS = 190;
    var mx = 0, my = 0;                      // the real pointer
    var x = 0, y = 0, w = FREE, h = FREE, r = FREE / 2;   // the ring, eased
    var lens = 0;                            // radius of the colour window
    var now = { mode: 'free' };
    var running = false;
    var pressed = false;

    var classify = function (el) {
      if (!el || !el.closest) return { mode: 'free' };
      var onLime = !!el.closest('[data-tone="lime"]');
      var button = el.closest('.btn');
      var dotInk = button ? button.classList.contains('btn-lime') || (onLime && !button.classList.contains('btn-dark'))
                          : onLime;
      var s = { mode: 'free', ringInk: onLime, dotInk: dotInk };

      var labelled = el.closest('[data-cursor]');
      if (labelled) { s.mode = 'label'; s.text = labelled.getAttribute('data-cursor'); return s; }

      var action = el.closest('a, button, summary');
      if (action) { s.mode = 'wrap'; s.el = action; return s; }

      if (el.closest('#stage')) { s.mode = 'lens'; s.dotInk = true; return s; }

      var text = el.closest('h1, h2, h3, p, dt, dd, .role-detail li, .skill-rows li');
      if (text) { s.mode = 'text'; s.size = parseFloat(getComputedStyle(el).fontSize) || 18; }
      return s;
    };

    var apply = function (next) {
      if (now.el && now.el !== next.el) now.el.style.translate = '';
      now = next;
      ring.dataset.mode = dot.dataset.mode = next.mode;
      ring.classList.toggle('on-lime', !!next.ringInk);
      dot.classList.toggle('on-lime', !!next.dotInk);
      if (next.text) ringLabel.textContent = next.text;   // keep old text while fading out
    };

    var ease = function (from, to, k) { return from + (to - from) * k; };

    var frame = function () {
      var tx = mx, ty = my, tw = FREE, th = FREE, tr = FREE / 2, follow = 0.2;

      if (now.mode === 'wrap' && now.el.isConnected) {
        var box = now.el.getBoundingClientRect();
        var pad = now.el.classList.contains('btn') || now.el.classList.contains('icon-btn') ? 5 : 8;
        var cx = box.left + box.width / 2, cy = box.top + box.height / 2;
        tx = cx; ty = cy; tw = box.width + pad * 2; th = box.height + pad * 2;
        tr = Math.min((parseFloat(getComputedStyle(now.el).borderTopLeftRadius) || 8) + pad, th / 2);
        follow = 0.26;
        // Buttons lean a few pixels towards the pointer
        if (now.el.matches('.btn:not(.reel-open), .icon-btn')) {
          now.el.style.translate = ((mx - cx) * 0.1).toFixed(1) + 'px ' + ((my - cy) * 0.16).toFixed(1) + 'px';
        }
      } else if (now.mode === 'label') {
        tw = th = LABEL; tr = LABEL / 2;
      } else if (now.mode === 'lens') {
        tw = th = LENS; tr = LENS / 2;
      } else if (now.mode === 'text') {
        tw = 4; th = now.size * 1.2; tr = 2; follow = 0.45;
      }
      if (pressed && now.mode !== 'text') { tw *= 0.92; th *= 0.92; }

      var px = x, py = y;
      x = ease(x, tx, follow); y = ease(y, ty, follow);
      w = ease(w, tw, 0.22); h = ease(h, th, 0.22); r = ease(r, tr, 0.22);

      var turn = '';
      if (now.mode === 'free') {             // stretch along the direction of travel
        var vx = x - px, vy = y - py, speed = Math.min(Math.hypot(vx, vy), 40);
        if (speed > 0.4) {
          turn = ' rotate(' + Math.atan2(vy, vx).toFixed(3) + 'rad) scale(' + (1 + speed / 80).toFixed(3) + ',' + (1 - speed / 160).toFixed(3) + ')';
        }
      }
      ring.style.width = w.toFixed(1) + 'px';
      ring.style.height = h.toFixed(1) + 'px';
      ring.style.borderRadius = r.toFixed(1) + 'px';
      ring.style.transform = 'translate(' + (x - w / 2).toFixed(1) + 'px,' + (y - h / 2).toFixed(1) + 'px)' + turn;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';

      if (stage) {
        var wasOpen = lens > 0.5;
        lens = ease(lens, now.mode === 'lens' ? w / 2 : 0, 0.24);
        if (lens > 0.5 || wasOpen) {
          var sb = stage.getBoundingClientRect();
          stage.style.setProperty('--lens-x', (x - sb.left).toFixed(1) + 'px');
          stage.style.setProperty('--lens-y', (y - sb.top).toFixed(1) + 'px');
          stage.style.setProperty('--lens-r', (lens > 0.5 ? lens : 0).toFixed(1) + 'px');
        }
      }
      window.requestAnimationFrame(frame);
    };

    var show = function (visible) {
      dot.classList.toggle('is-hidden', !visible);
      ring.classList.toggle('is-hidden', !visible);
    };

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || paused) return;
      mx = e.clientX; my = e.clientY;
      if (!running) {                        // first move: appear in place, not from the corner
        running = true; x = mx; y = my;
        window.requestAnimationFrame(frame);
      }
      root.classList.add('has-custom-cursor');
      show(true);
      apply(classify(e.target));
    }, { passive: true });

    // The page can move under a still pointer, so check again while scrolling
    window.addEventListener('scroll', function () {
      if (running && !paused) apply(classify(document.elementFromPoint(mx, my)));
    }, { passive: true });

    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || paused) return;
      pressed = true;
      var pulse = document.createElement('span');
      pulse.className = 'cursor-pulse' + (now.ringInk || now.mode === 'lens' ? ' on-lime' : '');
      pulse.style.left = e.clientX + 'px';
      pulse.style.top = e.clientY + 'px';
      pulse.addEventListener('animationend', function () { pulse.remove(); });
      document.body.appendChild(pulse);
    });
    window.addEventListener('pointerup', function () { pressed = false; });
    window.addEventListener('pointercancel', function () { pressed = false; });
    root.addEventListener('pointerleave', function () { show(false); apply({ mode: 'free' }); });
  }

  /* ---------------------------------------------------------------------
     8. VIDEO REEL
     Native <dialog>: Escape and keeping focus inside come for free. The
     dialog sits above everything, custom cursor included, so the normal
     pointer comes back while it is open.
     --------------------------------------------------------------------- */
  var reelOpen = $('reelOpen'), reelDialog = $('reelDialog'), reelVideo = $('reelVideo');

  if (reelOpen && reelDialog && reelVideo && typeof reelDialog.showModal === 'function') {
    var tabs = reelDialog.querySelectorAll('.reel-tab');

    var loadClip = function (tab) {
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === tab)); });
      reelVideo.poster = tab.getAttribute('data-poster');
      reelVideo.src = tab.getAttribute('data-src');
      var p = reelVideo.play();
      if (p && p.catch) p.catch(function () { /* autoplay blocked: the controls are there */ });
    };

    reelOpen.addEventListener('click', function () {
      paused = true;
      root.classList.remove('has-custom-cursor');
      reelDialog.showModal();
      loadClip(reelDialog.querySelector('.reel-tab[aria-pressed="true"]') || tabs[0]);
    });
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { loadClip(tab); });
    });
    $('reelClose').addEventListener('click', function () { reelDialog.close(); });
    reelDialog.addEventListener('click', function (e) {
      if (e.target === reelDialog) reelDialog.close();       // click on the backdrop
    });
    reelDialog.addEventListener('close', function () {
      reelVideo.pause();
      reelVideo.removeAttribute('src');                      // stop downloading
      reelVideo.load();
      paused = false;
      reelOpen.focus();
    });
  }
})();

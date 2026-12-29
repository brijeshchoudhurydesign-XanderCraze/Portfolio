/* =========================================================================
   BRIJESH KUMAR CHOUDHURY — PORTFOLIO
   Vanilla JS, no dependencies. Everything degrades gracefully: if JS fails
   to load, the page is still fully readable and navigable.
   ========================================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     1. THEME TOGGLE
     Stores the choice in localStorage. If nothing is stored, the CSS
     prefers-color-scheme rule handles it, so we leave data-theme unset.
     --------------------------------------------------------------------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');

  function currentTheme() {
    var stored = null;
    try { stored = localStorage.getItem('theme'); } catch (e) { /* private mode */ }
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
  }

  // Re-apply a saved choice on load, so it carries across pages and reloads
  try {
    var savedTheme = localStorage.getItem('theme');
    if (savedTheme) root.setAttribute('data-theme', savedTheme);
  } catch (e) { /* private mode */ }

  // Reflect the starting state on the button without forcing data-theme
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
    themeToggle.addEventListener('click', function () {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------------------------------------------------------------------
     2. MOBILE NAV
     --------------------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var navLinks  = document.getElementById('navLinks');

  function closeNav() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close after choosing a destination
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });

    // Close on Escape, and return focus to the button
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });

    // Close when clicking outside the menu
    document.addEventListener('click', function (e) {
      if (!navLinks.classList.contains('is-open')) return;
      if (!e.target.closest('#navLinks') && !e.target.closest('#navToggle')) closeNav();
    });
  }

  /* ---------------------------------------------------------------------
     3. REVEAL ON SCROLL
     Elements marked [data-reveal] fade up as they enter the viewport.
     Users who prefer reduced motion get everything shown immediately.
     --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target); // animate once only
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------------------------------------------------------------------
     4. ACTIVE NAV LINK
     Highlights whichever section is currently in view.
     --------------------------------------------------------------------- */
  var sections = document.querySelectorAll('main section[id]');
  var linkMap = {};
  document.querySelectorAll('.nav-link').forEach(function (link) {
    var href = link.getAttribute('href');
    if (href && href.charAt(0) === '#') linkMap[href.slice(1)] = link;
  });

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = linkMap[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(linkMap).forEach(function (key) {
            linkMap[key].classList.remove('is-active');
            linkMap[key].removeAttribute('aria-current');
          });
          link.classList.add('is-active');
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* ---------------------------------------------------------------------
     5. COPY EMAIL
     Clipboard API with a textarea fallback for older browsers.
     --------------------------------------------------------------------- */
  var copyBtn   = document.getElementById('copyEmailBtn');
  var copyLabel = document.getElementById('copyEmailLabel');

  function flashLabel(message) {
    if (!copyLabel) return;
    var original = 'Copy email address';
    copyLabel.textContent = message;
    setTimeout(function () { copyLabel.textContent = original; }, 2000);
  }

  function legacyCopy(text) {
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'absolute';
    field.style.left = '-9999px';
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(field);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email)
          .then(function () { flashLabel('Copied ✓'); })
          .catch(function () { flashLabel(legacyCopy(email) ? 'Copied ✓' : 'Press Ctrl+C'); });
      } else {
        flashLabel(legacyCopy(email) ? 'Copied ✓' : 'Press Ctrl+C');
      }
    });
  }

  /* ---------------------------------------------------------------------
     6. BACK TO TOP + FOOTER YEAR
     --------------------------------------------------------------------- */
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* =====================================================================
     INTERACTION LAYER
     Everything below is decoration. It is skipped entirely for users who
     prefer reduced motion, and the pointer-based effects are skipped on
     touch devices where they make no sense.
     ===================================================================== */

  var hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------------------------------------------------------------------
     7. SCROLL PROGRESS BAR
     --------------------------------------------------------------------- */
  var progressBar = document.getElementById('scrollProgress');
  if (progressBar) {
    var ticking = false;
    var updateProgress = function () {
      var scrollable = document.documentElement.scrollHeight - window.innerHeight;
      var pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      progressBar.style.width = Math.min(100, Math.max(0, pct)) + '%';
      ticking = false;
    };
    // rAF-throttled so we never do layout work more than once per frame
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
    }, { passive: true });
    updateProgress();
  }

  /* ---------------------------------------------------------------------
     8. HERO HEADLINE — word-by-word reveal
     Splits on whitespace and wraps each word in a span with a stagger index.
     --------------------------------------------------------------------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    if (prefersReducedMotion) return;
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (word, i) {
      var span = document.createElement('span');
      span.className = 'word';
      span.style.setProperty('--i', i);
      span.textContent = word;
      el.appendChild(span);
      // real space between words so text still wraps and copies correctly
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------------------------------------------------------------------
     9. STAGGERED REVEALS
     Gives sibling [data-reveal] items a small cascading delay.
     --------------------------------------------------------------------- */
  if (!prefersReducedMotion) {
    ['.work-grid', '.skills-grid', '.timeline'].forEach(function (selector) {
      var parent = document.querySelector(selector);
      if (!parent) return;
      parent.querySelectorAll('[data-reveal]').forEach(function (el, i) {
        el.style.transitionDelay = (i * 90) + 'ms';
      });
    });
  }

  /* ---------------------------------------------------------------------
     10. CUSTOM CURSOR
     A dot that tracks precisely, and a ring that lags behind it slightly.
     --------------------------------------------------------------------- */
  var cursorDot   = document.getElementById('cursorDot');
  var cursorRing  = document.getElementById('cursorRing');
  var cursorLabel = document.getElementById('cursorLabel');

  if (hasFinePointer && !prefersReducedMotion && cursorDot && cursorRing) {
    root.classList.add('has-custom-cursor');

    var mouseX = 0, mouseY = 0;        // true pointer position
    var ringX  = 0, ringY  = 0;        // eased ring position
    var lastX  = 0, lastY  = 0;        // previous frame, for velocity
    var started = false;

    // Anything worth reacting to. data-cursor supplies the label text.
    var INTERACTIVE = 'a, button, .work-card, .chip-list li, [data-cursor]';

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      // Place both instantly on the very first move, so nothing flies in from 0,0
      if (!started) {
        ringX = mouseX; ringY = mouseY; started = true;
        // stay hidden until the pointer is actually on the page
        cursorDot.classList.remove('is-hidden');
        cursorRing.classList.remove('is-hidden');
      }
      cursorDot.style.transform = 'translate(' + mouseX + 'px,' + mouseY + 'px)';
    }, { passive: true });

    /* Ring eases toward the pointer and stretches slightly along its direction
       of travel — the faster you move, the more it elongates. */
    (function animateRing() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      var vx = ringX - lastX;
      var vy = ringY - lastY;
      lastX = ringX; lastY = ringY;

      var speed = Math.min(Math.sqrt(vx * vx + vy * vy), 40);
      var stretch = 1 + speed / 90;          // up to ~1.44x
      var squash  = 1 - speed / 220;         // conserve area
      var angle   = (Math.atan2(vy, vx) * 180) / Math.PI;

      // Skip the stretch while a label is showing, so the disc stays a clean circle
      var deform = cursorRing.classList.contains('is-labeled')
        ? ''
        : ' rotate(' + angle + 'deg) scale(' + stretch + ',' + squash + ')';

      cursorRing.style.transform = 'translate(' + ringX + 'px,' + ringY + 'px)' + deform;
      // Counter-rotate the label so text never tilts
      if (cursorLabel) cursorLabel.style.transform = deform ? 'rotate(' + -angle + 'deg)' : '';

      window.requestAnimationFrame(animateRing);
    })();

    // ---- Hover state, with contextual label ----
    function enter(el) {
      cursorRing.classList.add('is-hovering');
      cursorDot.classList.add('is-hovering');
      var label = el.getAttribute('data-cursor');
      if (label && cursorLabel) {
        cursorLabel.textContent = label;
        cursorRing.classList.add('is-labeled');
      }
    }
    function leave() {
      cursorRing.classList.remove('is-hovering', 'is-labeled');
      cursorDot.classList.remove('is-hovering');
      if (cursorLabel) cursorLabel.textContent = '';
    }

    document.addEventListener('mouseover', function (e) {
      var el = e.target.closest(INTERACTIVE);
      if (el) enter(el);
    });
    document.addEventListener('mouseout', function (e) {
      var el = e.target.closest(INTERACTIVE);
      // Ignore moves that stay inside the same element
      if (el && !el.contains(e.relatedTarget)) leave();
    });

    // ---- Press feedback ----
    document.addEventListener('mousedown', function () { cursorRing.classList.add('is-pressed'); });
    document.addEventListener('mouseup',   function () { cursorRing.classList.remove('is-pressed'); });

    // ---- Hide when the pointer leaves the window ----
    document.addEventListener('mouseleave', function () {
      cursorDot.classList.add('is-hidden');
      cursorRing.classList.add('is-hidden');
    });
    document.addEventListener('mouseenter', function () {
      cursorDot.classList.remove('is-hidden');
      cursorRing.classList.remove('is-hidden');
    });
  }

  /* ---------------------------------------------------------------------
     11. MAGNETIC BUTTONS
     The button drifts a few pixels toward the cursor as it approaches.
     --------------------------------------------------------------------- */
  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var dx = e.clientX - (rect.left + rect.width / 2);
        var dy = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = 'translate(' + (dx * 0.22) + 'px,' + (dy * 0.3) + 'px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = 'translate(0,0)';
      });
    });
  }

  /* ---------------------------------------------------------------------
     12. WORK CARD SPOTLIGHT
     Feeds the cursor position into CSS custom properties on the card.
     --------------------------------------------------------------------- */
  if (hasFinePointer) {
    document.querySelectorAll('[data-spotlight]').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });
  }

  /* ---------------------------------------------------------------------
     13. FLOATING NAV
     The nav lives inside the landing frame. Once its shell scrolls out of
     view, the header detaches into a fixed, blurred pill at the top.
     --------------------------------------------------------------------- */
  var siteHeader = document.querySelector('.site-header');
  var navShell   = document.getElementById('navShell');

  if (siteHeader && navShell && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var floating = !entries[0].isIntersecting;
      siteHeader.classList.toggle('is-floating', floating);
      if (!floating) closeNav();
    }, { threshold: 0 }).observe(navShell);
  }

  /* ---------------------------------------------------------------------
     14. HERO PARALLAX
     Layers marked [data-depth] drift against the pointer — deeper numbers
     move further, so the glass cards feel closer than the portrait.
     Uses the CSS `translate` property, which stacks with the bob and
     entrance animations (those use `transform`) instead of overwriting them.
     --------------------------------------------------------------------- */
  var heroPanel = document.getElementById('heroPanel');

  if (heroPanel && hasFinePointer && !prefersReducedMotion) {
    var layers = heroPanel.querySelectorAll('[data-depth]');

    heroPanel.addEventListener('mousemove', function (e) {
      var rect = heroPanel.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / rect.width - 0.5;   // -0.5 … 0.5
      var ny = (e.clientY - rect.top) / rect.height - 0.5;
      layers.forEach(function (layer) {
        var depth = parseFloat(layer.getAttribute('data-depth')) || 0;
        layer.style.translate = (-nx * depth) + 'px ' + (-ny * depth) + 'px';
      });
    });

    heroPanel.addEventListener('mouseleave', function () {
      layers.forEach(function (layer) { layer.style.translate = '0px 0px'; });
    });
  }

  /* ---------------------------------------------------------------------
     15. REEL DIALOG
     Native <dialog>: Escape and focus-trapping come for free.
     --------------------------------------------------------------------- */
  var reelOpen   = document.getElementById('reelOpen');
  var reelDialog = document.getElementById('reelDialog');
  var reelVideo  = document.getElementById('reelVideo');
  var reelClose  = document.getElementById('reelClose');

  if (reelOpen && reelDialog && reelVideo && typeof reelDialog.showModal === 'function') {
    var tabs = reelDialog.querySelectorAll('.reel-tab');
    var hadCustomCursor = false;

    function loadClip(tab, autoplay) {
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === tab)); });
      reelVideo.poster = tab.getAttribute('data-poster');
      reelVideo.src = tab.getAttribute('data-src');
      if (autoplay) {
        var p = reelVideo.play();
        if (p && p.catch) p.catch(function () { /* autoplay blocked — controls are there */ });
      }
    }

    reelOpen.addEventListener('click', function () {
      // The dialog renders in the browser's top layer, above the custom cursor,
      // so hand back the native pointer while it's open.
      hadCustomCursor = root.classList.contains('has-custom-cursor');
      root.classList.remove('has-custom-cursor');
      reelDialog.showModal();
      var active = reelDialog.querySelector('.reel-tab[aria-pressed="true"]') || tabs[0];
      loadClip(active, true);
    });

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () { loadClip(tab, true); });
    });

    reelClose.addEventListener('click', function () { reelDialog.close(); });

    // Click on the dimmed backdrop closes it
    reelDialog.addEventListener('click', function (e) {
      if (e.target === reelDialog) reelDialog.close();
    });

    reelDialog.addEventListener('close', function () {
      reelVideo.pause();
      reelVideo.removeAttribute('src');   // stop downloading
      reelVideo.load();
      if (hadCustomCursor) root.classList.add('has-custom-cursor');
      reelOpen.focus();
    });
  }

})();

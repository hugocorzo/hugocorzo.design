/* hugocorzo.design — small interactions, loaded on every page.
   1. Header gets a thin line once you scroll
   2. Content fades and rises into view as you scroll (Apple-style)
   3. Click a project image to see it large
   4. "Email me" copies the address (it never opens an email app) */

(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Header line on scroll ------------------------------------------------ */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 4);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 2. Reveal on scroll ------------------------------------------------------ */
  var selectors = [
    '.intro > *',
    '.project-head > *',
    '.page > h1',
    '.page > .lead',
    '.grid > .card',
    '.project-body > :not(.gallery):not(.features)',
    '.gallery > figure',
    '.features > .feature',
    '.project-nav > a',
    '.page .prose > *',
    '.about-hero .wrap > *',
    '.about-tiles > .about-tile'
  ];
  var items = document.querySelectorAll(selectors.join(','));

  // Stagger items that sit side by side in a grid
  items.forEach(function (el) {
    var parent = el.parentElement;
    if (parent.matches('.intro, .project-head') || parent.closest('.about-hero')) {
      el.style.setProperty('--delay', (Array.prototype.indexOf.call(parent.children, el) * 0.15) + 's');
    } else if (parent.matches('.grid, .gallery, .features, .project-nav')) {
      var style = getComputedStyle(parent);
      var cols = parseInt(style.getPropertyValue('--cols'), 10) ||
                 (style.gridTemplateColumns || 'none').split(' ').length || 1;
      var index = Array.prototype.indexOf.call(parent.children, el);
      el.style.setProperty('--delay', ((index % cols) * 0.08) + 's');
    }
    el.classList.add('reveal');
  });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* 3. Lightbox -------------------------------------------------------------- */
  var zoomable = document.querySelectorAll(
    '.project-body figure:not(.illustration):not(.scroll-frame):not(.project-video) img'
  );
  zoomable.forEach(function (img) {
    if (!img.closest('.carousel')) img.classList.add('zoomable'); // carousel cards open their own panel
  });

  var box = null;
  function closeBox() {
    if (!box) return;
    var old = box;
    box = null;
    old.classList.remove('is-open');
    setTimeout(function () { old.remove(); }, 300);
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e) { if (e.key === 'Escape') closeBox(); }

  document.addEventListener('click', function (event) {
    var img = event.target.closest('img.zoomable');
    if (!img) return;
    box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', img.alt || 'Image');
    var big = document.createElement('img');
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    box.appendChild(big);
    box.addEventListener('click', closeBox);
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add('is-open'); });
    document.addEventListener('keydown', onKey);
  });

  /* 4. Email me -------------------------------------------------------------- */
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="mailto:"]');
    if (!link) return;
    event.preventDefault(); // only copy the address, never open an email app

    var address = link.getAttribute('href').slice(7).split('?')[0];

    function show(message) {
      var toast = document.querySelector('.toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        toast.setAttribute('role', 'status');
        document.body.appendChild(toast);
      }
      toast.textContent = message;

      // Place it just below the clicked link, kept inside the window
      var rect = link.getBoundingClientRect();
      var margin = 12;
      var width = toast.offsetWidth;
      var left = rect.left + rect.width / 2 - width / 2;
      left = Math.max(margin, Math.min(left, document.documentElement.clientWidth - width - margin));
      toast.style.top = (rect.bottom + window.scrollY + 8) + 'px';
      toast.style.left = (left + window.scrollX) + 'px';

      toast.classList.add('is-visible');
      clearTimeout(toast.hideTimer);
      toast.hideTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 4000);
    }

    // Older or stricter browsers: copy through a hidden text box instead
    function copyFallback() {
      var box = document.createElement('textarea');
      box.value = address;
      box.setAttribute('readonly', '');
      box.style.position = 'fixed';
      box.style.opacity = '0';
      document.body.appendChild(box);
      box.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(box);
      show(ok ? 'Email address copied: ' + address : 'Email me at ' + address);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(address).then(
        function () { show('Email address copied: ' + address); },
        copyFallback
      );
    } else {
      copyFallback();
    }
  });
  /* 5. Process carousel: arrow buttons and keyboard ---------------------------- */
  document.querySelectorAll('.carousel').forEach(function (carousel) {
    var track = carousel.querySelector('.carousel-track');
    var prev = carousel.querySelector('.paddle-prev');
    var next = carousel.querySelector('.paddle-next');
    if (!track || !prev || !next) return;

    function step() {
      var card = track.querySelector('.step-card');
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    }
    function go(direction) {
      track.scrollBy({ left: direction * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
      // Hide the buttons when every card already fits on screen
      carousel.querySelector('.carousel-paddles').hidden = max <= 0;
    }

    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
  /* 6. Panels: process cards ("+") and About me tiles ("More") open their full text */
  var dialog = null;
  var opener = null;

  function closeStep() {
    if (dialog && dialog.open) dialog.close();
  }

  // nodes: the pieces to show in the panel; from: the button to return focus to
  function openPanel(nodes, from) {
    if (!window.HTMLDialogElement) return;
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'step-dialog';
      dialog.innerHTML = '<button class="step-close" type="button" aria-label="Close">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="step-dialog-body"></div>';
      document.body.appendChild(dialog);
      dialog.querySelector('.step-close').addEventListener('click', closeStep);
      // Click on the dimmed background closes it
      dialog.addEventListener('click', function (e) { if (e.target === dialog) closeStep(); });
      dialog.addEventListener('close', function () {
        document.documentElement.classList.remove('dialog-open');
        if (opener) opener.focus();
      });
    }
    var body = dialog.querySelector('.step-dialog-body');
    body.innerHTML = '';
    nodes.forEach(function (node) {
      var copy = node.cloneNode(true);
      copy.hidden = false;
      body.appendChild(copy);
    });
    var title = body.querySelector('.step-title');
    if (title) { title.id = 'step-dialog-title'; dialog.setAttribute('aria-labelledby', 'step-dialog-title'); }
    opener = from;
    document.documentElement.classList.add('dialog-open');
    dialog.showModal();
    body.scrollTop = 0;
  }

  function parts(root, selectors) {
    return selectors.map(function (sel) { return root.querySelector(sel); }).filter(Boolean);
  }

  document.addEventListener('click', function (event) {
    // Process cards: the whole card opens the step
    var card = event.target.closest('.step-card');
    if (card) {
      openPanel(parts(card, ['.step-eyebrow', '.step-title', '.step-text', '.step-media']), card.querySelector('.step-more'));
      return;
    }
    // About me tiles: "More" opens the details
    var more = event.target.closest('.tile-more');
    if (more) {
      var tile = more.closest('.about-tile');
      var nodes = parts(tile, ['.about-tile-title', '.tile-details']);
      var heading = nodes[0].cloneNode(true);
      heading.className = 'step-title';
      nodes[0] = heading;
      openPanel(nodes, more);
    }
  });
})();

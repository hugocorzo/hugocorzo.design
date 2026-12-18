/* hugocorzo.design — small interactions, loaded on every page.
   1. Header gets a thin line once you scroll
   2. Content fades and rises into view as you scroll (Apple-style)
   3. Click a project image to see it large
   4. "Email me" also copies the address (many computers have no email app set up) */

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
    '.page .prose > *'
  ];
  var items = document.querySelectorAll(selectors.join(','));

  // Stagger items that sit side by side in a grid
  items.forEach(function (el) {
    var parent = el.parentElement;
    if (parent.matches('.intro, .project-head')) {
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
  zoomable.forEach(function (img) { img.classList.add('zoomable'); });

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

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(address).then(
        function () { show('Email address copied: ' + address); },
        function () { show('Email me at ' + address); }
      );
    } else {
      show('Email me at ' + address);
    }
  });
})();

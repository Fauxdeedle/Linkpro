(function () {
  'use strict';

  var nav = document.getElementById('nav');
  if (!nav) return;

  var lightSurface = document.body.classList.contains('nav-surface-light');

  function syncNavHeight() {
    document.documentElement.style.setProperty('--site-nav-height', nav.offsetHeight + 'px');
  }

  function handleScroll() {
    if (lightSurface) {
      nav.classList.add('scrolled');
      return;
    }
    if (window.scrollY > 80) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  syncNavHeight();
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', syncNavHeight, { passive: true });
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncNavHeight).observe(nav);
  }

  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('siteMenu');
  var label = toggle ? toggle.querySelector('.nav__toggle-label') : null;

  function groupButton(item) {
    return item.querySelector('.site-menu__parent');
  }

  function setGroupOpen(item, open) {
    item.classList.toggle('is-open', open);
    var button = groupButton(item);
    if (button) button.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function markCurrent() {
    if (!menu) return;
    menu.querySelectorAll('.site-menu__item').forEach(function (item) {
      item.classList.toggle('is-current', !!item.querySelector('[aria-current="page"]'));
    });
  }

  function refreshSelection() {
    if (!menu) return;
    var selected = menu.querySelector('.site-menu__item.is-open, .site-menu__item.is-current');
    menu.classList.toggle('has-selection', !!selected);
  }

  function expandCurrent() {
    if (!menu) return;
    menu.querySelectorAll('[data-menu-group]').forEach(function (item) {
      setGroupOpen(item, item.classList.contains('is-current'));
    });
    refreshSelection();
  }

  function focusableItems() {
    var nodes = [toggle];
    if (!menu) return nodes;
    menu.querySelectorAll('a[href], button:not([tabindex="-1"])').forEach(function (el) {
      if (el.getClientRects().length > 0) nodes.push(el);
    });
    return nodes;
  }

  function setMenuOpen(open) {
    if (!toggle || !menu) return;
    menu.classList.toggle('is-open', open);
    nav.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (label) label.textContent = open ? 'Close' : 'Menu';
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      menu.querySelectorAll('[data-menu-group]').forEach(function (item) {
        setGroupOpen(item, false);
      });
      refreshSelection();
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(expandCurrent);
      });
    }
    syncNavHeight();
  }

  if (toggle && menu) {
    markCurrent();
    refreshSelection();

    toggle.addEventListener('click', function () {
      setMenuOpen(!menu.classList.contains('is-open'));
    });

    var logo = nav.querySelector('.nav__logo');
    if (logo) {
      logo.addEventListener('click', function () {
        if (menu.classList.contains('is-open')) setMenuOpen(false);
      });
    }

    var scrim = menu.querySelector('.site-menu__scrim');
    if (scrim) {
      scrim.addEventListener('click', function () {
        setMenuOpen(false);
        toggle.focus();
      });
    }

    menu.querySelectorAll('.site-menu__parent').forEach(function (button) {
      button.addEventListener('click', function () {
        var item = button.closest('.site-menu__item');
        var willOpen = !item.classList.contains('is-open');
        menu.querySelectorAll('[data-menu-group]').forEach(function (other) {
          setGroupOpen(other, other === item && willOpen);
        });
        refreshSelection();
      });
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (!menu.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggle.focus();
        return;
      }
      if (event.key !== 'Tab') return;
      var items = focusableItems();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      var href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      var target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      var offset = 80;
      var y = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('a[href="/#contact"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (event) {
      if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
        var contact = document.getElementById('contact');
        if (contact) {
          event.preventDefault();
          var offset = 80;
          var y = contact.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }
    });
  });
})();

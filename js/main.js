(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     APPLY SITE CONFIG - single source of truth for contact info
     ========================================================= */
  function applySiteConfig() {
    if (typeof SITE_CONFIG === 'undefined') return;

    document.querySelectorAll('[data-wa-msg]').forEach(function (link) {
      var msg = link.getAttribute('data-wa-msg') || '';
      link.href = 'https://wa.me/' + SITE_CONFIG.whatsappNumber +
        (msg ? '?text=' + encodeURIComponent(msg) : '');
    });

    document.querySelectorAll('[data-email-link]').forEach(function (link) {
      link.href = 'mailto:' + SITE_CONFIG.email;
      if (link.hasAttribute('data-email-text')) link.textContent = SITE_CONFIG.email;
    });

    document.querySelectorAll('[data-linkedin-link]').forEach(function (link) {
      link.href = SITE_CONFIG.linkedinUrl;
    });

    document.querySelectorAll('[data-areas-served]').forEach(function (el) {
      el.textContent = SITE_CONFIG.areasServedText;
    });
  }
  applySiteConfig();

  /* =========================================================
     CONVERSION TRACKING (fires once real GTM/GA4 IDs are added)
     ========================================================= */
  function trackEvent(eventName, params) {
    if (typeof window.dataLayer !== 'undefined') {
      window.dataLayer.push(Object.assign({ event: eventName }, params || {}));
    }
  }
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (link) {
    link.addEventListener('click', function () {
      var section = link.closest('section, header');
      var loc = (section && section.id) || link.className;
      trackEvent('whatsapp_click', { link_location: loc });
    });
  });
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (link) {
    link.addEventListener('click', function () {
      var section = link.closest('section, header');
      var loc = (section && section.id) || link.className;
      trackEvent('email_click', { link_location: loc });
    });
  });

  /* =========================================================
     PAGE-LOAD TRANSITION
     ========================================================= */
  window.addEventListener('load', function () {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-loaded');
  });

  /* =========================================================
     STICKY HEADER: shrink + shadow on scroll, scroll-progress bar,
     mobile floating-button visibility - all driven by one scroll listener
     ========================================================= */
  var header = document.getElementById('site-header');
  var fab = document.getElementById('fab-whatsapp');
  var progressBar = document.getElementById('scroll-progress');
  var lastScrolledState = false;

  function onScroll() {
    var scrollY = window.scrollY;

    var scrolled = scrollY > 8;
    if (scrolled !== lastScrolledState) {
      header.classList.toggle('is-scrolled', scrolled);
      lastScrolledState = scrolled;
    }

    if (fab) {
      var showAfter = window.innerHeight * 0.6;
      fab.classList.toggle('is-visible', scrollY > showAfter);
    }

    if (progressBar) {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      progressBar.style.width = pct + '%';
    }

    if (!reduceMotion) applyParallax();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* =========================================================
     PARALLAX - subtle depth on hero visual + founder photo
     ========================================================= */
  var parallaxEls = document.querySelectorAll('.parallax');
  function applyParallax() {
    parallaxEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      var elementMid = rect.top + rect.height / 2;
      var viewportMid = window.innerHeight / 2;
      var distance = (elementMid - viewportMid) * 0.04; // small factor = subtle
      el.style.transform = 'translateY(' + distance.toFixed(1) + 'px)';
    });
  }
  onScroll();

  /* =========================================================
     MOBILE NAV TOGGLE
     ========================================================= */
  var navToggle = document.getElementById('nav-toggle');
  var navLinks = document.getElementById('nav-links');

  function closeNav() {
    navLinks.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }
  navToggle.addEventListener('click', function () {
    var isOpen = navLinks.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeNav);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });

  /* =========================================================
     SCROLLSPY - highlight the nav link for the section in view
     ========================================================= */
  var navSectionLinks = document.querySelectorAll('[data-nav-section]');
  var spySections = [];
  navSectionLinks.forEach(function (link) {
    var id = link.getAttribute('data-nav-section');
    var section = document.getElementById(id);
    if (section) spySections.push({ id: id, el: section, link: link });
  });

  if ('IntersectionObserver' in window && spySections.length) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var match = null;
          for (var i = 0; i < spySections.length; i++) {
            if (spySections[i].el === entry.target) { match = spySections[i]; break; }
          }
          if (!match) return;
          if (entry.isIntersecting) {
            navSectionLinks.forEach(function (l) { l.classList.remove('is-active'); });
            match.link.classList.add('is-active');
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    spySections.forEach(function (s) { spyObserver.observe(s.el); });
  }

  /* =========================================================
     DARK MODE TOGGLE - persists via localStorage where available,
     falls back gracefully (no crash, just no persistence) otherwise
     ========================================================= */
  var themeToggle = document.getElementById('theme-toggle');
  function getStoredTheme() {
    try { return localStorage.getItem('vkgs-theme'); } catch (e) { return null; }
  }
  function storeTheme(value) {
    try { localStorage.setItem('vkgs-theme', value); } catch (e) { /* unavailable - session-only */ }
  }
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function setTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    storeTheme(theme);
  }
  themeToggle.setAttribute('aria-pressed', String(currentTheme() === 'dark'));
  themeToggle.addEventListener('click', function () {
    setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  });
  if (!getStoredTheme() && window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!getStoredTheme()) setTheme(e.matches ? 'dark' : 'light');
    });
  }

  /* =========================================================
     SCROLL REVEAL - with stagger for grid items (services, why-choose, faq)
     ========================================================= */
  var revealTargets = document.querySelectorAll(
    '.about__content-col, .founder__content, .service-card, .why-item, .faq-item, .final-cta__inner'
  );
  revealTargets.forEach(function (el) { el.classList.add('reveal'); });

  ['.services__grid', '.why-grid', '.faq__list'].forEach(function (gridSelector) {
    var grid = document.querySelector(gridSelector);
    if (!grid) return;
    Array.prototype.forEach.call(grid.children, function (child, index) {
      child.style.setProperty('--stagger-index', index);
    });
  });

  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealTargets.forEach(function (el) { revealObserver.observe(el); });

    var numObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          numObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.process-list__num').forEach(function (num) {
      numObserver.observe(num);
    });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
    document.querySelectorAll('.process-list__num').forEach(function (num) {
      num.classList.add('is-visible');
    });
  }

  /* =========================================================
     MOUSE-FOLLOW GLOW - subtle, desktop-only (skipped on touch via CSS)
     ========================================================= */
  if (!reduceMotion) {
    document.querySelectorAll('.glow-surface').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', x + '%');
        card.style.setProperty('--my', y + '%');
      });
    });
  }

  /* =========================================================
     MAGNETIC BUTTONS - nudge toward the cursor within a small radius
     ========================================================= */
  if (!reduceMotion) {
    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      var strength = 12;
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var x = e.clientX - (rect.left + rect.width / 2);
        var y = e.clientY - (rect.top + rect.height / 2);
        var offsetX = (x / (rect.width / 2)) * strength;
        var offsetY = (y / (rect.height / 2)) * strength;
        btn.style.transform = 'translate(' + offsetX.toFixed(1) + 'px, ' + (offsetY - 3).toFixed(1) + 'px) scale(1.02)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

  /* =========================================================
     FIELD VALIDATION HELPERS (shared by both forms)
     ========================================================= */
  var NAME_PATTERN = /^[a-zA-Z\u00C0-\u024F\u0900-\u097F' -]{2,60}$/;
  var PHONE_PATTERN = /^[+]?[\d\s().-]{7,20}$/;
  var URL_PATTERN = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/i;

  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      inputEl.setAttribute('aria-invalid', 'true');
      if (errorEl) errorEl.textContent = message;
    } else {
      inputEl.removeAttribute('aria-invalid');
      if (errorEl) errorEl.textContent = '';
    }
  }

  function validateRequiredText(inputEl, errorEl, pattern, label) {
    var value = inputEl.value.trim();
    if (!value) {
      setFieldError(inputEl, errorEl, label + ' is required.');
      return null;
    }
    if (pattern && !pattern.test(value)) {
      setFieldError(inputEl, errorEl, 'Please check this ' + label.toLowerCase() + '.');
      return null;
    }
    setFieldError(inputEl, errorEl, '');
    return value;
  }

  function validateRequiredSelect(selectEl, errorEl, label) {
    var value = selectEl.value;
    if (!value) {
      setFieldError(selectEl, errorEl, 'Please choose a ' + label.toLowerCase() + '.');
      return null;
    }
    setFieldError(selectEl, errorEl, '');
    return value;
  }

  function validateOptionalUrl(inputEl, errorEl) {
    var value = inputEl.value.trim();
    if (!value) { setFieldError(inputEl, errorEl, ''); return ''; }
    if (!URL_PATTERN.test(value)) {
      setFieldError(inputEl, errorEl, 'That doesn\'t look like a valid URL.');
      return null;
    }
    setFieldError(inputEl, errorEl, '');
    return value;
  }

  /* =========================================================
     HERO LEAD FORM - quick 2-field capture, builds a personalized
     WhatsApp deep link
     ========================================================= */
  var leadForm = document.getElementById('lead-form');
  if (leadForm) {
    var leadName = document.getElementById('lead-name');
    var leadBusiness = document.getElementById('lead-business');
    var leadNameError = document.getElementById('lead-name-error');
    var leadBusinessError = document.getElementById('lead-business-error');

    leadForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = validateRequiredText(leadName, leadNameError, NAME_PATTERN, 'Name');
      var business = validateRequiredSelect(leadBusiness, leadBusinessError, 'Business type');

      if (!name || !business) {
        (name ? leadBusiness : leadName).focus();
        return;
      }

      var message =
        'Hi VK Growth Studio, I\'m ' + name +
        ' and I run a ' + business +
        ' business. I\'d like to talk about growing it.';

      var url = 'https://wa.me/' + SITE_CONFIG.whatsappNumber + '?text=' + encodeURIComponent(message);
      trackEvent('lead_form_submit', { business_type: business });
      window.open(url, '_blank', 'noopener');
    });
  }

  /* =========================================================
     QUALIFYING FORM - progressive disclosure + full lead-qualification
     fields, builds a structured WhatsApp message and (optionally)
     posts to a real backend if SITE_CONFIG.leadApiEndpoint is set
     ========================================================= */
  var qualifyToggle = document.getElementById('qualify-toggle');
  var qualifyForm = document.getElementById('qualify-form');

  if (qualifyToggle && qualifyForm) {
    qualifyToggle.addEventListener('click', function () {
      var isHidden = qualifyForm.hasAttribute('hidden');
      if (isHidden) {
        qualifyForm.removeAttribute('hidden');
        qualifyToggle.setAttribute('aria-expanded', 'true');
        var qNameEl = document.getElementById('q-name');
        if (qNameEl) qNameEl.focus();
      } else {
        qualifyForm.setAttribute('hidden', '');
        qualifyToggle.setAttribute('aria-expanded', 'false');
      }
    });

    var qName = document.getElementById('q-name');
    var qBusiness = document.getElementById('q-business');
    var qWhatsapp = document.getElementById('q-whatsapp');
    var qBusinessType = document.getElementById('q-business-type');
    var qService = document.getElementById('q-service');
    var qBudget = document.getElementById('q-budget');
    var qWebsite = document.getElementById('q-website');
    var qDetails = document.getElementById('q-details');

    qualifyForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = validateRequiredText(qName, document.getElementById('q-name-error'), NAME_PATTERN, 'Name');
      var businessName = validateRequiredText(qBusiness, document.getElementById('q-business-error'), null, 'Business name');
      var whatsapp = validateRequiredText(qWhatsapp, document.getElementById('q-whatsapp-error'), PHONE_PATTERN, 'WhatsApp number');
      var businessType = validateRequiredSelect(qBusinessType, document.getElementById('q-business-type-error'), 'Business type');
      var serviceRequired = validateRequiredSelect(qService, document.getElementById('q-service-error'), 'Service required');
      var website = validateOptionalUrl(qWebsite, document.getElementById('q-website-error'));

      var pairs = [
        [name, qName], [businessName, qBusiness], [whatsapp, qWhatsapp],
        [businessType, qBusinessType], [serviceRequired, qService]
      ];
      var firstInvalid = null;
      for (var i = 0; i < pairs.length; i++) {
        if (!pairs[i][0]) { firstInvalid = pairs[i]; break; }
      }
      if (!firstInvalid && website === null) firstInvalid = [null, qWebsite];

      if (firstInvalid) { firstInvalid[1].focus(); return; }

      var budget = qBudget.value || 'Prefer to discuss';
      var details = qDetails.value.trim();

      var lines = [
        'Hi VK Growth Studio,', '',
        'I\'d like a website consultation.', '',
        'Name: ' + name,
        'Business: ' + businessName,
        'WhatsApp: ' + whatsapp,
        'Business Type: ' + businessType,
        'Service Required: ' + serviceRequired,
        'Budget: ' + budget
      ];
      if (website) lines.push('Website: ' + website);
      lines.push('Project Details: ' + (details || 'Not specified'));
      lines.push('', 'Please contact me.');

      var message = lines.join('\n');
      var url = 'https://wa.me/' + SITE_CONFIG.whatsappNumber + '?text=' + encodeURIComponent(message);

      trackEvent('qualified_lead_form_submit', {
        business_type: businessType,
        service_required: serviceRequired,
        budget: budget
      });

      if (SITE_CONFIG.leadApiEndpoint) {
        fetch(SITE_CONFIG.leadApiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name, businessName: businessName, whatsapp: whatsapp,
            businessType: businessType, serviceRequired: serviceRequired,
            budget: budget, website: website, projectDetails: details
          })
        }).catch(function () { /* non-blocking - WhatsApp send still proceeds below */ });
      }

      window.open(url, '_blank', 'noopener');
    });
  }

  /* =========================================================
     FOOTER YEAR
     ========================================================= */
  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

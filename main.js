/**
 * VK Growth Studio
 * Handcrafted Clean Vanilla Architecture
 */
const APP_CONFIG = window.APP_CONFIG || {};
// ==========================================================
// ⚙️ MASTER CONFIGURATION (Sirf yahan change karein)
// ==========================================================

// ==========================================================

document.addEventListener('DOMContentLoaded', () => {

  // --- GLOBAL DATA INJECTION ENGINE ---
  const injectConfigData = () => {
    // 1. Inject SEO Titles & Meta Descriptions dynamically
    document.title = APP_CONFIG.siteTitle;
    
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = APP_CONFIG.seoDescription;
    
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = APP_CONFIG.siteTitle;
    
    const twTitle = document.querySelector('meta[property="twitter:title"]');
    if (twTitle) twTitle.content = APP_CONFIG.siteTitle;

    // 2. Inject Branding Texts
    document.querySelectorAll('[data-config="agency-prefix"]').forEach(el => {
      el.textContent = APP_CONFIG.agencyPrefix;
    });
    document.querySelectorAll('[data-config="agency-accent"]').forEach(el => {
      el.textContent = APP_CONFIG.agencyAccent;
    });
    document.querySelectorAll('[data-config="agency-fullname"]').forEach(el => {
      el.textContent = APP_CONFIG.agencyFullName;
    });

    // 3. Inject Contact Links
    document.querySelectorAll('[data-config="whatsapp-link"]').forEach(link => {
      const encodedMessage = encodeURIComponent(APP_CONFIG.defaultWhatsappMessage);
      link.href = `https://wa.me/${APP_CONFIG.whatsappNumber}?text=${encodedMessage}`;
    });

    document.querySelectorAll('[data-config="email-link"]').forEach(link => {
      link.href = `mailto:${APP_CONFIG.emailAddress}`;
    });
    document.querySelectorAll('[data-config="email-text"]').forEach(el => {
      el.textContent = APP_CONFIG.emailAddress;
    });
    document.querySelectorAll('[data-config="display-phone"]').forEach(el => {
      el.textContent = APP_CONFIG.displayPhone;
    });
  };
  injectConfigData();

  // --- WHATSAPP FORM SUBMISSION LOGIC ---
  const contactForm = document.getElementById('js-contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault(); 
      
      const name = document.getElementById('client-name').value;
      const email = document.getElementById('client-email').value;
      const vertical = document.getElementById('target-vertical').value;
      const message = document.getElementById('client-message').value;
      
      const waMessage = `*New Lead: ${APP_CONFIG.agencyFullName}*%0A%0A*Name:* ${name}%0A*Email:* ${email}%0A*Vertical:* ${vertical}%0A*Objective:* ${message}`;
      const waUrl = `https://wa.me/${APP_CONFIG.whatsappNumber}?text=${waMessage}`;
      
      window.open(waUrl, '_blank');
      contactForm.reset();
    });
  }

  // Loader
  const globalLoader = document.getElementById('global-loader');
  if (globalLoader) {
    const removeLoader = () => {
      globalLoader.classList.add('fade-out');
    };
    window.addEventListener('load', removeLoader);
    setTimeout(removeLoader, 2500); 
  }

  // Theme Engine
  const themeToggleBtn = document.getElementById('js-theme-toggle');
  const bodyElement = document.body;

  const initTheme = () => {
    const cachedTheme = localStorage.getItem('vk-theme-state');
    if (cachedTheme) {
      bodyElement.className = cachedTheme;
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      bodyElement.className = prefersDark ? 'dark-theme' : 'light-theme';
    }
  };
  initTheme();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isDark = bodyElement.classList.contains('dark-theme');
      const targetTheme = isDark ? 'light-theme' : 'dark-theme';
      bodyElement.className = targetTheme;
      localStorage.setItem('vk-theme-state', targetTheme);
    });
  }

  // Cursor Glow
  const cursorGlowNode = document.getElementById('js-cursor-glow');
  if (cursorGlowNode && window.matchMedia('(pointer:fine)').matches) {
    cursorGlowNode.style.display = 'block';
    let mouseX = 0, mouseY = 0, glowX = 0, glowY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    const loop = () => {
      glowX += (mouseX - glowX) * 0.08;
      glowY += (mouseY - glowY) * 0.08;
      cursorGlowNode.style.left = `${glowX}px`;
      cursorGlowNode.style.top = `${glowY}px`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // Shared Throttled Scroll Frame Coordinator
  const navbarNode = document.getElementById('js-navbar');
  const backToTopBtn = document.getElementById('js-back-to-top');
  let scrollTicking = false;

  const handleScrollPerformance = () => {
    const currentY = window.scrollY;

    if (navbarNode) {
      if (currentY > 40) navbarNode.classList.add('scrolled');
      else navbarNode.classList.remove('scrolled');
    }

    if (backToTopBtn) {
      if (currentY > 600) backToTopBtn.classList.add('visible');
      else backToTopBtn.classList.remove('visible');
    }
    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(handleScrollPerformance);
      scrollTicking = true;
    }
  }, { passive: true });

  // Mobile Menu Layout & Focus Trap Engine
  const hamburgerBtn = document.getElementById('js-hamburger');
  const mobileDrawer = document.getElementById('js-mobile-drawer');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-item');

  if (hamburgerBtn && mobileDrawer) {
    const focusableElementsString = 'a[href], button:not([disabled])';
    
    const toggleMenu = (open) => {
      hamburgerBtn.setAttribute('aria-expanded', open);
      mobileDrawer.setAttribute('aria-hidden', !open);
      if (open) {
        mobileDrawer.classList.add('is-active');
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
          const first = mobileDrawer.querySelector(focusableElementsString);
          if (first) first.focus();
        }, 100);
      } else {
        mobileDrawer.classList.remove('is-active');
        document.body.style.overflow = '';
        hamburgerBtn.focus();
      }
    };

    hamburgerBtn.addEventListener('click', () => {
      const active = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      toggleMenu(!active);
    });

    mobileNavLinks.forEach(link => {
      link.addEventListener('click', () => toggleMenu(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hamburgerBtn.getAttribute('aria-expanded') === 'true') {
        toggleMenu(false);
      }
    });

    mobileDrawer.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const focusables = mobileDrawer.querySelectorAll(focusableElementsString);
      if (focusables.length === 0) return;
      
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          last.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    });
  }

  // Intersection Observers
  const revealElements = document.querySelectorAll('.fade-element');
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { root: null, threshold: 0.1, rootMargin: '0px 0px -20px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  // Accordion Engine
  const accordionTriggers = document.querySelectorAll('.accordion-trigger-header');
  if (accordionTriggers.length > 0) {
    const resizeObserver = new ResizeObserver(entries => {
      entries.forEach(entry => {
        const panel = entry.target;
        const trigger = panel.previousElementSibling;
        if (trigger && trigger.getAttribute('aria-expanded') === 'true') {
          panel.style.maxHeight = `${panel.scrollHeight}px`;
        }
      });
    });

    accordionTriggers.forEach(trigger => {
      const panel = trigger.nextElementSibling;
      if (panel) resizeObserver.observe(panel); 

      trigger.addEventListener('click', () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        
        accordionTriggers.forEach(sibling => {
          if (sibling !== trigger) {
            sibling.setAttribute('aria-expanded', 'false');
            if (sibling.nextElementSibling) {
              sibling.nextElementSibling.style.maxHeight = null;
              sibling.nextElementSibling.setAttribute('aria-hidden', 'true');
            }
          }
        });

        if (!expanded) {
          trigger.setAttribute('aria-expanded', 'true');
          panel.setAttribute('aria-hidden', 'false');
          panel.style.maxHeight = `${panel.scrollHeight}px`;
        } else {
          trigger.setAttribute('aria-expanded', 'false');
          panel.setAttribute('aria-hidden', 'true');
          panel.style.maxHeight = null;
        }
      });
    });
  }

  // Back To Top Click Action
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // CMP Cookie Consent Manager (GDPR Compliant Node)
  const cookieBanner = document.getElementById('js-cookie-banner');
  const cookieAcceptBtn = document.getElementById('js-cookie-accept');
  const cookieRejectBtn = document.getElementById('js-cookie-reject');

  if (cookieBanner) {
    if (document.cookie.split('; ').find(row => row.startsWith('vk_cookie_consent='))) {
      cookieBanner.classList.add('dismissed');
      cookieBanner.setAttribute('aria-hidden', 'true');
    }

    const setConsentCookie = (status) => {
      document.cookie = `vk_cookie_consent=${status}; max-age=31536000; path=/; SameSite=Lax; Secure`;
      cookieBanner.classList.add('dismissed');
      cookieBanner.setAttribute('aria-hidden', 'true');
    };

    if (cookieAcceptBtn) cookieAcceptBtn.addEventListener('click', () => setConsentCookie('accepted'));
    if (cookieRejectBtn) cookieRejectBtn.addEventListener('click', () => setConsentCookie('rejected'));
  }

  // Magnetic Buttons
  const magneticActionElements = document.querySelectorAll('.magnetic-cta-btn');
  if (window.matchMedia('(pointer:fine)').matches && magneticActionElements.length > 0) {
    magneticActionElements.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const box = btn.getBoundingClientRect();
        const offsetX = e.clientX - box.left - box.width / 2;
        const offsetY = e.clientY - box.top - box.height / 2;
        btn.style.transform = `translate(${offsetX * 0.3}px, ${offsetY * 0.3}px)`;
      });
      
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }
});
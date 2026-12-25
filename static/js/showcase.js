document.addEventListener("DOMContentLoaded", () => {
  // 1. Lightbox Preview
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  if (lightbox && lightboxImg) {
    document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        lightboxImg.src = trigger.dataset.lightboxSrc || "";
        lightboxImg.alt = trigger.dataset.lightboxTitle || "Studio preview";
        if (lightboxTitle) lightboxTitle.textContent = trigger.dataset.lightboxTitle || "";
        if (lightboxCaption) lightboxCaption.textContent = trigger.dataset.lightboxCaption || "";
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      });
    });
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });
  }

  // 2. Portfolio Category Filtering
  const filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
  const workCards = document.querySelectorAll("#portfolioGrid .work-card");
  if (filterBtns.length && workCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        workCards.forEach((card) => {
          card.classList.toggle("is-hidden", !(target === "all" || card.dataset.category === target));
        });
      });
    });
  }

  // 3. Interactive Before / After Slider
  document.querySelectorAll("[data-ba-slider]").forEach((stage) => {
    const range = stage.querySelector(".ba-range");
    const beforeWrap = stage.querySelector(".ba-before-wrap");
    const beforeImg = stage.querySelector(".ba-before");
    const handle = stage.querySelector(".ba-handle");
    if (!range || !beforeWrap || !handle) return;
    const syncWidth = () => { if (beforeImg) beforeImg.style.width = `${stage.clientWidth}px`; };
    const update = () => {
      const pct = `${range.value}%`;
      beforeWrap.style.width = pct;
      handle.style.left = pct;
    };
    syncWidth();
    update();
    range.addEventListener("input", update);

    // Smooth auto transition when the card scrolls into view; stops once touched
    let frame = 0;
    let touched = false;
    const stop = () => { touched = true; cancelAnimationFrame(frame); };
    ["pointerdown", "keydown", "input"].forEach((ev) => range.addEventListener(ev, stop));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && "IntersectionObserver" in window) {
      const stops = [50, 92, 8, 50];
      const legMs = 1300;
      const play = () => {
        let start;
        const tick = (now) => {
          if (touched) return;
          start = start || now;
          const t = (now - start) / legMs;
          const i = Math.min(Math.floor(t), stops.length - 2);
          const k = Math.min(t - i, 1);
          const ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          range.value = stops[i] + (stops[i + 1] - stops[i]) * ease;
          update();
          if (t < stops.length - 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      };
      const seen = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!touched) play();
      }, { threshold: 0.6 });
      seen.observe(stage);
    }
    window.addEventListener("resize", syncWidth);
  });

  // 4. Package Sample Kit Tabs
  const kitTabsWrap = document.querySelector("[data-kit-tabs]");
  if (kitTabsWrap) {
    const tabs = kitTabsWrap.querySelectorAll("[data-kit-target]");
    const panels = document.querySelectorAll("[data-kit-panel]");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.kitTarget;
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        panels.forEach((p) => {
          p.classList.toggle("is-active", p.dataset.kitPanel === target);
        });
      });
    });
  }

  // 5. Region-wise Auto Currency Switcher (Cloudflare CF-IPCountry + Browser Timezone fallback)
  const SUPPORTED = ["USD", "AED", "GBP", "EUR", "INR"];
  const setCookie = (cur) => {
    document.cookie = `vk_currency=${encodeURIComponent(cur)}; path=/; max-age=2592000; SameSite=Lax`;
  };

  const applyCurrency = (code, persist = true) => {
    const cur = SUPPORTED.includes(code) ? code : "USD";
    document.body.dataset.currency = cur;
    if (persist) setCookie(cur);

    document.querySelectorAll("[data-currency-select]").forEach((sel) => {
      sel.value = cur;
    });
    document.querySelectorAll("[data-currency-btn]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.currencyBtn === cur);
    });
    document.querySelectorAll("[data-price-map]").forEach((el) => {
      try {
        const map = JSON.parse(el.dataset.priceMap);
        const formatted = map[cur] || map.USD;
        if (!formatted) return;
        if (el.tagName === "OPTION" && el.dataset.optionName) {
          const name = el.dataset.optionName;
          const badge = el.textContent.includes("(Most Popular)") ? " (Most Popular)" : "";
          el.value = `${name} (${formatted})`;
          el.textContent = `${name} — ${formatted}${badge}`;
        } else {
          el.textContent = formatted;
        }
      } catch (_) {}
    });
  };

  const detectTimezoneCurrency = () => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (/Dubai|Muscat|Riyadh|Qatar|Kuwait|Bahrain/i.test(tz)) return "AED";
      if (/Kolkata|Calcutta/i.test(tz)) return "INR";
      if (/Europe\/London/i.test(tz)) return "GBP";
      if (/^Europe\//i.test(tz)) return "EUR";
    } catch (_) {}
    return "USD";
  };

  const saved = new URLSearchParams(location.search).get("currency") || (document.cookie.match(/vk_currency=([A-Z]{3})/) || [])[1];
  if (saved) {
    applyCurrency(saved, true);
  } else if (document.body.dataset.currencyDetected === "0") {
    const tzCur = detectTimezoneCurrency();
    if (tzCur !== document.body.dataset.currency) {
      applyCurrency(tzCur, true);
    }
  }

  document.querySelectorAll("[data-currency-select]").forEach((sel) => {
    sel.addEventListener("change", () => applyCurrency(sel.value, true));
  });
  document.querySelectorAll("[data-currency-btn]").forEach((btn) => {
    btn.addEventListener("click", () => applyCurrency(btn.dataset.currencyBtn, true));
  });
});

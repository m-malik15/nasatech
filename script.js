/**
 * NASA Technologies — Main JavaScript
 * main.js
 *
 * Modules
 * ───────────────────────────────────────────────────────
 *  1.  Scroll Progress Bar
 *  2.  Header — Scroll Shadow
 *  3.  Navigation — Mobile Hamburger
 *  4.  Navigation — Smooth Scroll
 *  5.  Back-to-Top Button
 *  6.  Service Tabs
 *  7.  Testimonial Slider (arrows + dots + touch + auto)
 *  8.  Scroll Reveal (IntersectionObserver)
 *  9.  Count-up Stats Animation
 * 10.  Contact Form
 * 11.  Newsletter Form
 * ───────────────────────────────────────────────────────
 */

'use strict';

// ============================================================
// UTILITIES
// ============================================================

/**
 * Shorthand querySelector
 * @param {string} selector
 * @param {Element} [ctx=document]
 * @returns {Element|null}
 */
const qs  = (selector, ctx = document) => ctx.querySelector(selector);

/**
 * Shorthand querySelectorAll → Array
 * @param {string} selector
 * @param {Element} [ctx=document]
 * @returns {Element[]}
 */
const qsa = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

/**
 * Add one or more classes to an element
 * @param {Element} el
 * @param {...string} classes
 */
const addClass    = (el, ...classes) => el?.classList.add(...classes);

/**
 * Remove one or more classes from an element
 * @param {Element} el
 * @param {...string} classes
 */
const removeClass = (el, ...classes) => el?.classList.remove(...classes);

/**
 * Toggle a class on an element
 * @param {Element} el
 * @param {string} cls
 * @param {boolean} [force]
 */
const toggleClass = (el, cls, force) => el?.classList.toggle(cls, force);


// ============================================================
// 1. SCROLL PROGRESS BAR
// ============================================================

/**
 * Updates the thin progress bar at the very top of the page
 * to reflect how far the user has scrolled through the document.
 */
function initProgressBar() {
  const bar = qs('#progress-bar');
  if (!bar) return;

  function update() {
    const scrolled = window.scrollY;
    const total    = document.body.scrollHeight - window.innerHeight;
    bar.style.width = total > 0 ? `${(scrolled / total) * 100}%` : '0%';
  }

  window.addEventListener('scroll', update, { passive: true });
}


// ============================================================
// 2. HEADER — SCROLL SHADOW
// ============================================================

/**
 * Adds a 'scrolled' class to the header once the user scrolls
 * past 50 px, enhancing the shadow for depth.
 */
function initHeaderScroll() {
  const header = qs('#header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    toggleClass(header, 'scrolled', window.scrollY > 50);
  }, { passive: true });
}


// ============================================================
// 3. NAVIGATION — MOBILE HAMBURGER
// ============================================================

/**
 * Toggles the mobile nav drawer open/closed when the hamburger
 * button is clicked, and collapses it when any nav link is tapped.
 */
function initMobileNav() {
  const hamburger = qs('#hamburger');
  const navLinks  = qs('#navLinks');
  if (!hamburger || !navLinks) return;

  const iconEl = qs('i', hamburger);

  function openNav() {
    addClass(navLinks, 'open');
    iconEl.className = 'fas fa-times';
    hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeNav() {
    removeClass(navLinks, 'open');
    iconEl.className = 'fas fa-bars';
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeNav() : openNav();
  });

  // Close when any link is activated
  qsa('a', navLinks).forEach(link => {
    link.addEventListener('click', closeNav);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      closeNav();
    }
  });
}


// ============================================================
// 4. NAVIGATION — SMOOTH SCROLL
// ============================================================

/**
 * Intercepts clicks on all anchor links that reference an
 * on-page id (#section) and scrolls smoothly to the target,
 * accounting for the fixed header height.
 */
function initSmoothScroll() {
  const HEADER_OFFSET = 80; // px — matches header height + small buffer

  qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href   = anchor.getAttribute('href');
      const target = qs(href);
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}


// ============================================================
// 5. BACK-TO-TOP BUTTON
// ============================================================

/**
 * Shows the back-to-top button once the user has scrolled
 * more than 300 px down the page, hides it otherwise.
 */
function initBackToTop() {
  const btn = qs('#btt');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    toggleClass(btn, 'show', window.scrollY > 300);
  }, { passive: true });
}


// ============================================================
// 6. SERVICE TABS
// ============================================================

/**
 * Manages the tabbed service-detail section.
 * Clicking a tab button activates the corresponding panel
 * and updates aria-selected attributes for accessibility.
 */
function initServiceTabs() {
  const tabs   = qsa('.svc-tab');
  const panels = qsa('.svc-panel');
  if (!tabs.length) return;

  /**
   * Activate a single tab + its associated panel
   * @param {Element} activeTab
   */
  function activateTab(activeTab) {
    const key = activeTab.dataset.svc;

    // Deactivate all tabs
    tabs.forEach(tab => {
      removeClass(tab, 'active');
      tab.setAttribute('aria-selected', 'false');
    });

    // Hide all panels
    panels.forEach(panel => removeClass(panel, 'active'));

    // Activate the chosen tab
    addClass(activeTab, 'active');
    activeTab.setAttribute('aria-selected', 'true');

    // Show the matching panel
    const targetPanel = qs(`.svc-panel[data-panel="${key}"]`);
    if (targetPanel) addClass(targetPanel, 'active');
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab));
  });
}


// ============================================================
// 7. TESTIMONIAL SLIDER
// ============================================================

/**
 * Fully featured testimonial carousel supporting:
 *  - Previous / Next arrow buttons
 *  - Clickable dot indicators
 *  - Touch / swipe on mobile
 *  - Auto-advance every 6 seconds (pauses on hover)
 */
function initTestimonialSlider() {
  const slider = qs('#tSlider');
  const track  = qs('#tTrack');
  const dots   = qsa('.t-dot');
  const prevBtn = qs('#tPrev');
  const nextBtn = qs('#tNext');

  if (!slider || !track) return;

  const SLIDE_COUNT  = qs('.t-slide', track)
    ? track.querySelectorAll('.t-slide').length
    : 0;

  if (SLIDE_COUNT < 2) return;

  let current = 0;
  let autoTimer;

  /**
   * Move the slider to a specific index
   * @param {number} index
   */
  function goTo(index) {
    current = (index + SLIDE_COUNT) % SLIDE_COUNT;
    track.style.transform = `translateX(-${current * 100}%)`;

    dots.forEach((dot, i) => {
      toggleClass(dot, 'on', i === current);
      dot.setAttribute('aria-current', i === current ? 'true' : 'false');
    });
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  // Arrow buttons
  nextBtn?.addEventListener('click', next);
  prevBtn?.addEventListener('click', prev);

  // Dot indicators
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
    dot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') goTo(i);
    });
  });

  // Touch / swipe support
  let touchStartX = 0;
  const SWIPE_THRESHOLD = 40; // minimum px to register a swipe

  slider.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > SWIPE_THRESHOLD) {
      dx < 0 ? next() : prev();
    }
  }, { passive: true });

  // Auto-advance
  function startAuto() {
    autoTimer = setInterval(next, 6000);
  }

  function stopAuto() {
    clearInterval(autoTimer);
  }

  slider.addEventListener('mouseenter', stopAuto);
  slider.addEventListener('mouseleave', startAuto);
  slider.addEventListener('focusin',   stopAuto);
  slider.addEventListener('focusout',  startAuto);

  startAuto();
}


// ============================================================
// 8. SCROLL REVEAL
// ============================================================

/**
 * Uses IntersectionObserver to add an 'in' class to any element
 * with the 'reveal' class when it enters the viewport, triggering
 * a CSS fade-up transition defined in the stylesheet.
 * Elements are unobserved after first reveal (animate once).
 */
function initScrollReveal() {
  if (!('IntersectionObserver' in window)) {
    // Fallback: show all revealed elements immediately
    qsa('.reveal').forEach(el => addClass(el, 'in'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        // Stagger siblings by index * 90ms
        setTimeout(() => addClass(entry.target, 'in'), idx * 90);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px',
  });

  qsa('.reveal').forEach(el => observer.observe(el));
}


// ============================================================
// 9. COUNT-UP STATS ANIMATION
// ============================================================

/**
 * Animates each stat number from 0 up to its data-target value
 * when the stats strip scrolls into view.
 * Reads data-suffix from the element to append the correct unit.
 *
 * @param {Element} el      - The element whose textContent to animate
 * @param {number}  target  - The final numeric value
 * @param {string}  suffix  - The text appended after the number (e.g. '+', '%')
 */
function countUp(el, target, suffix = '') {
  const DURATION = 1500; // ms
  const STEPS    = 60;
  const interval = DURATION / STEPS;
  const increment = target / STEPS;
  let current = 0;

  const timer = setInterval(() => {
    current = Math.min(current + increment, target);
    el.textContent = Math.round(current) + suffix;

    if (current >= target) {
      el.textContent = target + suffix;
      clearInterval(timer);
    }
  }, interval);
}

/**
 * Observes the stats strip container and triggers count-up
 * animations for all stat numbers within it once it enters view.
 */
function initStatsCountUp() {
  const strip = qs('#statsStrip');
  if (!strip) return;

  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        qsa('.stat-num[data-target]', entry.target).forEach(el => {
          const target = parseInt(el.dataset.target, 10);
          const suffix = el.dataset.suffix || '';
          countUp(el, target, suffix);
        });
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.5,
    rootMargin: '0px',
  });

  observer.observe(strip);
}


// ============================================================
// 10. CONTACT FORM
// ============================================================

/**
 * Handles contact form submission with client-side validation.
 * Shows a success or error alert and resets the form on success.
 */
function initContactForm() {
  const form   = qs('#contactForm');
  const okEl   = qs('#fOk');
  const errEl  = qs('#fErr');
  if (!form) return;

  const FIELD_IDS = ['c-name', 'c-email', 'c-subject', 'c-message'];

  /** @returns {boolean} true if all fields have non-empty trimmed values */
  function isValid() {
    return FIELD_IDS.every(id => {
      const field = qs(`#${id}`);
      return field && field.value.trim().length > 0;
    });
  }

  /** Show an alert element for a given duration then hide it */
  function showAlert(el, durationMs = 5000) {
    addClass(el, 'show');
    setTimeout(() => removeClass(el, 'show'), durationMs);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (isValid()) {
      // TODO: Replace with real API call (e.g. fetch('/api/contact', { method:'POST', body: new FormData(form) }))
      showAlert(okEl, 5500);
      removeClass(errEl, 'show');
      form.reset();
    } else {
      showAlert(errEl, 4000);
      removeClass(okEl, 'show');
    }
  });
}


// ============================================================
// 11. NEWSLETTER FORM
// ============================================================

/**
 * Handles the footer newsletter subscription form.
 * Provides a confirmation alert and resets the input.
 */
function initNewsletterForm() {
  const form = qs('#newsletterForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // TODO: Replace with real API subscription call
    alert("Thanks for subscribing! We'll keep you updated.");
    form.reset();
  });
}


// ============================================================
// INIT — Run all modules once the DOM is ready
// ============================================================


// ============================================================
// ARC DIAGRAM — Segment hover & click interactions
// ============================================================

const ARC_SERVICES = {
  managed: {
    name:  'IT Managed Services & Cloud',
    icon:  'fas fa-cloud',
    color: '#00A8A8',
    desc:  'Full cloud & identity management, 24/7 monitoring, helpdesk support'
  },
  cyber: {
    name:  'Cyber Security',
    icon:  'fas fa-shield-alt',
    color: '#F97316',
    desc:  'EDR, email security, firewall management & compliance'
  },
  comms: {
    name:  'Unified Communications',
    icon:  'fas fa-phone-alt',
    color: '#84CC16',
    desc:  'VoIP, Microsoft Teams Voice, hosted PBX & mobile softphone'
  },
  network: {
    name:  'Networking & Connectivity',
    icon:  'fas fa-network-wired',
    color: '#8B5CF6',
    desc:  'SD-WAN, leased lines, Wi-Fi 6, structured cabling'
  },
  print: {
    name:  'Managed Print',
    icon:  'fas fa-print',
    color: '#F59E0B',
    desc:  'Fleet management, toner replenishment, cost control'
  }
};

function initArcDiagram() {
  const segments = qsa('.arc-seg');
  const card     = qs('#arcInfoCard');
  const cardIcon = qs('#arcInfoIcon');
  const cardName = qs('#arcInfoName');
  const cardDesc = qs('#arcInfoDesc');

  if (!segments.length || !card) return;

  let currentActive = 'managed';

  function setActive(key) {
    currentActive = key;
    segments.forEach(seg => {
      toggleClass(seg, 'arc-seg--active', seg.dataset.seg === key);
    });
  }

  function showCard(key) {
    const svc = ARC_SERVICES[key];
    if (!svc) return;
    cardIcon.style.background = svc.color + '30';
    cardIcon.style.color      = svc.color;
    cardIcon.innerHTML        = `<i class="${svc.icon}" aria-hidden="true"></i>`;
    cardName.textContent      = svc.name;
    cardDesc.textContent      = svc.desc;
    addClass(card, 'visible');
  }

  function hideCard() {
    removeClass(card, 'visible');
  }

  segments.forEach(seg => {
    const key = seg.dataset.seg;

    seg.addEventListener('mouseenter', () => {
      setActive(key);
      showCard(key);
    });

    seg.addEventListener('mouseleave', () => {
      setActive(currentActive);
      hideCard();
    });

    seg.addEventListener('click', () => {
      const tab = qs(`.svc-tab[data-svc="${key}"]`);
      if (tab) tab.click();
      const target = qs('#services-detail');
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  setActive('managed');
}

// ============================================================
// 12. HERO — FULL VIEWPORT SLIDER
// ============================================================

function initHeroSlider() {
  const slides   = qsa('.hs-slide');
  const dots     = qsa('.hs-dot');
  const prevBtn  = qs('#hsPrev');
  const nextBtn  = qs('#hsNext');
  const fillEl   = qs('#hsProgressFill');
  const sliderEl = qs('.hero');

  if (!slides.length) return;

  const TOTAL    = slides.length;
  const DURATION = 6000; // ms per slide
  let current    = 0;
  let startTime  = null;
  let rafId      = null;
  let paused     = false;
  let touchStartX = 0;

  function goTo(index) {
    // Deactivate current
    removeClass(slides[current], 'hs-slide--active');
    slides[current].setAttribute('aria-hidden', 'true');
    toggleClass(dots[current], 'hs-dot--on', false);
    dots[current].setAttribute('aria-selected', 'false');

    current = (index + TOTAL) % TOTAL;

    // Activate next
    addClass(slides[current], 'hs-slide--active');
    slides[current].setAttribute('aria-hidden', 'false');
    toggleClass(dots[current], 'hs-dot--on', true);
    dots[current].setAttribute('aria-selected', 'true');

    // Reset progress
    startTime = null;
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  // RAF-based progress bar
  function tick(timestamp) {
    if (paused) { rafId = requestAnimationFrame(tick); return; }
    if (!startTime) startTime = timestamp;

    const elapsed = timestamp - startTime;
    const pct     = Math.min((elapsed / DURATION) * 100, 100);

    if (fillEl) fillEl.style.width = pct + '%';

    if (elapsed >= DURATION) {
      next();
    }

    rafId = requestAnimationFrame(tick);
  }

  // Controls
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startTime = null; });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startTime = null; });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i); startTime = null; });
  });

  // Pause on hover/focus
  if (sliderEl) {
    sliderEl.addEventListener('mouseenter', () => { paused = true; });
    sliderEl.addEventListener('mouseleave', () => { paused = false; startTime = null; });
    sliderEl.addEventListener('focusin',    () => { paused = true; });
    sliderEl.addEventListener('focusout',   () => { paused = false; startTime = null; });
  }

  // Touch swipe
  if (sliderEl) {
    sliderEl.addEventListener('touchstart', e => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    sliderEl.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? next() : prev();
        startTime = null;
      }
    }, { passive: true });
  }

  // Keyboard
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { prev(); startTime = null; }
    if (e.key === 'ArrowRight') { next(); startTime = null; }
  });

  // Boot
  goTo(0);
  rafId = requestAnimationFrame(tick);
}

document.addEventListener('DOMContentLoaded', () => {
  initProgressBar();
  initHeaderScroll();
  initMobileNav();
  initSmoothScroll();
  initBackToTop();
  initServiceTabs();
  initTestimonialSlider();
  initScrollReveal();
  initStatsCountUp();
  initContactForm();
  initNewsletterForm();
  initArcDiagram();
  initHeroSlider();
});
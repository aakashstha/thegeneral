/* ============================================================
   THE GENERAL CAFÉ — script.js
   ============================================================ */


/* ============================================================
   1. PAGE LOADER
   ============================================================ */
(function initLoader() {
  const loader = document.getElementById('loader');
  document.body.classList.add('loading');

  window.addEventListener('load', () => {
    // Brief delay so the animation completes gracefully
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.classList.remove('loading');
    }, 600);
  });
})();


/* ============================================================
   2. CURRENT YEAR (Footer)
   ============================================================ */
(function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ============================================================
   3. STICKY NAVBAR
   ============================================================ */
(function initStickyNav() {
  const nav = document.getElementById('nav');
  const SCROLL_THRESHOLD = 40;

  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run once on init
})();


/* ============================================================
   4. ACTIVE NAV LINK (highlight on scroll)
   ============================================================ */
(function initActiveNav() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav__link:not(.nav__link--cta)');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          const href = link.getAttribute('href');
          link.classList.toggle('active', href === `#${id}`);
        });
      });
    },
    { rootMargin: '-50% 0px -50% 0px' }
  );

  sections.forEach((section) => observer.observe(section));
})();


/* ============================================================
   5. MOBILE MENU TOGGLE
   ============================================================ */
(function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (!hamburger || !navLinks) return;

  function toggleMenu(open) {
    hamburger.classList.toggle('open', open);
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    // Prevent body scroll when menu is open
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.contains('open');
    toggleMenu(!isOpen);
  });

  // Close when a nav link is clicked
  navLinks.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hamburger.classList.contains('open')) {
      toggleMenu(false);
    }
  });
})();


/* ============================================================
   6. SMOOTH SCROLL (polyfill for #anchor links)
   ============================================================ */
(function initSmoothScroll() {
  const NAV_OFFSET = 72; // matches --nav-height

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ============================================================
   7. FADE-IN ON SCROLL (Intersection Observer)
   ============================================================ */
(function initFadeIn() {
  const elements = document.querySelectorAll('.fade-in');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // Fire once
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
})();


/* ============================================================
   8. MENU TABS
   ============================================================ */
(function initMenuTabs() {
  const tabs    = document.querySelectorAll('.menu__tab');
  const grids   = document.querySelectorAll('.menu__grid');

  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const category = tab.dataset.category;

      // Update tab active state
      tabs.forEach((t) => {
        t.classList.toggle('menu__tab--active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });

      // Show/hide grids
      grids.forEach((grid) => {
        const isTarget = grid.id === category;
        grid.classList.toggle('menu__grid--hidden', !isTarget);

        // Re-trigger fade-in for cards in newly shown grid
        if (isTarget) {
          grid.querySelectorAll('.fade-in').forEach((card) => {
            card.classList.remove('visible');
            // Force reflow so the CSS transition fires
            void card.offsetWidth;
            setTimeout(() => card.classList.add('visible'), 30);
          });
        }
      });
    });
  });

  // Ensure default tab's cards are visible on load
  document.querySelectorAll('#starters .fade-in').forEach((card) => {
    card.classList.add('visible');
  });
})();


/* ============================================================
   9. FORM VALIDATION
   ============================================================ */
(function initFormValidation() {
  const form      = document.getElementById('reservationForm');
  const success   = document.getElementById('formSuccess');

  if (!form) return;

  // Field-level validator map: field id → validation function
  const validators = {
    resName: {
      errorId: 'nameError',
      validate(value) {
        if (!value.trim()) return 'Please enter your full name.';
        if (value.trim().length < 2) return 'Name must be at least 2 characters.';
        return '';
      },
    },
    resEmail: {
      errorId: 'emailError',
      validate(value) {
        if (!value.trim()) return 'Please enter your email address.';
        // RFC-compliant-ish regex
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return 'Please enter a valid email address.';
        }
        return '';
      },
    },
    resDate: {
      errorId: 'dateError',
      validate(value) {
        if (!value) return 'Please select a date.';
        const selected = new Date(value);
        const today    = new Date();
        today.setHours(0, 0, 0, 0);
        if (selected < today) return 'Please choose a future date.';
        return '';
      },
    },
    resTime: {
      errorId: 'timeError',
      validate(value) {
        if (!value) return 'Please select a time.';
        return '';
      },
    },
    resGuests: {
      errorId: 'guestsError',
      validate(value) {
        if (!value) return 'Please select number of guests.';
        return '';
      },
    },
  };

  function showError(errorId, message) {
    const el = document.getElementById(errorId);
    if (!el) return;
    el.textContent = message;
  }

  function setInvalid(inputId, invalid) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.classList.toggle('invalid', invalid);
  }

  function validateField(id) {
    const cfg   = validators[id];
    const input = document.getElementById(id);
    if (!cfg || !input) return true;

    const error = cfg.validate(input.value);
    showError(cfg.errorId, error);
    setInvalid(id, !!error);
    return !error;
  }

  // Real-time validation on blur
  Object.keys(validators).forEach((id) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('blur', () => validateField(id));
      input.addEventListener('input', () => {
        // Clear error as user types (if field was already marked invalid)
        if (input.classList.contains('invalid')) validateField(id);
      });
    }
  });

  // Submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const allValid = Object.keys(validators)
      .map((id) => validateField(id))
      .every(Boolean);

    if (!allValid) return;

    // Simulate async submission
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    setTimeout(() => {
      form.reset();
      form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
      success.hidden = false;
      success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      submitBtn.textContent = 'Confirm Reservation';
      submitBtn.disabled = false;

      // Auto-hide success message after 8 seconds
      setTimeout(() => { success.hidden = true; }, 8000);
    }, 1200);
  });
})();

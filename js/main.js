/* =========================================================
   MONOLITH — KARA İç Mimarlık
   Main JavaScript
   ========================================================= */

'use strict';

/* =========================================================
   1. NAVBAR SCROLL BEHAVIOR
   ========================================================= */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const SCROLL_THRESHOLD = 50;

  function onScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on init
})();


/* =========================================================
   2. HAMBURGER MENU
   ========================================================= */
(function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const mobileLinks = document.querySelectorAll('.mobile-nav a');

  if (!hamburger || !mobileNav) return;

  function closeMenu() {
    hamburger.classList.remove('active');
    mobileNav.classList.remove('open');
    document.body.style.overflow = '';
    hamburger.setAttribute('aria-expanded', 'false');
  }

  function openMenu() {
    hamburger.classList.add('active');
    mobileNav.classList.add('open');
    document.body.style.overflow = 'hidden';
    hamburger.setAttribute('aria-expanded', 'true');
  }

  hamburger.addEventListener('click', function () {
    const isOpen = mobileNav.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close on link click
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
      closeMenu();
    }
  });
})();


/* =========================================================
   3. SCROLL REVEAL — INTERSECTION OBSERVER
   ========================================================= */
(function initScrollReveal() {
  const revealElements = document.querySelectorAll(
    '.reveal, .reveal-left, .reveal-right'
  );

  if (!revealElements.length) return;
  if (!('IntersectionObserver' in window)) {
    // Fallback: make everything visible
    revealElements.forEach(function (el) { el.classList.add('visible'); });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -60px 0px',
    }
  );

  revealElements.forEach(function (el) {
    observer.observe(el);
  });
})();


/* =========================================================
   4. STATS COUNTER ANIMATION
   ========================================================= */
(function initStatsCounter() {
  const statNumbers = document.querySelectorAll('[data-count]');
  if (!statNumbers.length) return;

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateCount(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1800;
    let startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutExpo(progress);
      const current = Math.round(eased * target);

      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
        el.closest('.stat-item').classList.add('counted');
      }
    }

    requestAnimationFrame(step);
  }

  if (!('IntersectionObserver' in window)) {
    statNumbers.forEach(function (el) { animateCount(el); });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  statNumbers.forEach(function (el) {
    observer.observe(el);
  });
})();


/* =========================================================
   5. SMOOTH SCROLL FOR NAV LINKS
   ========================================================= */
(function initSmoothScroll() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const navHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height'),
        10
      ) || 72;

      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* =========================================================
   6. ACTIVE NAV LINK HIGHLIGHTING ON SCROLL
   ========================================================= */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  if (!sections.length || !navLinks.length) return;

  function updateActiveLink() {
    const scrollY = window.scrollY;
    const navHeight = 72;

    let current = '';

    sections.forEach(function (section) {
      const top = section.offsetTop - navHeight - 80;
      const bottom = top + section.offsetHeight;

      if (scrollY >= top && scrollY < bottom) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      const href = link.getAttribute('href').replace('#', '');
      if (href === current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
})();


/* =========================================================
   7. MARQUEE — ENSURE SMOOTH INFINITE SCROLL
   ========================================================= */
(function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track) return;

  // Duplicate content if needed for seamless loop
  const items = track.innerHTML;
  track.innerHTML = items + items; // CSS handles 50% translate

  // Pause on hover is handled in CSS via animation-play-state
})();


/* =========================================================
   8. CONTACT FORM — BASIC VALIDATION & SUBMIT
   ========================================================= */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const nameEl    = form.querySelector('[name="name"]');
    const emailEl   = form.querySelector('[name="email"]');
    const messageEl = form.querySelector('[name="message"]');
    const btn       = form.querySelector('.btn-submit');

    let valid = true;

    function setError(el, msg) {
      el.style.borderColor = '#c0392b';
      valid = false;
    }

    function clearError(el) {
      el.style.borderColor = '';
    }

    clearError(nameEl); clearError(emailEl); clearError(messageEl);

    if (!nameEl.value.trim()) setError(nameEl, 'İsim gereklidir');
    if (!emailEl.value.trim() || !emailEl.value.includes('@')) setError(emailEl, 'Geçerli e-posta giriniz');
    if (!messageEl.value.trim()) setError(messageEl, 'Mesaj gereklidir');

    if (!valid) return;

    const originalText = btn.innerHTML;
    btn.innerHTML = 'GÖNDERİLİYOR...';
    btn.disabled = true;
    btn.style.opacity = '0.7';

    // Simulate async send
    setTimeout(function () {
      btn.innerHTML = 'GÖNDERILDI ✓';
      btn.style.borderColor = '#4caf50';
      btn.style.color = '#4caf50';
      btn.style.opacity = '1';
      form.reset();

      setTimeout(function () {
        btn.innerHTML = originalText;
        btn.style.borderColor = '';
        btn.style.color = '';
        btn.disabled = false;
      }, 3000);
    }, 1200);
  });
})();


/* =========================================================
   9. CURSOR TRAIL (DESKTOP) — SUBTLE GOLD DOT
   ========================================================= */
(function initCursorEffect() {
  if (window.matchMedia('(pointer: coarse)').matches) return; // skip touch

  const cursor = document.createElement('div');
  cursor.style.cssText = [
    'position: fixed',
    'width: 6px',
    'height: 6px',
    'border-radius: 50%',
    'background: #C8A96E',
    'pointer-events: none',
    'z-index: 9999',
    'opacity: 0',
    'transform: translate(-50%, -50%)',
    'transition: opacity 0.3s ease, transform 0.1s ease',
    'mix-blend-mode: screen',
  ].join(';');

  const cursorOuter = document.createElement('div');
  cursorOuter.style.cssText = [
    'position: fixed',
    'width: 32px',
    'height: 32px',
    'border-radius: 50%',
    'border: 1px solid rgba(200,169,110,0.35)',
    'pointer-events: none',
    'z-index: 9998',
    'opacity: 0',
    'transform: translate(-50%, -50%)',
    'transition: opacity 0.3s ease, left 0.15s ease, top 0.15s ease, width 0.3s ease, height 0.3s ease',
  ].join(';');

  document.body.appendChild(cursor);
  document.body.appendChild(cursorOuter);

  let mx = 0, my = 0;

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;

    cursor.style.opacity = '1';
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';

    cursorOuter.style.opacity = '1';
    cursorOuter.style.left = mx + 'px';
    cursorOuter.style.top  = my + 'px';
  });

  document.addEventListener('mouseleave', function () {
    cursor.style.opacity = '0';
    cursorOuter.style.opacity = '0';
  });

  // Grow on hover over interactive elements
  const interactives = document.querySelectorAll(
    'a, button, .project-card, .service-card, input, textarea'
  );

  interactives.forEach(function (el) {
    el.addEventListener('mouseenter', function () {
      cursorOuter.style.width  = '52px';
      cursorOuter.style.height = '52px';
      cursorOuter.style.borderColor = 'rgba(200,169,110,0.55)';
    });
    el.addEventListener('mouseleave', function () {
      cursorOuter.style.width  = '32px';
      cursorOuter.style.height = '32px';
      cursorOuter.style.borderColor = 'rgba(200,169,110,0.35)';
    });
  });
})();


/* =========================================================
   10. HERO TITLE ANIMATION — ENSURE FONTS LOADED
   ========================================================= */
(function initHeroAnimation() {
  const titleInners = document.querySelectorAll('.hero-title-inner');

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      titleInners.forEach(function (el) {
        el.style.animationPlayState = 'running';
      });
    });
  }
})();


/* =========================================================
   11. PARALLAX — SUBTLE HERO BG PARALLAX
   ========================================================= */
(function initParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;

  let ticking = false;

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(function () {
        const y = window.scrollY;
        if (y < window.innerHeight) {
          heroBg.style.transform = 'translateY(' + (y * 0.25) + 'px)';
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

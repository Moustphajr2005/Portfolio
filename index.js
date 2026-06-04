/* ============================================
   PORTFOLIO — DEV.DAKAR
   index.js — Interactions & Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ─── CUSTOM CURSOR ───────────────────────────
  const cursor = document.getElementById('cursor');
  const cursorTrail = document.getElementById('cursorTrail');
  let mouseX = 0, mouseY = 0;
  let trailX = 0, trailY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
  });

  // Smooth trail animation
  function animateTrail() {
    trailX += (mouseX - trailX) * 0.12;
    trailY += (mouseY - trailY) * 0.12;
    cursorTrail.style.left = trailX + 'px';
    cursorTrail.style.top = trailY + 'px';
    requestAnimationFrame(animateTrail);
  }
  animateTrail();

  // Cursor grow on interactive elements
  const interactives = document.querySelectorAll('a, button, .project-card, .skill-card, .hobby-card');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '18px';
      cursor.style.height = '18px';
      cursor.style.background = 'transparent';
      cursor.style.border = '2px solid var(--accent)';
      cursorTrail.style.width = '48px';
      cursorTrail.style.height = '48px';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '10px';
      cursor.style.height = '10px';
      cursor.style.background = 'var(--accent)';
      cursor.style.border = 'none';
      cursorTrail.style.width = '28px';
      cursorTrail.style.height = '28px';
    });
  });

  // ─── NAVBAR SCROLL + ACTIVE SECTION ──────────
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('data-section') === entry.target.id) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { threshold: 0.3, rootMargin: '-80px 0px -60% 0px' });

  sections.forEach(s => navObserver.observe(s));

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  // ─── MOBILE NAV TOGGLE ────────────────────────
  const navToggle = document.getElementById('navToggle');
  const navLinksList = document.querySelector('.nav-links');

  navToggle.addEventListener('click', () => {
    navLinksList.classList.toggle('open');
    const spans = navToggle.querySelectorAll('span');
    if (navLinksList.classList.contains('open')) {
      spans[0].style.transform = 'translateY(6px) rotate(45deg)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'translateY(-6px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  navLinksList.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinksList.classList.remove('open');
      const spans = navToggle.querySelectorAll('span');
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  // ─── REVEAL ON SCROLL ─────────────────────────
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);

        // Trigger child effects
        const card = entry.target;
        if (card.classList.contains('skill-card')) {
          const fill = card.querySelector('.skill-fill');
          if (fill) {
            setTimeout(() => {
              fill.style.width = fill.dataset.width;
            }, 200);
          }
        }
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  // ─── COUNTER ANIMATION ────────────────────────
  const statNums = document.querySelectorAll('.stat-num[data-target]');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        animateCounter(el, 0, target, 1000);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNums.forEach(n => counterObserver.observe(n));

  function animateCounter(el, start, end, duration) {
    const startTime = performance.now();
    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo
      const eased = 1 - Math.pow(2, -10 * progress);
      el.textContent = Math.floor(eased * (end - start) + start);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = end + (end >= 7 ? '+' : '');
    }
    requestAnimationFrame(update);
  }

  // ─── SKILL BARS INIT ──────────────────────────
  // Bars animate when card becomes visible (handled in revealObserver above)
  // Also trigger for any already-visible skill cards
  document.querySelectorAll('.skill-card.visible .skill-fill').forEach(fill => {
    fill.style.width = fill.dataset.width;
  });

  // ─── TYPING EFFECT on code block ─────────────
  const codeContent = document.querySelector('.code-content code');
  if (codeContent) {
    const originalHTML = codeContent.innerHTML;

    const codeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          codeContent.innerHTML = '';
          typeCode(codeContent, originalHTML);
          codeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    codeObserver.observe(codeContent);
  }

  function typeCode(el, html) {
    // Parse HTML and type character by character keeping tags intact
    const temp = document.createElement('div');
    temp.innerHTML = html;
    const text = temp.innerHTML;
    let i = 0;
    el.innerHTML = '';

    function typeNext() {
      if (i >= text.length) return;

      if (text[i] === '<') {
        // Find end of tag
        const end = text.indexOf('>', i);
        if (end !== -1) {
          el.innerHTML += text.slice(i, end + 1);
          i = end + 1;
        } else {
          el.innerHTML += text[i++];
        }
        typeNext(); // Tags don't count as characters to type slowly
      } else {
        el.innerHTML += text[i++];
        setTimeout(typeNext, 12 + Math.random() * 18);
      }
    }
    typeNext();
  }

  // ─── SMOOTH SCROLL ────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ─── PROJECT CARDS TILT ───────────────────────
  const projectCards = document.querySelectorAll('.project-card');

  projectCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-5px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ─── PARALLAX HERO GRID ───────────────────────
  const heroGrid = document.querySelector('.hero-bg-grid');
  if (heroGrid) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      heroGrid.style.transform = `translateY(${scrolled * 0.2}px)`;
    }, { passive: true });
  }

  // ─── ACTIVE SECTION GLOW ─────────────────────
  // Add subtle orange glow to section when entering viewport
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.setProperty('--section-active', '1');
      } else {
        entry.target.style.setProperty('--section-active', '0');
      }
    });
  }, { threshold: 0.1 });

  sections.forEach(s => sectionObserver.observe(s));

  // ─── FOOTER YEAR ─────────────────────────────
  const yearEl = document.querySelector('.footer-copy');
  if (yearEl) {
    yearEl.textContent = `© ${new Date().getFullYear()} — Fait avec 💻 à Dakar, Sénégal`;
  }

  // ─── PAGE LOAD ANIMATION ─────────────────────
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.body.style.opacity = '1';
    }, 100);
  });

  // Fallback if load fires before listener
  if (document.readyState === 'complete') {
    setTimeout(() => { document.body.style.opacity = '1'; }, 100);
  }

  console.log('%c[DEV.DAKAR] Portfolio chargé ✓', 'color: #ff6b2b; font-family: monospace; font-size: 14px;');
});
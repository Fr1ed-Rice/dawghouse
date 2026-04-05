/**
 * app.js — General site utilities: nav toggle, active link, page-in animation.
 */

(function () {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── nav mobile toggle ────────────────────────────────────────
  function initNav() {
    const toggle = document.querySelector('.nav-toggle');
    const links  = document.querySelector('.nav-links');
    if (!toggle || !links) return;

    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    // close on link click
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // ── mark current nav link active ────────────────────────────
  function markActive() {
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(a => {
      const href = a.getAttribute('href');
      a.classList.toggle('active',
        href === page ||
        (page === '' && href === 'index.html') ||
        (page === 'index.html' && href === 'index.html')
      );
    });
  }

  // ── page enter animation ─────────────────────────────────────
  function pageIn() {
    if (REDUCED || !window.anime) return;

    const els = document.querySelectorAll(
      '.hero-eyebrow, .hero-name, .hero-tagline, .hero-links, .section-label, h2'
    );

    window.anime({
      targets: [...els].slice(0, 8),
      opacity:     [0, 1],
      translateY:  [20, 0],
      duration:    600,
      delay:       window.anime.stagger(80, { start: 120 }),
      easing:      'easeOutExpo'
    });
  }

  // ── smooth hash scroll ───────────────────────────────────────
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const id = a.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
      });
    });
  }

  // ── intersection-based reveal ────────────────────────────────
  function initReveal() {
    if (REDUCED || !window.anime) return;

    const items = document.querySelectorAll(
      '.timeline-item, .project-card, .skills-group, .contact-link-item'
    );
    if (!items.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        window.anime({
          targets:    entry.target,
          opacity:    [0, 1],
          translateY: [24, 0],
          duration:   500,
          easing:     'easeOutExpo'
        });
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    items.forEach(el => {
      el.style.opacity = '0';
      io.observe(el);
    });
  }

  // ── boot ─────────────────────────────────────────────────────
  function init() {
    initNav();
    markActive();
    initSmoothScroll();
    initReveal();
    // page-in runs slightly after so hero text is ready
    setTimeout(pageIn, 50);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

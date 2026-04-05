/**
 * parallax.js — Scroll-driven parallax on layered elements.
 * Respects prefers-reduced-motion.
 */

(function () {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (REDUCED) return;   // no parallax for motion-sensitive users

  let ticking = false;
  let scrollY = 0;

  /**
   * Each parallax target: { el, speed }
   * speed  0 = pinned, 0.5 = half scroll speed, 1 = full, negative = opposite
   */
  const targets = [];

  function register(selector, speed) {
    document.querySelectorAll(selector).forEach(el => {
      targets.push({ el, speed, base: 0 });
    });
  }

  function update() {
    ticking = false;
    targets.forEach(({ el, speed }) => {
      const offset = scrollY * speed;
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  }

  function onScroll() {
    scrollY = window.pageYOffset;
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }

  function init() {
    // Parallax layers defined in index.html
    register('[data-parallax="slow"]',   -0.12);
    register('[data-parallax="medium"]', -0.22);
    register('[data-parallax="fast"]',   -0.35);

    if (targets.length === 0) return;

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/**
 * carousel.js — Thoughts carousel driven by data/thoughts.json
 * Uses anime.js (loaded via CDN) for enter/exit transitions.
 */

(function () {
  'use strict';

  const INTERVAL_MS  = 5000;
  const REDUCED      = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let thoughts       = [];
  let current        = 0;
  let timer          = null;
  let isAnimating    = false;
  let touchStartX    = 0;
  let touchStartY    = 0;

  // ── DOM refs (set after init) ────────────────────────────────
  let track, dotsContainer, prevBtn, nextBtn;

  // ── fetch & render ───────────────────────────────────────────
  async function init() {
    try {
      const resp = await fetch('data/thoughts.json');
      if (!resp.ok) throw new Error('fetch failed');
      thoughts = await resp.json();
    } catch (e) {
      console.warn('[carousel] Could not load thoughts.json', e);
      thoughts = [{ id: 0, text: 'Loading thoughts…' }];
    }

    const section = document.getElementById('thoughts');
    if (!section) return;

    track        = section.querySelector('.carousel-track');
    dotsContainer = section.querySelector('.carousel-dots');
    prevBtn      = section.querySelector('.carousel-btn[data-dir="-1"]');
    nextBtn      = section.querySelector('.carousel-btn[data-dir="1"]');

    if (!track) return;

    buildSlides();
    buildDots();
    showSlide(0, 'none');
    if (!REDUCED) startTimer();

    // ── button listeners ─────────────────────────────────────
    if (prevBtn) prevBtn.addEventListener('click', () => go(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => go(1));

    // ── keyboard ─────────────────────────────────────────────
    section.setAttribute('tabindex', '0');
    section.addEventListener('keydown', onKeydown);

    // ── swipe (touch + mouse) ─────────────────────────────────
    track.addEventListener('touchstart', onTouchStart, { passive: true });
    track.addEventListener('touchend',   onTouchEnd,   { passive: true });
    track.addEventListener('mousedown',  onTouchStart);
    track.addEventListener('mouseup',    onTouchEnd);
  }

  // ── build ────────────────────────────────────────────────────
  function buildSlides() {
    track.innerHTML = '';
    thoughts.forEach((t, i) => {
      const card = document.createElement('div');
      card.className = 'thought-card';
      card.setAttribute('role', 'group');
      card.setAttribute('aria-roledescription', 'slide');
      card.setAttribute('aria-label', `Thought ${i + 1} of ${thoughts.length}`);
      card.innerHTML = `<blockquote>${escapeHtml(t.text)}</blockquote>`;
      track.appendChild(card);
    });
  }

  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    thoughts.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.className = 'carousel-dot';
      btn.setAttribute('aria-label', `Go to thought ${i + 1}`);
      btn.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(btn);
    });
  }

  // ── navigation ───────────────────────────────────────────────
  function go(dir) {
    const next = (current + dir + thoughts.length) % thoughts.length;
    goTo(next, dir);
  }

  function goTo(idx, dir) {
    if (isAnimating || idx === current) return;
    dir = dir !== undefined ? dir : (idx > current ? 1 : -1);
    resetTimer();
    animateOut(current, dir);
    animateIn(idx, dir);
    updateDots(idx);
    current = idx;
  }

  // ── animation ────────────────────────────────────────────────
  function showSlide(idx, mode) {
    const cards = track.querySelectorAll('.thought-card');
    cards.forEach((c, i) => {
      c.classList.toggle('active', i === idx);
      c.style.opacity  = i === idx ? '1' : '0';
      c.style.transform = 'translateX(0)';
    });
    updateDots(idx);
  }

  function animateOut(idx, dir) {
    const card = track.querySelectorAll('.thought-card')[idx];
    if (!card) return;
    isAnimating = true;

    if (REDUCED) {
      card.classList.remove('active');
      card.style.opacity = '0';
      return;
    }

    window.anime({
      targets: card,
      opacity:    [1, 0],
      translateX: [0, dir * -30],
      rotate:     [0, dir * -1],
      duration:   350,
      easing:     'easeInCubic',
      complete() {
        card.classList.remove('active');
        card.style.transform = '';
      }
    });
  }

  function animateIn(idx, dir) {
    const card = track.querySelectorAll('.thought-card')[idx];
    if (!card) return;

    // make visible but off-screen
    card.classList.add('active');
    card.style.opacity   = '0';
    card.style.transform = `translateX(${dir * 40}px) rotate(${dir * 1}deg)`;

    if (REDUCED) {
      card.style.opacity   = '1';
      card.style.transform = '';
      isAnimating = false;
      return;
    }

    window.anime({
      targets: card,
      opacity:    [0, 1],
      translateX: [dir * 40, 0],
      rotate:     [dir * 1, 0],
      scale:      [0.98, 1],
      duration:   420,
      easing:     'easeOutCubic',
      delay:      60,
      complete() { isAnimating = false; }
    });
  }

  // ── dots ─────────────────────────────────────────────────────
  function updateDots(idx) {
    if (!dotsContainer) return;
    dotsContainer.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === idx);
    });
  }

  // ── timer ─────────────────────────────────────────────────────
  function startTimer() {
    timer = setInterval(() => go(1), INTERVAL_MS);
  }
  function resetTimer() {
    clearInterval(timer);
    if (!REDUCED) startTimer();
  }

  // ── event handlers ────────────────────────────────────────────
  function onKeydown(e) {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  }

  function onTouchStart(e) {
    const p    = e.touches ? e.touches[0] : e;
    touchStartX = p.clientX;
    touchStartY = p.clientY;
  }

  function onTouchEnd(e) {
    const p    = e.changedTouches ? e.changedTouches[0] : e;
    const dx   = p.clientX - touchStartX;
    const dy   = p.clientY - touchStartY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? 1 : -1);
    }
  }

  // ── util ─────────────────────────────────────────────────────
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ── boot ─────────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

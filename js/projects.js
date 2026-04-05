/**
 * projects.js — Reads data/projects.json and renders a filterable project grid.
 */

(function () {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let allProjects = [];
  let activeFilter = 'all';

  // ── fetch ────────────────────────────────────────────────────
  async function init() {
    const grid      = document.getElementById('grid');
    const filterBar = document.getElementById('filter-bar');
    if (!grid) return;

    try {
      const resp = await fetch('data/projects.json');
      if (!resp.ok) throw new Error('fetch failed');
      allProjects = await resp.json();
    } catch (e) {
      console.warn('[projects] Could not load projects.json', e);
      grid.innerHTML = '<p style="color:var(--clr-text-muted)">Could not load projects. Please try again later.</p>';
      return;
    }

    buildFilters(filterBar);
    renderGrid(grid, allProjects);
  }

  // ── build filter bar ─────────────────────────────────────────
  function buildFilters(bar) {
    if (!bar) return;

    // collect all unique tags
    const tagSet = new Set();
    allProjects.forEach(p => (p.stack || []).forEach(t => tagSet.add(t)));

    tagSet.forEach(tag => {
      const btn = document.createElement('button');
      btn.className = 'filter-btn';
      btn.textContent = tag;
      btn.dataset.filter = tag;
      btn.addEventListener('click', () => applyFilter(tag));
      bar.appendChild(btn);
    });

    // wire up "All" button
    const allBtn = bar.querySelector('[data-filter="all"]');
    if (allBtn) allBtn.addEventListener('click', () => applyFilter('all'));
  }

  // ── filter ───────────────────────────────────────────────────
  function applyFilter(tag) {
    activeFilter = tag;

    // update button states
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === tag);
    });

    const filtered = tag === 'all'
      ? allProjects
      : allProjects.filter(p => (p.stack || []).includes(tag));

    const grid = document.getElementById('grid');
    renderGrid(grid, filtered);
  }

  // ── render grid ──────────────────────────────────────────────
  function renderGrid(grid, projects) {
    grid.innerHTML = '';

    if (projects.length === 0) {
      grid.innerHTML = '<p style="color:var(--clr-text-muted)">No projects match this filter.</p>';
      return;
    }

    projects.forEach((p, i) => {
      const card = buildCard(p);
      grid.appendChild(card);

      // staggered entrance
      if (!REDUCED && window.anime) {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        window.anime({
          targets:    card,
          opacity:    [0, 1],
          translateY: [20, 0],
          duration:   480,
          delay:      i * 80,
          easing:     'easeOutExpo'
        });
      }
    });
  }

  // ── build card ───────────────────────────────────────────────
  function buildCard(p) {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.setAttribute('role', 'listitem');

    // image (optional)
    const imgHtml = p.image
      ? `<img src="${escapeAttr(p.image)}" alt="${escapeAttr(p.title)}" loading="lazy" />`
      : '';

    // stack tags
    const tagsHtml = (p.stack || [])
      .map(t => `<span class="tag">${escapeHtml(t)}</span>`)
      .join('');

    // links
    const githubLink = p.github
      ? `<a href="${escapeAttr(p.github)}" class="project-link" target="_blank" rel="noopener" aria-label="GitHub for ${escapeAttr(p.title)}">
           <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
           Source
         </a>`
      : '';

    const demoLink = p.demo
      ? `<a href="${escapeAttr(p.demo)}" class="project-link" target="_blank" rel="noopener" aria-label="Live demo for ${escapeAttr(p.title)}">
           <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
           Live Demo
         </a>`
      : '';

    card.innerHTML = `
      ${imgHtml}
      <p class="project-role">${escapeHtml(p.role || '')}</p>
      <h3 class="project-title">${escapeHtml(p.title)}</h3>
      <p class="project-description">${escapeHtml(p.description)}</p>
      ${p.impact ? `<p class="project-impact">${escapeHtml(p.impact)}</p>` : ''}
      <div class="tag-list" style="margin-top:auto; padding-top:var(--space-3);">${tagsHtml}</div>
      ${(githubLink || demoLink)
        ? `<div class="project-links">${githubLink}${demoLink}</div>`
        : ''}
    `;

    return card;
  }

  // ── utils ─────────────────────────────────────────────────────
  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  // ── boot ─────────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

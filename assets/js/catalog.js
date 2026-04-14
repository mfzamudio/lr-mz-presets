/**
 * catalog.js — lógica completa del catálogo (catalog.html)
 * - Carga presets.json
 * - Filtra por categoría
 * - Busca por nombre / tag
 * - Ordena por descargas / fecha / A-Z
 * - Re-renderiza cuando cambia el idioma
 */
(function () {
  const CATEGORY_STYLES = {
    seasons:  'badge-seasons',
    color:    'badge-color',
    creative: 'badge-creative',
    bw:       'badge-bw'
  };

  let allPresets = [];
  let activeCategory = 'all';
  let searchQuery = '';
  let sortBy = 'downloads';

  function formatDownloads(n) {
    return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
  }

  // ─── Filtrado y ordenamiento ──────────────────────────────────────────────

  function getFiltered() {
    let list = allPresets;

    if (activeCategory !== 'all') {
      list = list.filter(p => p.category === activeCategory);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.tags || []).some(tag => tag.toLowerCase().includes(q))
      );
    }

    list = [...list];
    if (sortBy === 'downloads') {
      list.sort((a, b) => b.download_count - a.download_count);
    } else if (sortBy === 'recent') {
      list.sort((a, b) => (b.published_at || '').localeCompare(a.published_at || ''));
    } else if (sortBy === 'az') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }

  // ─── Renderizado ──────────────────────────────────────────────────────────

  function createCard(preset) {
    const badgeClass = CATEGORY_STYLES[preset.category] || 'badge-bw';
    const catName = I18n.t(`categories.${preset.category}.name`);
    const downloads = formatDownloads(preset.download_count);
    const beforeLabel = I18n.t('card.before');
    const afterLabel  = I18n.t('card.after');
    const downloadsLabel = I18n.t('catalog.downloads_count');

    return `
      <a href="preset/${preset.slug}.html"
         class="group block bg-neutral-900 rounded-xl overflow-hidden border border-neutral-800
                hover:border-neutral-600 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40">
        <div class="relative overflow-hidden bg-neutral-800" style="aspect-ratio: 3/2">
          <!-- Placeholder (detrás de las imágenes) -->
          <div class="absolute inset-0 flex pointer-events-none" aria-hidden="true">
            <div class="w-1/2 bg-neutral-700"></div>
            <div class="w-1/2" style="background:#2a2a2a"></div>
          </div>
          <img src="${preset.image_original}"
               alt="${preset.name} — original"
               class="absolute inset-0 w-full h-full object-cover"
               style="clip-path: inset(0 50% 0 0)"
               loading="lazy"
               onerror="this.style.display='none'">
          <img src="${preset.image_preset}"
               alt="${preset.name} — preset"
               class="absolute inset-0 w-full h-full object-cover"
               style="clip-path: inset(0 0 0 50%)"
               loading="lazy"
               onerror="this.style.display='none'">
          <!-- Divisor -->
          <div class="absolute top-0 left-1/2 -translate-x-px w-px h-full bg-white/60 z-10"></div>
          <span class="absolute bottom-2 left-2 text-[10px] font-medium text-white/60 bg-black/50 px-1.5 py-0.5 rounded uppercase tracking-wider z-10">${beforeLabel}</span>
          <span class="absolute bottom-2 right-2 text-[10px] font-medium text-white/60 bg-black/50 px-1.5 py-0.5 rounded uppercase tracking-wider z-10">${afterLabel}</span>
          <div class="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity z-10"></div>
        </div>
        <div class="p-4">
          <div class="flex items-start justify-between gap-2 mb-2">
            <h3 class="font-semibold text-white text-sm leading-snug">${preset.name}</h3>
            <span class="preset-badge ${badgeClass}">${catName}</span>
          </div>
          <div class="flex items-center gap-1 text-neutral-500 text-xs">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            <span>${downloads} ${downloadsLabel}</span>
          </div>
        </div>
      </a>
    `;
  }

  function renderGrid() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;

    const filtered = getFiltered();

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full flex flex-col items-center justify-center py-24 text-neutral-600">
          <svg class="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <p class="text-sm" data-i18n="catalog.no_results">${I18n.t('catalog.no_results')}</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered.map(createCard).join('');
  }

  function updateFilterButtons() {
    document.querySelectorAll('[data-filter]').forEach(btn => {
      const isActive = btn.dataset.filter === activeCategory;
      btn.classList.toggle('filter-active', isActive);
      btn.classList.toggle('filter-inactive', !isActive);
    });
  }

  // ─── Eventos ──────────────────────────────────────────────────────────────

  function setupEvents() {
    // Botones de categoría
    document.querySelectorAll('[data-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.filter;
        updateFilterButtons();
        renderGrid();
      });
    });

    // Buscador
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', e => {
        searchQuery = e.target.value.trim();
        renderGrid();
      });
    }

    // Selector de orden
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', e => {
        sortBy = e.target.value;
        renderGrid();
      });
    }
  }

  // ─── Init ─────────────────────────────────────────────────────────────────

  async function init() {
    try {
      const res = await fetch('./data/presets.json');
      const json = await res.json();
      allPresets = json.presets || [];
      setupEvents();
      renderGrid();
    } catch (err) {
      console.error('[catalog] Error cargando presets:', err);
    }
  }

  // Re-renderizar al cambiar idioma
  I18n.on(() => renderGrid());

  init();
})();

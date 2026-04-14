/**
 * main.js — lógica de la landing page (index.html)
 * - Carga los presets más descargados desde presets.json
 * - Re-renderiza cuando cambia el idioma
 */
(function () {
  const CATEGORY_STYLES = {
    seasons:  { badge: 'badge-seasons',  dot: 'bg-amber-400' },
    color:    { badge: 'badge-color',    dot: 'bg-pink-400'  },
    creative: { badge: 'badge-creative', dot: 'bg-emerald-400' },
    bw:       { badge: 'badge-bw',       dot: 'bg-neutral-400' }
  };

  let cachedPresets = null;

  function formatDownloads(n) {
    return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
  }

  function renderCard(preset, rank) {
    const style = CATEGORY_STYLES[preset.category] || CATEGORY_STYLES.bw;
    const catName = I18n.t(`categories.${preset.category}.name`);
    const downloads = formatDownloads(preset.download_count);
    const beforeLabel = I18n.t('card.before');
    const afterLabel = I18n.t('card.after');
    const downloadsLabel = I18n.t('catalog.downloads_count');

    return `
      <a href="preset/${preset.slug}.html"
         class="group block bg-neutral-900 rounded-xl overflow-hidden border border-neutral-800
                hover:border-neutral-600 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40">
        <div class="relative overflow-hidden bg-neutral-800" style="aspect-ratio: 3/2">
          <!-- Imagen original (mitad izquierda) -->
          <img src="${preset.image_original}"
               alt="${preset.name} — original"
               class="absolute inset-0 w-full h-full object-cover"
               style="clip-path: inset(0 50% 0 0)"
               loading="lazy"
               onerror="this.style.display='none'">
          <!-- Imagen con preset (mitad derecha) -->
          <img src="${preset.image_preset}"
               alt="${preset.name} — preset"
               class="absolute inset-0 w-full h-full object-cover"
               style="clip-path: inset(0 0 0 50%)"
               loading="lazy"
               onerror="this.style.display='none'">
          <!-- Fondo placeholder cuando no hay imágenes -->
          <div class="absolute inset-0 flex pointer-events-none" aria-hidden="true">
            <div class="w-1/2 bg-neutral-700 flex items-center justify-center">
              <svg class="w-8 h-8 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
            </div>
            <div class="w-1/2 bg-neutral-650 flex items-center justify-center" style="background:#2a2a2a">
              <svg class="w-8 h-8 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                  d="M5 3l14 9-14 9V3z"/>
              </svg>
            </div>
          </div>
          <!-- Línea divisoria -->
          <div class="absolute top-0 left-1/2 -translate-x-px w-px h-full bg-white/60 z-10" aria-hidden="true"></div>
          <!-- Labels antes/después -->
          <span class="absolute bottom-2 left-2 text-[10px] font-medium text-white/60
                       bg-black/50 px-1.5 py-0.5 rounded uppercase tracking-wider z-10">
            ${beforeLabel}
          </span>
          <span class="absolute bottom-2 right-2 text-[10px] font-medium text-white/60
                       bg-black/50 px-1.5 py-0.5 rounded uppercase tracking-wider z-10">
            ${afterLabel}
          </span>
          <!-- Ranking badge (top 3) -->
          ${rank <= 3 ? `
          <div class="absolute top-2 left-2 w-6 h-6 rounded-full bg-amber-400 text-neutral-900
                       text-xs font-bold flex items-center justify-center z-10" aria-label="Ranking #${rank}">
            ${rank}
          </div>` : ''}
          <!-- Overlay hover -->
          <div class="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity z-10"></div>
        </div>
        <div class="p-4">
          <div class="flex items-start justify-between gap-2 mb-2">
            <h3 class="font-semibold text-white text-sm leading-snug">${preset.name}</h3>
            <span class="preset-badge ${style.badge}">${catName}</span>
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

  function renderGrid(presets) {
    const grid = document.getElementById('most-downloaded-grid');
    if (!grid) return;
    grid.innerHTML = presets.map((p, i) => renderCard(p, i + 1)).join('');
  }

  async function init() {
    try {
      const res = await fetch('./data/presets.json');
      const data = await res.json();
      cachedPresets = [...data.presets]
        .sort((a, b) => b.download_count - a.download_count)
        .slice(0, 6);
      renderGrid(cachedPresets);
    } catch (err) {
      console.error('[main] Error cargando presets:', err);
    }
  }

  // Re-renderiza al cambiar idioma (si los presets ya están cargados)
  I18n.on(() => {
    if (cachedPresets) renderGrid(cachedPresets);
  });

  init();
})();

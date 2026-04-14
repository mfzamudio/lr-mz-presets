/**
 * detail.js — Lógica de la página de detalle de un preset
 * Carga datos desde ../data/presets.json según el slug de la URL,
 * renderiza el panel analítico completo y registra listeners de i18n.
 */

const Detail = (() => {

  // ── Definiciones de canales HSL ───────────────────────────────────────
  const HSL_CHANNELS = [
    { key: 'Red',     color: '#ef4444' },
    { key: 'Orange',  color: '#f97316' },
    { key: 'Yellow',  color: '#eab308' },
    { key: 'Green',   color: '#22c55e' },
    { key: 'Aqua',    color: '#06b6d4' },
    { key: 'Blue',    color: '#3b82f6' },
    { key: 'Purple',  color: '#a855f7' },
    { key: 'Magenta', color: '#ec4899' },
  ];

  // ── Colores de acento por categoría ───────────────────────────────────
  const CAT_ACCENT = {
    seasons:  '#f59e0b',
    color:    '#ec4899',
    creative: '#10b981',
    bw:       '#9ca3af',
  };

  let preset = null;
  let toneCurveChart = null;

  // ── Entrada pública ───────────────────────────────────────────────────
  async function init() {
    const slug = window.location.pathname.split('/').pop().replace('.html', '');

    let allPresets;
    try {
      const res = await fetch('../data/presets.json');
      const json = await res.json();
      allPresets = json.presets;
      preset = allPresets.find(p => p.slug === slug);
    } catch (e) {
      console.error('[detail] No se pudo cargar presets.json:', e);
      showError();
      return;
    }

    if (!preset) {
      console.error('[detail] Preset no encontrado:', slug);
      showError();
      return;
    }

    // Almacenar acceso global por si otro script lo necesita
    window._preset = preset;

    // Contenido estático (no depende de idioma)
    populateStatic();

    // Listener: re-traduce contenido dinámico en cada cambio de idioma
    I18n.on(() => updateI18n());

    // Si I18n ya cargó (su data existe), traducir ahora mismo
    if (I18n.t('detail.download') !== 'detail.download') {
      updateI18n();
    }

    // Paneles visuales
    waitForChartJs(() => renderToneCurve());
    renderExposureBars();
    renderColorPanel();
    renderColorGrade();
    renderHSLTable();
    renderDetailPanel();
    renderEffectsPanel();
    renderHistogram();
    renderRelatedPresets(allPresets);

    // Mostrar contenido, ocultar spinner
    document.getElementById('detail-loading')?.classList.add('hidden');
    document.getElementById('detail-content')?.classList.remove('hidden');
  }

  // ── Helpers ───────────────────────────────────────────────────────────

  function showError() {
    document.getElementById('detail-loading')?.classList.add('hidden');
    document.getElementById('detail-error')?.classList.remove('hidden');
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setMeta(property, content) {
    let el = document.querySelector(`meta[property="${property}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('property', property);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  }

  function waitForChartJs(cb) {
    if (typeof Chart !== 'undefined') { cb(); return; }
    const id = setInterval(() => {
      if (typeof Chart !== 'undefined') { clearInterval(id); cb(); }
    }, 50);
  }

  // ── Contenido estático ────────────────────────────────────────────────

  function populateStatic() {
    const v = preset.xmp_values;
    const accent = CAT_ACCENT[preset.category] || '#f59e0b';

    // Imágenes del slider
    const slider = document.getElementById('before-after-slider');
    if (slider) {
      const before = slider.querySelector('[slot="first"]');
      const after  = slider.querySelector('[slot="second"]');
      if (before) before.src = `../${preset.image_original}`;
      if (after)  after.src  = `../${preset.image_preset}`;
    }

    // Nombre del preset (no se traduce)
    setText('preset-name', preset.name);

    // Badge de categoría
    const badge = document.getElementById('preset-category-badge');
    if (badge) {
      badge.className = `preset-badge badge-${preset.category}`;
      badge.dataset.i18n = `categories.${preset.category}.name`;
    }

    // Metadatos
    setText('preset-version-val', preset.version);
    setText('preset-published-val', preset.published_at);

    const compEl = document.getElementById('preset-compatible-val');
    if (compEl) compEl.textContent = preset.compatible_with.join(' · ');

    // Tags
    const tagsEl = document.getElementById('preset-tags');
    if (tagsEl) {
      tagsEl.innerHTML = preset.tags.map(tag =>
        `<span class="text-xs bg-neutral-800 text-neutral-400 border border-neutral-700
                      px-2 py-0.5 rounded-full">${tag}</span>`
      ).join('');
    }

    // Contador de descargas
    setText('download-count-val', preset.download_count.toLocaleString());

    // Botón de descarga
    const dlBtn = document.getElementById('download-btn');
    if (dlBtn) {
      dlBtn.href = `../${preset.preset_file}`;
      dlBtn.download = `${preset.slug}.xmp`;
    }

    // Título de página y OG tags
    document.title = `${preset.name} — LR Presets`;
    setMeta('og:title', `${preset.name} — LR Presets`);

    // Línea de acento en hero
    const accentLine = document.getElementById('hero-accent-line');
    if (accentLine) accentLine.style.background = accent;
  }

  // ── Contenido que depende del idioma ─────────────────────────────────

  function updateI18n() {
    if (!preset) return;
    const lang = I18n.current;

    // Descripción multiidioma
    const desc = preset.description[lang] || preset.description['es'];
    setText('preset-description', desc);
    setMeta('og:description', desc.slice(0, 160));
    setMeta('og:locale', lang === 'en' ? 'en_US' : lang === 'fr' ? 'fr_FR' : 'es_ES');

    // Uso sugerido (valores traducidos via I18n.t)
    updateSuggestedUse();
  }

  function updateSuggestedUse() {
    const su = preset.suggested_use;

    const photoEl = document.getElementById('su-photo-type');
    if (photoEl)
      photoEl.textContent = su.photo_type.map(k => I18n.t(`photo_type.${k}`)).join(', ');

    const lightEl = document.getElementById('su-lighting');
    if (lightEl)
      lightEl.textContent = su.lighting.map(k => I18n.t(`lighting.${k}`)).join(', ');

    setText('su-iso', `ISO ${su.iso_range}`);
    setText('su-style', I18n.t(`style.${su.style}`));
    setText('su-mood',  I18n.t(`mood.${su.mood}`));
    setText('su-difficulty', I18n.t(`difficulty.${su.difficulty}`));
  }

  // ── CURVA DE TONOS (Chart.js) ─────────────────────────────────────────

  function renderToneCurve() {
    const canvas = document.getElementById('tone-curve-chart');
    if (!canvas) return;
    const v = preset.xmp_values;

    function toPoints(arr) {
      if (!arr || !Array.isArray(arr)) return [{ x: 0, y: 0 }, { x: 255, y: 255 }];
      return arr.map(([x, y]) => ({ x, y }));
    }

    if (toneCurveChart) { toneCurveChart.destroy(); }

    toneCurveChart = new Chart(canvas, {
      type: 'line',
      data: {
        datasets: [
          {
            label: 'Linear',
            data: [{ x: 0, y: 0 }, { x: 255, y: 255 }],
            borderColor: 'rgba(255,255,255,0.12)',
            borderWidth: 1,
            borderDash: [4, 4],
            pointRadius: 0,
            tension: 0,
            fill: false,
            order: 5,
          },
          {
            label: 'RGB',
            data: toPoints(v.ToneCurve),
            borderColor: 'rgba(255,255,255,0.85)',
            borderWidth: 2.5,
            pointRadius: 4,
            pointBackgroundColor: 'rgba(255,255,255,0.9)',
            pointBorderColor: '#0a0a0a',
            pointBorderWidth: 1,
            tension: 0.4,
            cubicInterpolationMode: 'monotone',
            fill: false,
            order: 1,
          },
          {
            label: 'Red',
            data: toPoints(v.ToneCurveRed),
            borderColor: 'rgba(239,68,68,0.75)',
            borderWidth: 1.5,
            pointRadius: 0,
            tension: 0.4,
            cubicInterpolationMode: 'monotone',
            fill: false,
            order: 2,
          },
          {
            label: 'Green',
            data: toPoints(v.ToneCurveGreen),
            borderColor: 'rgba(34,197,94,0.75)',
            borderWidth: 1.5,
            pointRadius: 0,
            tension: 0.4,
            cubicInterpolationMode: 'monotone',
            fill: false,
            order: 3,
          },
          {
            label: 'Blue',
            data: toPoints(v.ToneCurveBlue),
            borderColor: 'rgba(59,130,246,0.75)',
            borderWidth: 1.5,
            pointRadius: 0,
            tension: 0.4,
            cubicInterpolationMode: 'monotone',
            fill: false,
            order: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1,
        scales: {
          x: {
            type: 'linear',
            min: 0,
            max: 255,
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#555', maxTicksLimit: 5, font: { size: 10 } },
          },
          y: {
            type: 'linear',
            min: 0,
            max: 255,
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#555', maxTicksLimit: 5, font: { size: 10 } },
          },
        },
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              color: '#666',
              boxWidth: 12,
              font: { size: 11 },
              padding: 12,
              filter: item => item.text !== 'Linear',
            },
          },
          tooltip: {
            callbacks: {
              label: ctx => `${ctx.dataset.label}: (${ctx.parsed.x}, ${ctx.parsed.y})`,
            },
          },
        },
        animation: { duration: 500 },
      },
    });
  }

  // ── BARRAS DE EXPOSICIÓN ──────────────────────────────────────────────

  function renderExposureBars() {
    const container = document.getElementById('exposure-bars');
    if (!container) return;
    const v = preset.xmp_values;

    const params = [
      { key: 'Exposure2012',   label: 'Exposure',   min: -5,   max: 5   },
      { key: 'Contrast2012',   label: 'Contrast',   min: -100, max: 100 },
      { key: 'Highlights2012', label: 'Highlights', min: -100, max: 100 },
      { key: 'Shadows2012',    label: 'Shadows',    min: -100, max: 100 },
      { key: 'Whites2012',     label: 'Whites',     min: -100, max: 100 },
      { key: 'Blacks2012',     label: 'Blacks',     min: -100, max: 100 },
      { key: 'Clarity2012',    label: 'Clarity',    min: -100, max: 100 },
      { key: 'Texture',        label: 'Texture',    min: -100, max: 100 },
      { key: 'Dehaze',         label: 'Dehaze',     min: -100, max: 100 },
      { key: 'Vibrance',       label: 'Vibrance',   min: -100, max: 100 },
      { key: 'Saturation',     label: 'Saturation', min: -100, max: 100 },
    ];

    container.innerHTML = params.map(p => {
      const val = v[p.key] ?? 0;
      const range = p.max - p.min;
      const valPct    = ((val - p.min) / range) * 100;
      const centerPct = ((-p.min) / range) * 100;
      const barLeft   = Math.min(valPct, centerPct);
      const barWidth  = Math.abs(valPct - centerPct);
      const positive  = val >= 0;
      const barBg     = positive ? 'rgba(245,158,11,0.65)' : 'rgba(99,102,241,0.65)';
      const valColor  = positive ? 'text-amber-400' : 'text-indigo-400';
      const display   = val > 0 ? `+${val}` : `${val}`;

      return `
        <div class="flex items-center gap-2 py-0.5">
          <span class="text-xs text-neutral-500 w-[72px] shrink-0 text-right leading-tight">${p.label}</span>
          <div class="flex-1 relative h-3.5 bg-neutral-800 rounded-full overflow-hidden">
            <div class="absolute inset-y-0 w-px bg-neutral-600 z-10" style="left:${centerPct}%"></div>
            <div class="absolute inset-y-1 rounded-full transition-all duration-500"
                 style="left:${barLeft.toFixed(2)}%;width:${barWidth.toFixed(2)}%;background:${barBg}"></div>
          </div>
          <span class="text-xs font-mono w-9 shrink-0 text-right ${valColor}">${display}</span>
        </div>`;
    }).join('');
  }

  // ── PANEL DE COLOR Y TEMPERATURA ─────────────────────────────────────

  function renderColorPanel() {
    const container = document.getElementById('color-bars');
    if (!container) return;
    const v = preset.xmp_values;

    const temp     = v.Temperature ?? 5500;
    const tint     = v.Tint ?? 0;
    const tempMin  = 2000;
    const tempMax  = 12000;
    const tempPct  = Math.min(100, Math.max(0, ((temp - tempMin) / (tempMax - tempMin)) * 100));
    const tintPct  = ((tint + 150) / 300) * 100;
    const tintBarL = Math.min(tintPct, 50);
    const tintBarW = Math.abs(tintPct - 50);
    const tintBg   = tint >= 0 ? 'rgba(236,72,153,0.65)' : 'rgba(16,185,129,0.65)';

    container.innerHTML = `
      <div class="mb-5">
        <div class="flex justify-between items-center mb-1.5">
          <span class="text-xs text-neutral-500">Temperature</span>
          <span class="text-xs font-mono text-amber-400">${temp}K</span>
        </div>
        <div class="relative h-4 rounded-full overflow-hidden cursor-default"
             style="background:linear-gradient(to right,#93c5fd,#fde68a,#fb923c)">
          <div class="absolute top-1 bottom-1 w-2 rounded-full bg-white shadow-md transition-all duration-500"
               style="left:calc(${tempPct.toFixed(1)}% - 4px)"></div>
        </div>
        <div class="flex justify-between text-xs text-neutral-600 mt-1">
          <span>2000K</span><span>Cool ↔ Warm</span><span>12000K</span>
        </div>
      </div>

      <div class="mb-5">
        <div class="flex justify-between items-center mb-1.5">
          <span class="text-xs text-neutral-500">Tint</span>
          <span class="text-xs font-mono ${tint >= 0 ? 'text-pink-400' : 'text-emerald-400'}">${tint > 0 ? '+' : ''}${tint}</span>
        </div>
        <div class="relative h-4 rounded-full overflow-hidden"
             style="background:linear-gradient(to right,#10b981,#1c1c1c,#ec4899)">
          <div class="absolute inset-y-0 w-px bg-neutral-600 z-10" style="left:50%"></div>
          <div class="absolute inset-y-1 rounded-full transition-all duration-500"
               style="left:${tintBarL.toFixed(2)}%;width:${tintBarW.toFixed(2)}%;background:${tintBg}"></div>
        </div>
        <div class="flex justify-between text-xs text-neutral-600 mt-1">
          <span>Green</span><span>Magenta</span>
        </div>
      </div>`;
  }

  // ── COLOR GRADE ───────────────────────────────────────────────────────

  function renderColorGrade() {
    const container = document.getElementById('color-grade');
    if (!container) return;
    const v = preset.xmp_values;

    const zones = [
      { labelKey: 'detail.color_grade_shadows',    hue: v.ColorGradeShadowHue    ?? 0, sat: v.ColorGradeShadowSat    ?? 0 },
      { labelKey: 'detail.color_grade_midtones',   hue: v.ColorGradeMidtoneHue   ?? 0, sat: v.ColorGradeMidtoneSat   ?? 0 },
      { labelKey: 'detail.color_grade_highlights', hue: v.ColorGradeHighlightHue ?? 0, sat: v.ColorGradeHighlightSat ?? 0 },
    ];

    container.innerHTML = zones.map(z => {
      const cssColor = z.sat > 0 ? `hsl(${z.hue},${z.sat}%,48%)` : '#2a2a2a';
      const hasColor = z.sat > 0;

      return `
        <div class="flex flex-col items-center gap-2">
          <div class="w-14 h-14 rounded-full border-2 border-neutral-700 shadow-inner"
               style="background:${cssColor}"></div>
          <div class="text-center">
            <div class="text-xs text-neutral-500" data-i18n="${z.labelKey}">—</div>
            <div class="text-xs font-mono ${hasColor ? 'text-neutral-300' : 'text-neutral-600'}">
              ${hasColor ? `H:${z.hue} S:${z.sat}` : '—'}
            </div>
          </div>
        </div>`;
    }).join('');

    // Aplicar traducciones a los nuevos elementos
    I18n.render();
  }

  // ── HSL POR CANAL ────────────────────────────────────────────────────

  function renderHSLTable() {
    const container = document.getElementById('hsl-table');
    if (!container) return;
    const v = preset.xmp_values;

    function miniBar(val, maxRange) {
      const pct = 50 + (val / maxRange) * 50;
      const barLeft  = Math.min(50, pct);
      const barWidth = Math.abs(pct - 50);
      const bg = val >= 0 ? 'rgba(245,158,11,0.6)' : 'rgba(99,102,241,0.6)';
      return `
        <div class="flex items-center gap-1 min-w-0">
          <div class="flex-1 relative h-2.5 bg-neutral-800 rounded-full overflow-hidden">
            <div class="absolute inset-y-0 w-px bg-neutral-600" style="left:50%"></div>
            <div class="absolute inset-y-0.5 rounded-full"
                 style="left:${barLeft.toFixed(1)}%;width:${barWidth.toFixed(1)}%;background:${bg}"></div>
          </div>
          <span class="text-xs font-mono text-neutral-500 w-7 text-right shrink-0">${val > 0 ? '+' : ''}${val}</span>
        </div>`;
    }

    container.innerHTML = `
      <div class="overflow-x-auto -mx-1">
        <table class="w-full text-xs border-collapse min-w-[480px]">
          <thead>
            <tr class="border-b border-neutral-800">
              <th class="text-left py-2 pr-3 text-neutral-500 font-normal w-24">Channel</th>
              <th class="py-2 px-3 text-neutral-500 font-normal text-center">Hue</th>
              <th class="py-2 px-3 text-neutral-500 font-normal text-center">Saturation</th>
              <th class="py-2 px-3 text-neutral-500 font-normal text-center">Luminance</th>
            </tr>
          </thead>
          <tbody>
            ${HSL_CHANNELS.map(ch => {
              const hue = v[`HueAdjustment${ch.key}`]         ?? 0;
              const sat = v[`SaturationAdjustment${ch.key}`]  ?? 0;
              const lum = v[`LuminanceAdjustment${ch.key}`]   ?? 0;
              const active = hue !== 0 || sat !== 0 || lum !== 0;

              return `
                <tr class="border-b border-neutral-800/40 ${active ? '' : 'opacity-25'}">
                  <td class="py-2 pr-3">
                    <div class="flex items-center gap-2">
                      <div class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${ch.color}"></div>
                      <span class="text-neutral-300">${ch.key}</span>
                    </div>
                  </td>
                  <td class="py-2 px-3">${miniBar(hue, 180)}</td>
                  <td class="py-2 px-3">${miniBar(sat, 100)}</td>
                  <td class="py-2 px-3">${miniBar(lum, 100)}</td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
  }

  // ── PANEL DE DETALLE ─────────────────────────────────────────────────

  function renderDetailPanel() {
    const container = document.getElementById('detail-bars');
    if (!container) return;
    const v = preset.xmp_values;

    const params = [
      { key: 'SharpenAmount',                 label: 'Sharpen Amount',   min: 0,   max: 150  },
      { key: 'SharpenRadius',                 label: 'Sharpen Radius',   min: 0.5, max: 3.0, dec: 1 },
      { key: 'LuminanceNoiseReductionAmount', label: 'Noise Lum',        min: 0,   max: 100  },
      { key: 'ColorNoiseReductionAmount',     label: 'Noise Color',      min: 0,   max: 100  },
    ];

    container.innerHTML = params.map(p => {
      const val = v[p.key] ?? 0;
      const pct = Math.min(100, Math.max(0, ((val - p.min) / (p.max - p.min)) * 100));
      const display = p.dec ? val.toFixed(p.dec) : val;

      return `
        <div class="flex items-center gap-2 py-0.5">
          <span class="text-xs text-neutral-500 w-28 shrink-0 text-right leading-tight">${p.label}</span>
          <div class="flex-1 h-3 bg-neutral-800 rounded-full overflow-hidden">
            <div class="h-full rounded-full bg-amber-500/55 transition-all duration-500"
                 style="width:${pct.toFixed(1)}%"></div>
          </div>
          <span class="text-xs font-mono text-neutral-400 w-8 shrink-0 text-right">${display}</span>
        </div>`;
    }).join('');
  }

  // ── EFECTOS (VIÑETA Y GRANO) ─────────────────────────────────────────

  function renderEffectsPanel() {
    const container = document.getElementById('effects-container');
    if (!container) return;
    const v = preset.xmp_values;

    const vigAmt   = v.VignetteAmount  ?? 0;
    const vigMid   = v.VignetteMidpoint ?? 50;
    const grainAmt = v.GrainAmount     ?? 0;
    const grainSz  = v.GrainSize       ?? 25;
    const grainFq  = v.GrainFrequency  ?? 50;

    // Viñeta
    const vigPct    = Math.abs(vigAmt) / 100;
    const isDark    = vigAmt < 0;
    const vigCss    = isDark
      ? `rgba(0,0,0,${(vigPct * 0.85).toFixed(2)})`
      : `rgba(255,255,255,${(vigPct * 0.5).toFixed(2)})`;
    const vigBarL   = vigAmt < 0 ? (50 - Math.abs(vigAmt) / 2) : 50;
    const vigBarW   = Math.abs(vigAmt) / 2;
    const vigColor  = vigAmt < 0 ? 'text-indigo-400' : 'text-amber-400';
    const vigBarBg  = vigAmt < 0 ? 'rgba(99,102,241,0.6)' : 'rgba(245,158,11,0.6)';

    container.innerHTML = `
      <!-- Viñeta -->
      <div class="flex items-start gap-4 mb-6">
        <div class="w-20 h-20 rounded-xl shrink-0 bg-neutral-700/50 relative overflow-hidden border border-neutral-700">
          <div class="absolute inset-0 rounded-xl"
               style="background:radial-gradient(ellipse at center,transparent 30%,${vigCss} 100%)"></div>
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-neutral-300 mb-2">Vignetting</div>
          <div class="flex items-center gap-2 mb-1">
            <span class="text-xs text-neutral-500 w-14 shrink-0">Amount</span>
            <div class="flex-1 relative h-3 bg-neutral-800 rounded-full overflow-hidden">
              <div class="absolute inset-y-0 w-px bg-neutral-600" style="left:50%"></div>
              <div class="absolute inset-y-0.5 rounded-full transition-all duration-500"
                   style="left:${vigBarL}%;width:${vigBarW}%;background:${vigBarBg}"></div>
            </div>
            <span class="text-xs font-mono w-8 shrink-0 text-right ${vigColor}">${vigAmt > 0 ? '+' : ''}${vigAmt}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-xs text-neutral-500 w-14 shrink-0">Midpoint</span>
            <div class="flex-1 h-3 bg-neutral-800 rounded-full overflow-hidden">
              <div class="h-full rounded-full bg-neutral-600/50 transition-all duration-500"
                   style="width:${vigMid}%"></div>
            </div>
            <span class="text-xs font-mono text-neutral-500 w-8 shrink-0 text-right">${vigMid}</span>
          </div>
        </div>
      </div>

      <!-- Grano -->
      <div class="flex items-start gap-4">
        <canvas id="grain-preview-canvas" width="80" height="80"
                class="w-20 h-20 rounded-xl shrink-0 border border-neutral-700"></canvas>
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-neutral-300 mb-2">Grain</div>
          ${[
            { label: 'Amount',    val: grainAmt, max: 100 },
            { label: 'Size',      val: grainSz,  max: 100 },
            { label: 'Frequency', val: grainFq,  max: 100 },
          ].map(g => `
            <div class="flex items-center gap-2 mb-1">
              <span class="text-xs text-neutral-500 w-14 shrink-0">${g.label}</span>
              <div class="flex-1 h-3 bg-neutral-800 rounded-full overflow-hidden">
                <div class="h-full rounded-full bg-neutral-500/55 transition-all duration-500"
                     style="width:${g.val}%"></div>
              </div>
              <span class="text-xs font-mono text-neutral-500 w-8 shrink-0 text-right">${g.val}</span>
            </div>`).join('')}
        </div>
      </div>`;

    // Canvas de grano
    const grainCanvas = document.getElementById('grain-preview-canvas');
    if (grainCanvas) drawGrainPreview(grainCanvas, grainAmt, grainSz);
  }

  function drawGrainPreview(canvas, amount, size) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, w, h);

    if (amount <= 0) {
      ctx.fillStyle = '#444';
      ctx.font = '9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('no grain', w / 2, h / 2 + 3);
      return;
    }

    const radius  = Math.max(0.3, (size / 100) * 1.8);
    const density = amount / 100;
    const count   = Math.floor(w * h * density * 0.9);

    for (let i = 0; i < count; i++) {
      const x  = Math.random() * w;
      const y  = Math.random() * h;
      const bri = 100 + Math.random() * 155;
      const a   = 0.25 + Math.random() * 0.55;
      ctx.fillStyle = `rgba(${bri},${bri},${bri},${a})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ── HISTOGRAMA COMPARATIVO ────────────────────────────────────────────

  async function renderHistogram() {
    const section = document.getElementById('histogram-section');
    const canvas  = document.getElementById('histogram-canvas');
    if (!canvas || !section) return;

    try {
      const [hBefore, hAfter] = await Promise.all([
        computeImageHistogram(`../${preset.image_original}`),
        computeImageHistogram(`../${preset.image_preset}`),
      ]);
      drawHistogramCanvas(canvas, hBefore, hAfter);
    } catch {
      section.style.display = 'none';
    }
  }

  function computeImageHistogram(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const MAX = 320;
        const s   = Math.min(1, MAX / Math.max(img.width, img.height));
        const cvs = document.createElement('canvas');
        cvs.width  = Math.round(img.width * s);
        cvs.height = Math.round(img.height * s);
        const ctx  = cvs.getContext('2d');
        ctx.drawImage(img, 0, 0, cvs.width, cvs.height);
        const px = ctx.getImageData(0, 0, cvs.width, cvs.height).data;

        const r = new Uint32Array(256);
        const g = new Uint32Array(256);
        const b = new Uint32Array(256);
        for (let i = 0; i < px.length; i += 4) {
          r[px[i]]++;
          g[px[i + 1]]++;
          b[px[i + 2]]++;
        }
        resolve({ r, g, b });
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  function drawHistogramCanvas(canvas, before, after) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(0, 0, w, h);

    // Rejilla sutil
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const x = Math.round((i / 4) * w) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }

    let maxVal = 0;
    for (let i = 0; i < 256; i++) {
      maxVal = Math.max(maxVal,
        before.r[i], before.g[i], before.b[i],
        after.r[i],  after.g[i],  after.b[i]);
    }
    if (maxVal === 0) return;

    const pad = 4;
    const cw  = w - pad * 2;
    const ch  = h - pad * 2 - 20; // dejar espacio para leyenda

    function curve(hist, color, alpha, dashed) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth   = 1.2;
      if (dashed) ctx.setLineDash([3, 3]);
      else        ctx.setLineDash([]);
      for (let i = 0; i < 256; i++) {
        const x = pad + (i / 255) * cw;
        const y = pad + ch - (hist[i] / maxVal) * ch;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Original (punteado, más tenue)
    curve(before.r, '#ef4444', 0.35, true);
    curve(before.g, '#22c55e', 0.35, true);
    curve(before.b, '#3b82f6', 0.35, true);

    // Con preset (continuo, más brillante)
    curve(after.r, '#ef4444', 0.8, false);
    curve(after.g, '#22c55e', 0.8, false);
    curve(after.b, '#3b82f6', 0.8, false);

    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  // ── PRESETS RELACIONADOS ──────────────────────────────────────────────

  function renderRelatedPresets(allPresets) {
    const grid = document.getElementById('related-presets-grid');
    if (!grid) return;

    const sameCat  = allPresets.filter(p => p.category === preset.category && p.slug !== preset.slug);
    const otherCat = allPresets.filter(p => p.category !== preset.category);
    const related  = [...sameCat, ...otherCat].slice(0, 3);

    if (related.length === 0) {
      grid.closest('section')?.remove();
      return;
    }

    const lang = I18n.current || 'es';

    grid.innerHTML = related.map(p => {
      const desc = p.description[lang] || p.description['es'];
      return `
        <a href="${p.slug}.html"
           class="group block bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden
                  hover:border-neutral-700 transition-all duration-200 hover:-translate-y-0.5">
          <div class="relative aspect-[3/2] bg-neutral-800 overflow-hidden">
            <img src="../${p.image_preset}" alt="${p.name}" loading="lazy"
                 class="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                 onerror="this.style.display='none'">
            <span class="absolute top-2 right-2 preset-badge badge-${p.category}"
                  data-i18n="categories.${p.category}.name"></span>
          </div>
          <div class="p-4">
            <h3 class="font-semibold text-white text-sm mb-1">${p.name}</h3>
            <p class="text-xs text-neutral-500 leading-relaxed line-clamp-2">${desc}</p>
            <div class="flex items-center justify-between mt-3">
              <span class="text-xs text-neutral-600">
                ${p.download_count.toLocaleString()}
                <span data-i18n="detail.downloads_count">descargas</span>
              </span>
              <span class="text-xs text-amber-400 group-hover:text-amber-300 transition-colors"
                    data-i18n="catalog.view_detail">Ver detalle</span>
            </div>
          </div>
        </a>`;
    }).join('');

    I18n.render();
  }

  return { init };
})();

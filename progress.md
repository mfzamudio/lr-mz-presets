# Progress — LR Presets Catalog

Seguimiento de avance del proyecto. Actualizar este archivo al completar cada tarea.  
Referencia: `PRD.md` · Convenciones: `CLAUDE.md`  
Última actualización: 2026-04-13

---

## Estado general

| Fase | Descripción | Estado | Avance |
|---|---|---|---|
| Fase 1 | MVP — estructura base + deploy | En progreso | 80 % |
| Fase 2 | Páginas de detalle + analítica técnica | Pendiente | 0 % |
| Fase 3 | Contenido completo + polish | Pendiente | 0 % |
| Fase 4 | Analítica de descargas + crecimiento | Pendiente | 0 % |

---

## Fase 1 — MVP

**Objetivo:** sitio funcional en GitHub Pages con al menos 1 preset por categoría.

### Repositorio y configuración

- [ ] Crear repositorio en GitHub (`lr-mz-presets` o nombre definitivo)
- [ ] Habilitar GitHub Pages (rama `main` o carpeta `/docs`)
- [x] Agregar `.gitignore` (node_modules, `__pycache__`, `.DS_Store`, `*.pyc`)
- [ ] Configurar dominio personalizado (opcional)

### Datos — `data/presets.json`

- [x] Definir los 4–6 presets iniciales (1 mínimo por categoría)
- [x] Completar todos los campos obligatorios por preset (ver CLAUDE.md)
- [x] Rellenar descripciones en ES / EN / FR para cada preset

**Presets iniciales planificados:**

| Slug | Categoría | Estado |
|---|---|---|
| `autumn-warm` | seasons | Pendiente |
| `teal-orange` | color | Pendiente |
| `matte-dark` | creative | Pendiente |
| `classic-silver` | bw | Pendiente |

### i18n — archivos de traducción

- [x] `i18n/es.json` — Español completo (fuente principal)
- [x] `i18n/en.json` — English completo
- [x] `i18n/fr.json` — Français completo
- [x] `assets/js/i18n.js` — módulo singleton funcional
- [ ] Verificar detección automática por `navigator.language`
- [ ] Verificar persistencia en `localStorage`

### Landing page — `index.html`

- [x] `<nav>` con logo, links y selector de idioma (derecha)
- [x] Hero: headline + subheadline + CTA (con `data-i18n`)
- [x] Sección "¿Qué son los presets?" (3 pasos visuales)
- [x] 4 tarjetas de categorías con nombre y descripción traducida
- [x] Grid "Más descargados" (top 6 por `download_count`)
- [x] Sección Buy Me a Coffee (widget oficial + textos traducidos)
- [x] `<footer>` con fecha de última actualización y link a www.mzamudio.com
- [ ] Verificar cambio de idioma en toda la página

### Catálogo — `catalog.html`

- [x] Grid de tarjetas con imagen split (50/50 horizontal)
- [x] Filtros por categoría (labels traducidos)
- [x] Buscador por nombre de preset
- [x] Orden: más descargados / más recientes / A-Z
- [x] Navegación a página de detalle al hacer clic

### Assets de contenido (Fase 1)

- [ ] Seleccionar imágenes base CC0 para los 4 presets iniciales
- [ ] Documentar crédito de cada foto en `presets.json` (campo `photo_credit`)
- [ ] Generar imagen con preset aplicado por cada preset
- [ ] Ejecutar `generate_preview.py` → imágenes split 1200×800px
- [ ] Colocar `.xmp` de cada preset en `assets/presets/`

### Scripts Python

- [x] `scripts/requirements.txt` (Pillow, opencv-python, numpy)
- [x] `scripts/generate_preview.py` funcional (split + thumbnail)
- [x] `scripts/generate_xmp.py` funcional (genera .xmp desde dict)

### Deploy

- [ ] Crear repo en GitHub y hacer primer push
- [ ] Habilitar GitHub Pages
- [ ] Probar en móvil y desktop
- [ ] Verificar que los .xmp se descargan correctamente
- [ ] Verificar cambio de idioma ES / EN / FR en producción

---

## Fase 2 — Detalle y analítica técnica

**Objetivo:** página de detalle completa con panel analítico del preset.

### Plantilla de detalle — `preset/[slug].html`

- [ ] Slider before/after con `img-comparison-slider` (web component)
- [ ] Botones "ver original" / "ver preset" como alternativa táctil (traducidos)
- [ ] Información del preset: nombre, categoría, versión, compatibilidad, fecha, tags
- [ ] Descripción en el idioma activo (desde `description.es/en/fr`)

### Panel analítico

- [ ] **Curva de tonos** — Chart.js, curva RGB + canales R, G, B vs. curva lineal
- [ ] **Exposición** — barras bidireccionales: Exposure, Contrast, Highlights, Shadows, Whites, Blacks, Clarity, Dehaze
- [ ] **Color y tono** — barra temperatura (gradiente frío↔cálido), Tint, Saturation, Vibrance
- [ ] **Color Grade** — muestras de color para sombras / medios tonos / altas luces
- [ ] **HSL por canal** — tabla cromática: Rojo, Naranja, Amarillo, Verde, Aguamarina, Azul, Púrpura, Magenta (H, S, L)
- [ ] **Detalle** — Sharpening, Noise Reduction Lum, Noise Reduction Color, Grain
- [ ] **Efectos** — Vignetting (miniatura circular), Grain (miniatura de textura)
- [ ] **Histograma comparativo** — Canvas JS, RGB antes vs. después
- [ ] **Metadatos de uso sugerido** — tipo de foto, luz, ISO, mood, dificultad (todos traducidos)
- [ ] **Estadísticas** — conteo de descargas con label traducido, fecha de actualización

### Galería de inspiración

- [ ] 3–6 fotos de muestra con el preset aplicado por preset
- [ ] Grid masonry o carrusel horizontal

### CTA de descarga

- [ ] Botón de descarga con label traducido
- [ ] Instrucciones de instalación colapsables en 3 idiomas
- [ ] Verificar descarga correcta del `.xmp`

### Presets relacionados

- [ ] Lógica de selección (misma categoría o tags comunes)
- [ ] 3 tarjetas relacionadas al pie de la página de detalle

### Páginas de detalle — contenido

- [ ] `preset/autumn-warm.html`
- [ ] `preset/teal-orange.html`
- [ ] `preset/matte-dark.html`
- [ ] `preset/classic-silver.html`

---

## Fase 3 — Contenido completo y polish

**Objetivo:** catálogo con ≥ 16 presets (4 por categoría) y UX pulida.

### Presets adicionales

**Seasons (completar 4):**
- [ ] `winter-mist`
- [ ] `summer-glow`
- [ ] `spring-pastel`

**Color (completar 4):**
- [ ] `moody-blue`
- [ ] `faded-film`
- [ ] `vintage-gold`

**Creative (completar 4):**
- [ ] `infrared-sim`
- [ ] `cross-process`
- [ ] `neon-night`

**B&W (completar 4):**
- [ ] `dramatic-high-contrast`
- [ ] `soft-matte-bw`
- [ ] `film-grain`

### Polish UI/UX

- [ ] Responsive móvil verificado en todas las páginas
- [ ] Accesibilidad: `aria-label` en el selector de idioma y controles del slider
- [ ] Favicon y meta `theme-color`
- [ ] Imagen de fondo del hero (composición split representativa)
- [ ] Animaciones de hover en tarjetas del catálogo
- [ ] Estado vacío del buscador (texto traducido)

### SEO

- [ ] `<title>` y `<meta description>` únicos por página (traducidos según `og:locale`)
- [ ] Open Graph: `og:title`, `og:description`, `og:image` (imagen split), `og:locale`, `og:locale:alternate`
- [ ] `<html lang="">` actualizado dinámicamente al cambiar idioma
- [ ] `sitemap.xml` con todas las URLs de presets
- [ ] `hreflang` tags en `<head>` de cada página

### Rendimiento

- [ ] Todas las imágenes en WebP (con fallback JPEG via `<picture>`)
- [ ] `loading="lazy"` en imágenes del catálogo
- [ ] Medir LCP < 2.5s con Lighthouse
- [ ] Sin JS bloqueante en `<head>`

### i18n — revisión completa

- [ ] Auditar que no queda texto hardcodeado sin `data-i18n`
- [ ] Revisión humana de traducciones EN y FR
- [ ] Probar cambio de idioma en cada página sin recargar

---

## Fase 4 — Analítica y crecimiento

**Objetivo:** conteo de descargas real y mejoras de distribución.

### Analítica de descargas

- [ ] Elegir solución: GoatCounter / Cloudflare Worker + KV / otra
- [ ] Implementar tracking de clicks en botón de descarga
- [ ] Actualizar `download_count` en `presets.json` con datos reales
- [ ] Verificar que la sección "Más descargados" refleja datos actualizados

### Analytics de visitas

- [ ] Integrar Plausible Analytics o GoatCounter
- [ ] Verificar que los eventos de descarga se registran por slug

### Compartir en redes

- [ ] Botones de compartir por preset (Twitter/X, Instagram link, WhatsApp)
- [ ] Verificar que `og:image` aparece correctamente en vista previa de cada red

### Mejoras de UX

- [ ] Histograma comparativo interactivo (Canvas JS sobre imagen de preview)
- [ ] Galería de inspiración completa (≥ 3 fotos por preset)
- [ ] Notificación de nuevo preset (banner o badge "Nuevo" en tarjeta)

---

## Decisiones tomadas

| Fecha | Decisión | Razón |
|---|---|---|
| 2026-04-13 | Vanilla JS sin frameworks SPA | Sitio estático en GitHub Pages, sin build complejo |
| 2026-04-13 | i18n con JSON + `data-i18n` | Sin dependencias, máximo control, compatible con SSG |
| 2026-04-13 | `es.json` como fuente principal | El autor es hispanohablante, ES es el idioma de trabajo |
| 2026-04-13 | Imágenes CC0 (Unsplash/Pexels) | Licencia permite modificación y distribución |
| 2026-04-13 | `presets.json` como única fuente de verdad | Simplifica mantenimiento sin base de datos |
| 2026-04-13 | GoatCounter para analítica (opción A) | Gratuito para OSS, privacy-first, sin cookies |

---

## Notas y pendientes abiertos

- Definir nombre definitivo del sitio / marca antes de Fase 1
- Confirmar cuenta de Buy Me a Coffee (URL del perfil para el widget)
- Evaluar si se genera `preset/[slug].html` manualmente o con un script de build mínimo
- Confirmar si se quiere dominio personalizado en GitHub Pages

---

*Actualizar este archivo con cada tarea completada. Cambiar el Estado general al inicio del documento conforme avancen las fases.*

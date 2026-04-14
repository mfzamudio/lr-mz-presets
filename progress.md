# Progress — LR Presets Catalog

Seguimiento de avance del proyecto. Actualizar este archivo al completar cada tarea.  
Referencia: `PRD.md` · Convenciones: `CLAUDE.md`  
Última actualización: 2026-04-14

---

## Estado general

| Fase | Descripción | Estado | Avance |
|---|---|---|---|
| Fase 1 | MVP — estructura base + deploy | Completada | 100 % |
| Fase 2 | Páginas de detalle + analítica técnica | Completada | 100 % |
| Fase 3 | Contenido completo + polish | Pendiente | 0 % |
| Fase 4 | Analítica de descargas + crecimiento | Pendiente | 0 % |

---

## Fase 1 — MVP

**Objetivo:** sitio funcional en GitHub Pages con al menos 1 preset por categoría.

### Repositorio y configuración

- [x] Crear repositorio en GitHub — `mfzamudio/lr-mz-presets`
- [x] Habilitar GitHub Pages (rama `main`, raíz del repo)
- [x] Agregar `.gitignore` (node_modules, `__pycache__`, `.DS_Store`, `*.pyc`)
- [ ] Configurar dominio personalizado (opcional, Fase 3)

### Datos — `data/presets.json`

- [x] Definir los 4–6 presets iniciales (1 mínimo por categoría)
- [x] Completar todos los campos obligatorios por preset (ver CLAUDE.md)
- [x] Rellenar descripciones en ES / EN / FR para cada preset

**Presets iniciales planificados:**

| Slug | Categoría | Estado |
|---|---|---|
| `autumn-warm` | seasons | Completo |
| `teal-orange` | color | Completo |
| `matte-dark` | creative | Completo |
| `classic-silver` | bw | Completo |

### i18n — archivos de traducción

- [x] `i18n/es.json` — Español completo (fuente principal)
- [x] `i18n/en.json` — English completo
- [x] `i18n/fr.json` — Français completo
- [x] `assets/js/i18n.js` — módulo singleton funcional
- [x] Verificar detección automática por `navigator.language`
- [x] Verificar persistencia en `localStorage`

### Landing page — `index.html`

- [x] `<nav>` con logo, links y selector de idioma (derecha)
- [x] Hero: headline + subheadline + CTA (con `data-i18n`)
- [x] Sección "¿Qué son los presets?" (3 pasos visuales)
- [x] 4 tarjetas de categorías con nombre y descripción traducida
- [x] Grid "Más descargados" (top 6 por `download_count`)
- [x] Sección Buy Me a Coffee (widget oficial + textos traducidos)
- [x] `<footer>` con fecha de última actualización y link a www.mzamudio.com
- [x] Verificar cambio de idioma en toda la página

### Catálogo — `catalog.html`

- [x] Grid de tarjetas con imagen split (50/50 horizontal)
- [x] Filtros por categoría (labels traducidos)
- [x] Buscador por nombre de preset
- [x] Orden: más descargados / más recientes / A-Z
- [x] Navegación a página de detalle al hacer clic

### Assets de contenido (Fase 1)

- [x] Imágenes propias del autor (fotos originales de mzamudio)
- [x] Documentar crédito en `presets.json` (author: mzamudio, source: original)
- [x] Generar imagen con preset aplicado por cada preset
- [x] Ejecutar `generate_preview.py` → imágenes split generadas
- [x] Colocar `.xmp` de cada preset en `assets/presets/`

### Scripts Python

- [x] `scripts/requirements.txt` (Pillow, opencv-python, numpy)
- [x] `scripts/generate_preview.py` funcional (split + thumbnail)
- [x] `scripts/generate_xmp.py` funcional (genera .xmp desde dict)

### Deploy

- [x] Git inicializado — commit inicial `a3c08af`
- [x] Repo creado en GitHub y primer push realizado
- [x] GitHub Pages habilitado — sitio live en `mfzamudio.github.io/lr-mz-presets`
- [x] README.md creado (commit `0cd6969`)
- [ ] Probar en móvil y desktop
- [ ] Verificar que los .xmp se descargan correctamente
- [ ] Verificar cambio de idioma ES / EN / FR en producción

### Bugs corregidos en Fase 1 post-deploy

- [x] **Imágenes no visibles en tarjetas** (`main.js`, `catalog.js`) — el `<div>` placeholder con `position:absolute` venía después de los `<img>` en el DOM, apilándose encima. Fix: mover el placeholder antes de las imágenes (commit `1f8d150`)

---

## Fase 2 — Detalle y analítica técnica

**Objetivo:** página de detalle completa con panel analítico del preset.  
**Completada:** 2026-04-14

### Plantilla de detalle — `preset/[slug].html`

- [x] Slider before/after con `img-comparison-slider` (web component)
- [x] Labels "Original" / "Con preset" traducidos via data-i18n
- [x] Información del preset: nombre, categoría, versión, compatibilidad, fecha, tags
- [x] Descripción en el idioma activo (desde `description.es/en/fr`)

### Panel analítico (`preset/detail.js`)

- [x] **Curva de tonos** — Chart.js, curva RGB + canales R, G, B vs. curva lineal
- [x] **Exposición** — barras bidireccionales: Exposure, Contrast, Highlights, Shadows, Whites, Blacks, Clarity, Texture, Dehaze, Vibrance, Saturation
- [x] **Color y tono** — barra temperatura con gradiente frío↔cálido, Tint con gradiente verde↔magenta
- [x] **Color Grade** — muestras HSL para sombras / medios tonos / altas luces
- [x] **HSL por canal** — tabla cromática: Red, Orange, Yellow, Green, Aqua, Blue, Purple, Magenta (H, S, L)
- [x] **Detalle** — Sharpening Amount/Radius, Noise Reduction Lum, Noise Reduction Color
- [x] **Efectos** — Vignetting (preview circular animado), Grain (canvas con textura generada)
- [x] **Histograma comparativo** — Canvas 2D, RGB original vs. con preset (se oculta si imagen no carga)
- [x] **Metadatos de uso sugerido** — tipo de foto, luz, ISO, mood, dificultad (todos traducidos)
- [x] **Estadísticas** — conteo de descargas, versión, fecha de publicación

### Galería de inspiración

- [ ] 3–6 fotos de muestra con el preset aplicado por preset (Fase 3)

### CTA de descarga

- [x] Botón de descarga con label traducido + atributo `download`
- [x] Instrucciones de instalación colapsables (`<details>`) en 3 idiomas
- [ ] Verificar descarga correcta del `.xmp` en producción

### Presets relacionados

- [x] Lógica de selección (misma categoría primero, luego otras)
- [x] 3 tarjetas relacionadas al pie de la página de detalle

### Páginas de detalle — contenido

- [x] `preset/autumn-warm.html`
- [x] `preset/teal-orange.html`
- [x] `preset/matte-dark.html`
- [x] `preset/classic-silver.html`

### Notas de implementación

- `detail.js` deriva el slug desde `window.location.pathname` — las 4 páginas comparten la misma lógica
- i18n: nuevas claves agregadas en es/en/fr: `detail.analytics_title`, `detail.color_grade`, `detail.color_grade_shadows/midtones/highlights`, `detail.back_catalog`, `detail.stat_updated`, `detail.histogram_original/preset`
- Histograma se oculta automáticamente si las imágenes no están disponibles
- Grano: canvas generativo procedural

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
| 2026-04-13 | Imágenes originales del autor | Autoría completa sobre todo el contenido |
| 2026-04-13 | `presets.json` como única fuente de verdad | Simplifica mantenimiento sin base de datos |
| 2026-04-13 | GoatCounter para analítica (opción A) | Gratuito para OSS, privacy-first, sin cookies |
| 2026-04-14 | Slug derivado de URL en `detail.js` | Las 4 páginas de detalle comparten el mismo JS sin duplicación |
| 2026-04-14 | Placeholder antes de imágenes en el DOM | Con `position:absolute`, el orden DOM determina el apilamiento |

---

## Notas y pendientes abiertos

- Confirmar cuenta de Buy Me a Coffee (actualizar URL en `index.html` cuando esté lista)
- Las páginas de detalle se generan copiando `preset/autumn-warm.html` y cambiando título/meta — sin script de build por ahora
- Confirmar si se quiere dominio personalizado en GitHub Pages (Fase 3)
- Verificar descarga de `.xmp` en producción (comportamiento depende del navegador/OS)

---

*Actualizar este archivo con cada tarea completada. Cambiar el Estado general al inicio del documento conforme avancen las fases.*

# CLAUDE.md — LR Presets Catalog

Sitio web estático en GitHub Pages con catálogo de presets para Adobe Lightroom.  
Autor: mzamudio · www.mzamudio.com

---

## Qué es este proyecto

Catálogo de presets originales para Lightroom (.xmp) desplegado en GitHub Pages. Sin backend, sin frameworks JavaScript pesados. El PRD completo está en `PRD.md`.

**Categorías:** Seasons · Color · Creative · B&W  
**Idiomas:** Español (ES, default) · English (EN) · Français (FR)

---

## Estructura del proyecto

```
/
├── index.html               ← Landing page
├── catalog.html             ← Catálogo filtrable
├── preset/[slug].html       ← Páginas de detalle (una por preset)
├── i18n/
│   ├── es.json              ← Español (fuente principal de traducción)
│   ├── en.json
│   └── fr.json
├── assets/
│   ├── css/
│   ├── js/
│   │   ├── i18n.js          ← Módulo de internacionalización (singleton I18n)
│   │   ├── main.js          ← Lógica de index.html (más descargados)
│   │   └── catalog.js       ← Lógica de catalog.html (filtros, búsqueda, sort)
│   ├── images/
│   │   ├── previews/        ← Imágenes split antes/después
│   │   └── samples/         ← Galería de aplicaciones reales
│   └── presets/             ← Archivos .xmp para descarga
├── data/
│   └── presets.json         ← Fuente de verdad de todo el catálogo
└── scripts/
    ├── generate_xmp.py      ← Genera archivos .xmp desde JSON
    └── generate_preview.py  ← Genera imágenes split antes/después
```

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Hosting | GitHub Pages — rama `main`, raíz del repo |
| HTML/CSS/JS | Vanilla — sin frameworks SPA |
| CSS | Tailwind CSS via CDN o build |
| Gráficas (curva de tonos, histograma) | Chart.js |
| Slider before/after | `img-comparison-slider` (web component) |
| Datos | `data/presets.json` estático |
| i18n | JSON por idioma + atributo `data-i18n` en HTML |
| Analytics | Plausible Analytics o GoatCounter |
| Conteo de descargas | GoatCounter events / Cloudflare Worker + KV |
| Apoyo económico | Buy Me a Coffee widget |
| Scripts de contenido | Python 3 (Pillow, OpenCV, numpy) |

---

## Reglas de desarrollo

### HTML

- Todo texto visible al usuario debe usar `data-i18n="clave.anidada"` — nunca hardcodear texto en un solo idioma.
- Excepciones que **no** se traducen: nombres de presets, parámetros XMP técnicos (Exposure2012, etc.), valores numéricos, nombres de apps (Lightroom, ACR).
- Usar HTML5 semántico: `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`.
- El selector de idioma va **siempre** en la esquina superior derecha del `<nav>` global, visible en todas las páginas.

### i18n

- `i18n/es.json` es la fuente de verdad. Al agregar una clave nueva, añadirla en los tres archivos (`es.json`, `en.json`, `fr.json`) antes de hacer commit.
- Las claves siguen notación dot: `"nav.catalog"`, `"detail.tone_curve"`, `"difficulty.beginner"`.
- Las descripciones de los presets son multiidioma directamente en `presets.json`:
  ```json
  "description": { "es": "...", "en": "...", "fr": "..." }
  ```
- Los valores de `suggested_use` (photo_type, lighting, mood, difficulty) son claves que se resuelven contra `i18n/[lang].json` — no texto literal.

### JavaScript

- Sin frameworks SPA (no React, no Vue, no Angular).
- Se permite Alpine.js si la interactividad lo justifica.
- El módulo i18n vive en `assets/js/i18n.js` como objeto singleton (`I18n`).
- El idioma activo se detecta en este orden: `localStorage('lr_presets_lang')` → `navigator.language` → `'es'`.
- Persistir el idioma elegido en `localStorage` con clave `'lr_presets_lang'`.

### CSS

- Sistema de spacing basado en 8px.
- Dark mode por defecto (`#0A0A0A`, `#111111` para fondos).
- Cada categoría tiene su color de acento:
  - `seasons` → ámbar/terracota
  - `color` → magenta/cyan
  - `creative` → verde neón/violeta
  - `bw` → escala de grises puros
- Animaciones: solo hover suave en tarjetas y transición del slider — nada más.
- **Stacking con `position:absolute`:** el orden en el DOM determina el apilamiento. El elemento placeholder/fondo debe ir **siempre antes** de las imágenes en el HTML — nunca después, o las tapará.

### Imágenes

- Formato de entrega: JPEG. Resolución de previews: 1200×800px.
- Las imágenes split (antes/después) se generan con `scripts/generate_preview.py`.
- **Las fotos son originales del autor** (`photo_credit.source: "original"`). Si en el futuro se usan fotos de terceros, solo se permiten fuentes CC0 (Unsplash, Pexels, Pixabay) documentando el crédito en `presets.json`.
- Lazy loading en todas las imágenes del catálogo: `loading="lazy"`.

### `data/presets.json`

Es la única fuente de verdad. Campos obligatorios por preset:

```jsonc
{
  "id": "string único",
  "slug": "kebab-case para URL",
  "name": "Nombre del Preset",        // invariable entre idiomas
  "category": "seasons|color|creative|bw",
  "tags": ["array", "de", "strings"],
  "description": { "es": "", "en": "", "fr": "" },
  "version": "semver",
  "published_at": "YYYY-MM-DD",
  "compatible_with": ["Lightroom Classic 9+", "Lightroom CC", "ACR 12+"],
  "download_count": 0,
  "image_original": "assets/images/previews/[slug]-original.jpg",
  "image_preset":   "assets/images/previews/[slug]-preset.jpg",
  "gallery": [],
  "preset_file": "assets/presets/[slug].xmp",
  "photo_credit": { "author": "", "source": "original|unsplash|pexels|pixabay", "url": "" },
  "suggested_use": {
    "photo_type": [],      // claves: landscape, portrait, urban, nature, interior
    "lighting": [],        // claves: golden-hour, blue-hour, midday, night, overcast
    "iso_range": "100-800",
    "style": "",           // clave: warm-dramatic, soft-pastel, vibrant, minimalist
    "mood": "",            // clave: melancholic, adventurous, romantic, modern
    "difficulty": ""       // clave: beginner, intermediate, advanced
  },
  "xmp_values": { }        // todos los parámetros numéricos del preset
}
```

Al actualizar cualquier preset, actualizar también `"last_updated"` en la raíz del JSON.

### Scripts Python

- `scripts/generate_xmp.py` — genera archivos `.xmp` desde la definición en `presets.json`.
- `scripts/generate_preview.py` — genera imágenes split y thumbnails. Requiere que la imagen `[slug]-original.jpg` ya esté en `assets/images/previews/`.
- Dependencias: `Pillow`, `opencv-python`, `numpy`. Instalar con `pip install -r scripts/requirements.txt`.
- Los scripts se ejecutan localmente antes de hacer commit de los assets.
- **Windows:** usar solo caracteres ASCII en `print()` — los emojis y símbolos Unicode (✓, ⚠) causan `UnicodeEncodeError` en terminales con codificación cp1252.

---

## Flujo para agregar un preset nuevo

1. Diseñar el preset en Lightroom Classic y exportar el `.xmp` a `assets/presets/[slug].xmp`.
2. Seleccionar imagen base (CC0) y guardarla en `assets/images/previews/[slug]-original.jpg`.
3. Exportar la imagen con el preset aplicado a `assets/images/previews/[slug]-preset.jpg`.
4. Ejecutar `python scripts/generate_preview.py --slug [slug]` para generar la imagen split.
5. Agregar entrada en `data/presets.json` con todos los campos obligatorios y actualizar `last_updated`.
6. Copiar `preset/autumn-warm.html` como `preset/[slug].html` y actualizar `<title>` y `<meta name="description">`. El resto del contenido lo carga `detail.js` dinámicamente desde el slug de la URL.
7. Verificar que las 3 claves de descripción (es/en/fr) están completas en `presets.json`.
8. Probar el sitio localmente (`python -m http.server 8080`) y verificar el cambio de idioma.

---

## Páginas del sitio — responsabilidades

| Página | Responsabilidad |
|---|---|
| `index.html` | Hero, categorías, top 6 más descargados, Buy Me a Coffee, footer |
| `catalog.html` | Grid de todos los presets, filtros por categoría, buscador, orden |
| `preset/[slug].html` | Slider before/after, analítica técnica, descarga, presets relacionados |

### Secciones obligatorias en `index.html`
1. `<nav>` con logo + links + selector de idioma (derecha)
2. Hero con headline, subheadline y CTA
3. Explicación de qué son los presets (≤ 80 palabras, traducida)
4. 4 tarjetas de categorías
5. Grid "Más descargados" (top 6 por `download_count`)
6. Sección Buy Me a Coffee
7. `<footer>` con fecha de última actualización y link a www.mzamudio.com

### Panel analítico en página de detalle (obligatorio)
- Curva de tonos (Chart.js — RGB + canales individuales)
- Barras de exposición bidireccionales (Exposure, Contrast, Highlights, Shadows, Whites, Blacks, Clarity, Dehaze)
- Temperatura de color (barra gradiente frío↔cálido) + Tint
- Histograma comparativo antes/después (Canvas JS)
- Tabla HSL por los 8 canales cromáticos
- Color Grade: muestras de color para sombras/medios/altas luces
- Detalle: Sharpening, Noise Reduction, Grain, Vignetting
- Metadatos de uso sugerido (tipo de foto, luz, ISO, mood, dificultad) — todos traducidos

---

## SEO

- Cada página de preset tiene sus propios `<meta>` Open Graph con `og:image` apuntando a la imagen split.
- `og:locale` = idioma activo; `og:locale:alternate` para los otros dos.
- `<html lang="">` se actualiza dinámicamente cuando cambia el idioma.
- `sitemap.xml` se mantiene actualizado manualmente al agregar presets.
- LCP objetivo: < 2.5s. Sin JS bloqueante en `<head>`.

---

## Lo que NO hacer

- No usar frameworks SPA (React, Vue, Angular, Svelte).
- No hardcodear texto visible en un solo idioma sin `data-i18n`.
- No agregar imágenes de terceros sin licencia CC0 o equivalente (las fotos propias del autor siempre están permitidas).
- No crear backend — el sitio es 100% estático.
- No duplicar lógica de i18n: todo pasa por `I18n.t('clave')`.
- No comprometer archivos `.env` o tokens de API en el repo.
- No modificar `data/presets.json` sin actualizar `last_updated`.

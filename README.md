# LR Presets — Catálogo de Presets para Lightroom

Sitio web estático alojado en **GitHub Pages** para la distribución y descubrimiento de presets originales para Adobe Lightroom.

**Autor:** [mzamudio](https://www.mzamudio.com) · **Demo:** [mfzamudio.github.io/lr-mz-presets](https://mfzamudio.github.io/lr-mz-presets)

![Estado](https://img.shields.io/badge/Fase%201-Completada-brightgreen) ![Estado](https://img.shields.io/badge/Fase%202-Completada-brightgreen) ![Estado](https://img.shields.io/badge/Fase%203-Pendiente-lightgrey)

---

## Características

- Catálogo filtrable por categoría con búsqueda y ordenamiento
- Slider interactivo antes/después en cada preset
- Panel analítico técnico: curva de tonos, exposición, HSL, Color Grade, viñeta, grano, histograma comparativo
- Multiidioma: Español · English · Français (detección automática)
- Descarga gratuita de archivos `.xmp` compatibles con Lightroom Classic, Lightroom CC y Camera Raw
- 100% estático — sin backend, sin build complejo

## Categorías

| Categoría | Descripción |
|---|---|
| **Seasons** | Paletas vinculadas a estaciones del año |
| **Color** | Tratamientos cromáticos cinematográficos |
| **Creative** | Propuestas experimentales y rupturistas |
| **B&W** | Conversiones monocromáticas atemporales |

## Stack

| Capa | Tecnología |
|---|---|
| Hosting | GitHub Pages |
| CSS | Tailwind CSS via CDN |
| i18n | JSON por idioma + atributos `data-i18n` (vanilla JS) |
| Gráficas | Chart.js 4.4 |
| Slider | `img-comparison-slider` (web component) |
| Datos | `data/presets.json` estático |
| Scripts | Python 3 (Pillow, OpenCV, NumPy) |

## Estructura del proyecto

```
/
├── index.html               ← Landing page
├── catalog.html             ← Catálogo filtrable
├── preset/
│   ├── [slug].html          ← Páginas de detalle (una por preset)
│   └── detail.js            ← Lógica del panel analítico
├── i18n/
│   ├── es.json              ← Español (fuente principal)
│   ├── en.json
│   └── fr.json
├── assets/
│   ├── css/main.css
│   ├── js/
│   │   ├── i18n.js          ← Módulo singleton de internacionalización
│   │   ├── main.js          ← Lógica de index.html
│   │   └── catalog.js       ← Filtros, búsqueda y ordenamiento
│   ├── images/
│   │   └── previews/        ← Imágenes originales y con preset aplicado
│   └── presets/             ← Archivos .xmp para descarga
├── data/
│   └── presets.json         ← Fuente de verdad del catálogo
└── scripts/
    ├── generate_xmp.py      ← Genera .xmp desde presets.json
    ├── generate_preview.py  ← Genera imágenes split antes/después
    └── requirements.txt
```

## Desarrollo local

```bash
# Clonar el repo
git clone https://github.com/mfzamudio/lr-mz-presets.git
cd lr-mz-presets

# Levantar servidor local (requiere Python 3)
python -m http.server 8080
```

Abrir `http://localhost:8080` en el navegador.

> Las páginas de detalle usan `fetch()` para cargar datos e imágenes, por lo que necesitan un servidor HTTP — no funcionan con `file://`.

## Agregar un preset nuevo

1. Diseña el preset en Lightroom Classic y exporta el `.xmp` a `assets/presets/[slug].xmp`
2. Coloca la foto original en `assets/images/previews/[slug]-original.jpg`
3. Coloca la foto con el preset aplicado en `assets/images/previews/[slug]-preset.jpg`
4. Genera la imagen split:
   ```bash
   pip install -r scripts/requirements.txt
   python scripts/generate_preview.py --slug [slug]
   ```
5. Agrega la entrada en `data/presets.json` con todos los campos obligatorios y actualiza `last_updated`
6. Copia `preset/autumn-warm.html` como `preset/[slug].html` y actualiza el título y meta description
7. Verifica las 3 claves de descripción (es/en/fr) en `presets.json`
8. Prueba localmente y haz commit

## Scripts Python

```bash
# Instalar dependencias
pip install -r scripts/requirements.txt

# Generar imagen split para un preset
python scripts/generate_preview.py --slug autumn-warm

# Regenerar archivo .xmp desde presets.json
python scripts/generate_xmp.py --slug autumn-warm
```

## i18n

El idioma activo se detecta en este orden: `localStorage` → `navigator.language` → `es` (fallback).

Para agregar texto traducible en HTML usar el atributo `data-i18n`:
```html
<span data-i18n="detail.download">Descargar Preset (.xmp)</span>
```

Al agregar una clave nueva, añadirla en los tres archivos (`es.json`, `en.json`, `fr.json`) antes de hacer commit.

## Convenciones importantes

- En tarjetas con imágenes `position:absolute`, el `<div>` placeholder siempre va **antes** de los `<img>` en el DOM — el orden determina el apilamiento CSS.
- Al agregar texto visible, usar siempre `data-i18n="clave"` — nunca hardcodear en un solo idioma.
- No modificar `data/presets.json` sin actualizar el campo `last_updated`.

## Licencia

Los presets son propiedad del autor. Uso personal y no comercial.  
Las imágenes de preview son originales del autor o provienen de fuentes CC0 (Unsplash, Pexels, Pixabay) con crédito documentado en `presets.json`.

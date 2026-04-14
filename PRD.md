# PRD — LR Presets Catalog · GitHub Pages

**Producto:** Sitio web estático alojado en GitHub Pages para la distribución y descubrimiento de presets originales para Adobe Lightroom.  
**Autor:** mzamudio · www.mzamudio.com  
**Fecha:** 2026-04-14  
**Estado:** En desarrollo v0.3 — Fases 1 y 2 completadas · Sitio live en GitHub Pages  
**Idiomas soportados:** Español (ES) · English (EN) · Français (FR)

---

## 1. Visión general

Crear un catálogo web moderno, rápido y visualmente atractivo que permita a fotógrafos descubrir, previsualizar y descargar presets únicos para Lightroom, organizados por categoría. El sitio refuerza el portafolio personal del autor y ofrece una experiencia de producto de calidad editorial, sin back-end, usando exclusivamente tecnología estática desplegable en GitHub Pages.

---

## 2. Objetivo del producto

| Objetivo | Métrica de éxito |
|---|---|
| Facilitar el descubrimiento de presets por estilo | Tiempo promedio en página de catálogo > 2 min |
| Generar descargas de presets | ≥ 100 descargas únicas en el primer mes |
| Monetización blanda (apoyo creativo) | Clicks a "Buy Me a Coffee" > 5 % de visitantes |
| Construcción de audiencia | 50 % de visitantes recurrentes a los 3 meses |
| Alcance internacional | Distribución de visitas: ≥ 3 países entre top 5 |

---

## 3. Usuarios objetivo

- Fotógrafos aficionados y semi-profesionales que usan Adobe Lightroom Classic o Lightroom CC.
- Creadores de contenido que buscan consistencia visual rápida.
- Entusiastas del retrato, paisaje, viajes y fotografía de temporada.
- Audiencia hispanohablante, angloparlante y francófona.

---

## 4. Categorías de presets

| Categoría | Descripción |
|---|---|
| **Seasons** | Paletas vinculadas a estaciones del año: Winter Mist, Summer Glow, Autumn Warm, Spring Pastel |
| **Color** | Tratamientos cromáticos marcados: Teal & Orange, Moody Blue, Faded Film, Vintage Gold |
| **Creative** | Propuestas experimentales: Infrared Sim, Cross-Process, Matte Dark, Neon Night |
| **B&W** | Conversiones monocromáticas: Classic Silver, Dramatic High Contrast, Soft Matte BW, Film Grain |

---

## 5. Internacionalización (i18n)

### 5.1 Selector de idioma

- Ubicado en la **esquina superior derecha** de la barra de navegación, visible en todas las páginas.
- Desplegable con banderas y código: `ES` · `EN` · `FR`
- El idioma seleccionado se persiste en `localStorage`.
- El idioma por defecto se detecta automáticamente desde `navigator.language`; si no coincide con los soportados, se usa **Español** como fallback.

```
[  🌐 ES ▾  ]
    ├── 🇪🇸 Español
    ├── 🇬🇧 English
    └── 🇫🇷 Français
```

### 5.2 Arquitectura de traducción

Implementación 100% client-side con un archivo JSON por idioma:

```
/i18n/
  ├── es.json    ← Español (fuente principal)
  ├── en.json    ← English
  └── fr.json    ← Français
```

**Formato de los archivos de traducción:**

```jsonc
// i18n/es.json
{
  "nav": {
    "catalog": "Catálogo",
    "categories": "Categorías",
    "most_downloaded": "Más descargados",
    "language": "Idioma"
  },
  "hero": {
    "headline": "Presets originales para Lightroom",
    "subheadline": "Descarga gratuita. Calidad editorial.",
    "cta": "Explorar catálogo"
  },
  "categories": {
    "seasons": { "name": "Temporadas", "description": "..." },
    "color":   { "name": "Color",      "description": "..." },
    "creative":{ "name": "Creativos",  "description": "..." },
    "bw":      { "name": "Blanco y Negro", "description": "..." }
  },
  "detail": {
    "download": "Descargar Preset",
    "tone_curve": "Curva de tonos",
    "exposure_panel": "Ajustes de exposición",
    "hsl_panel": "HSL por canal",
    "suggested_use": "Uso sugerido",
    "related": "Presets relacionados",
    "install_steps": "Cómo instalar",
    "downloads_count": "descargas",
    "photo_type": "Tipo de fotografía",
    "lighting": "Luz recomendada",
    "iso": "Rango ISO",
    "mood": "Mood",
    "difficulty": "Dificultad"
  },
  "coffee": {
    "title": "¿Te gustó? Invítame un café",
    "body": "Los presets son gratuitos. Tu apoyo me ayuda a crear más.",
    "button": "Invitar un café ☕"
  },
  "footer": {
    "last_updated": "Última actualización",
    "portfolio": "Portafolio"
  },
  "difficulty": {
    "beginner": "Principiante",
    "intermediate": "Intermedio",
    "advanced": "Avanzado"
  }
}
```

### 5.3 Implementación JS

```javascript
// i18n.js — cargador de traducciones sin dependencias
const I18n = {
  current: 'es',
  data: {},

  async load(lang) {
    if (!['es', 'en', 'fr'].includes(lang)) lang = 'es';
    const res = await fetch(`/i18n/${lang}.json`);
    this.data = await res.json();
    this.current = lang;
    localStorage.setItem('lang', lang);
    this.render();
  },

  t(key) {
    return key.split('.').reduce((o, k) => o?.[k], this.data) ?? key;
  },

  render() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = this.t(el.dataset.i18n);
    });
    document.documentElement.lang = this.current;
  },

  init() {
    const saved = localStorage.getItem('lang');
    const browser = navigator.language?.slice(0, 2);
    const lang = saved || (['es','en','fr'].includes(browser) ? browser : 'es');
    this.load(lang);
  }
};
```

**Uso en HTML con atributo `data-i18n`:**

```html
<h1 data-i18n="hero.headline">Presets originales para Lightroom</h1>
<a href="#catalog" data-i18n="hero.cta">Explorar catálogo</a>
```

### 5.4 Contenido traducible vs. no traducible

| Traducible | No traducible |
|---|---|
| Todos los textos de UI | Nombres de presets (son marcas propias) |
| Descripciones de categorías | Nombres de parámetros técnicos XMP |
| Metadata de uso sugerido | URLs y rutas de archivos |
| Instrucciones de instalación | Valores numéricos |
| Mensajes de error | Nombres de aplicaciones (Lightroom, etc.) |

---

## 6. Estructura del sitio

```
/
├── index.html           ← Landing page
├── catalog.html         ← Catálogo completo (filtrable)
├── preset/[slug].html   ← Página de detalle (generada estáticamente)
├── i18n/
│   ├── es.json
│   ├── en.json
│   └── fr.json
├── assets/
│   ├── css/
│   ├── js/
│   │   └── i18n.js
│   ├── images/
│   │   ├── previews/    ← Imágenes split antes/después
│   │   └── samples/     ← Galería de aplicaciones reales
│   └── presets/         ← Archivos .xmp para descarga
└── data/
    └── presets.json     ← Fuente de verdad del catálogo
```

---

## 7. Landing Page (`index.html`)

### 7.1 Barra de navegación
- Logo / nombre de marca (izquierda)
- Links de navegación: Catálogo · Categorías
- **Selector de idioma (derecha):** desplegable ES / EN / FR con bandera e icono de globo

### 7.2 Hero section
- Headline (`data-i18n="hero.headline"`)
- Subheadline (`data-i18n="hero.subheadline"`)
- CTA primario → ancla a catálogo
- Imagen de fondo: composición split animada representativa

### 7.3 Sección "Qué son los presets"
- Breve párrafo explicativo (≤ 80 palabras, traducido a los 3 idiomas)
- Tres pasos visuales: Descarga → Importa en Lightroom → Aplica

### 7.4 Categorías destacadas
Cuatro tarjetas (Seasons / Color / Creative / B&W), cada una con:
- Ícono o miniatura representativa
- Nombre y descripción en el idioma activo
- Link a catálogo filtrado por categoría

### 7.5 Presets más descargados
- Grid de 6 tarjetas con los presets top por conteo de descargas
- Datos almacenados en `presets.json` (campo `download_count`)
- El label "Más descargados" se muestra en el idioma activo

### 7.6 Buy Me a Coffee
- Título y body traducidos al idioma activo
- Botón/widget oficial de Buy Me a Coffee
- Visual cálido, sin ser intrusivo (1 sola aparición en landing)

### 7.7 Footer
- Última actualización del sitio (etiqueta traducida, fecha en ISO universal)
- Link al portafolio: www.mzamudio.com
- Copyright y licencia de uso de los presets

---

## 8. Catálogo (`catalog.html`)

### 8.1 Filtros
- Barra de categorías (nombres traducidos al idioma activo)
- Buscador por nombre de preset
- Orden: Más descargados / Más recientes / A-Z (labels traducidos)

### 8.2 Tarjeta de preset

```
┌──────────────────────────────┐
│  [ORIGINAL │ CON PRESET]     │  ← imagen dividida 50/50 horizontal
│                              │
│  Nombre del Preset           │
│  Categoría · ★ Rating        │
│  ↓ 1.2k descargas            │  ← "descargas" traducido
└──────────────────────────────┘
```

- La división izquierda/derecha se implementa con `clip-path` o `overflow: hidden` sobre dos instancias de la misma imagen con tratamientos diferentes
- Línea divisoria central con indicador de arrastre (UX)
- Al hacer clic → navega a página de detalle

---

## 9. Página de detalle (`preset/[slug].html`)

### 9.1 Visor split interactivo
- Slider arrastrable que divide la imagen antes/después
- Botón "ver original" / "ver preset" como alternativa táctil (labels traducidos)
- Imagen a pantalla completa disponible

### 9.2 Información del preset

| Campo | Descripción |
|---|---|
| Nombre | Nombre del preset (invariable entre idiomas) |
| Categoría | Nombre traducido de la categoría |
| Versión | Semver del archivo XMP |
| Compatible con | Lightroom Classic / Lightroom CC / ACR |
| Fecha de publicación | ISO 8601 |
| Descripción | Texto traducido en los 3 idiomas (campo en `presets.json`) |
| Tags | Listado de tags |

**Estructura de descripción multiidioma en `presets.json`:**
```jsonc
"description": {
  "es": "Un preset cálido que evoca los tonos dorados del otoño...",
  "en": "A warm preset evoking the golden tones of autumn...",
  "fr": "Un preset chaleureux évoquant les tons dorés de l'automne..."
}
```

### 9.3 Panel de analítica técnica del preset

#### 9.3.1 Curva de tonos
- Gráfica SVG/Canvas de la curva RGB y por canal (R, G, B)
- Valores de control extraídos del XMP
- Comparativa: curva lineal vs. curva del preset
- Label del panel: `data-i18n="detail.tone_curve"`

#### 9.3.2 Ajustes de exposición
| Parámetro | Valor del preset |
|---|---|
| Exposure | ±EV |
| Contrast | valor (-100 a +100) |
| Highlights | valor |
| Shadows | valor |
| Whites | valor |
| Blacks | valor |
| Clarity | valor |
| Dehaze | valor |

Visualizados como barras de progreso bidireccionales (negativo/positivo).

#### 9.3.3 Color y tono
- Temperatura de color: barra frío ↔ cálido con gradiente visual
- Tinte (Tint): barra magenta ↔ verde
- Saturación / Vibrance
- Color Grade: muestras de color para sombras, medios tonos y altas luces

#### 9.3.4 HSL por canal
Tabla visual tipo piano cromático con ajustes de Hue, Saturation y Luminance para los 8 canales: Rojo, Naranja, Amarillo, Verde, Aguamarina, Azul, Púrpura, Magenta.

#### 9.3.5 Detalle e imagen
| Parámetro | Valor |
|---|---|
| Sharpening Amount | valor |
| Noise Reduction (Lum) | valor |
| Noise Reduction (Color) | valor |
| Grain Amount | valor |

#### 9.3.6 Efectos
- Vignetting: cantidad representada con miniatura circular
- Grain: miniatura de textura si aplica

#### 9.3.7 Histograma comparativo
- Histograma RGB calculado en tiempo real con JS Canvas sobre la imagen de preview

#### 9.3.8 Metadatos de uso sugerido (todos los labels traducidos)

| Campo | Descripción |
|---|---|
| Tipo de fotografía ideal | Paisaje / Retrato / Urbano / Naturaleza / Interior |
| Hora de luz recomendada | Golden hour / Blue hour / Mediodía / Noche |
| Rango ISO recomendado | Ej: ISO 100–800 |
| Estilo de edición | Oscuro y dramático / Suave y pastel / Vibrante / Minimalista |
| Mood / Sensación | Melancólico / Aventurero / Romántico / Moderno |
| Dificultad de uso | Principiante / Intermedio / Avanzado |

Los valores de estos campos también se traducen: el campo `suggested_use` en `presets.json` usa claves que se resuelven en `i18n/[lang].json`.

#### 9.3.9 Estadísticas de popularidad
- Total de descargas + label traducido ("descargas" / "downloads" / "téléchargements")
- Fecha de última actualización del preset

### 9.4 Galería de inspiración
- 3-6 fotos de muestra con el preset aplicado
- Grid masonry o carrusel horizontal

### 9.5 CTA de descarga
- Botón: `data-i18n="detail.download"` → **Descargar Preset (.xmp)**
- Link directo al `.xmp` en `/assets/presets/[slug].xmp`
- Instrucciones de instalación colapsables (texto traducido en 3 idiomas)

### 9.6 Presets relacionados
- 3 presets de la misma categoría o tags similares
- Card labels en el idioma activo

---

## 10. Gestión de datos (`presets.json`)

```jsonc
{
  "last_updated": "2026-04-13",
  "presets": [
    {
      "id": "autumn-warm-01",
      "slug": "autumn-warm",
      "name": "Autumn Warm",
      "category": "seasons",
      "tags": ["landscape", "golden-hour", "warm", "fall"],
      "description": {
        "es": "Un preset cálido que evoca los tonos dorados del otoño...",
        "en": "A warm preset evoking the golden tones of autumn...",
        "fr": "Un preset chaleureux évoquant les tons dorés de l'automne..."
      },
      "version": "1.0.0",
      "published_at": "2026-04-13",
      "compatible_with": ["Lightroom Classic 9+", "Lightroom CC", "ACR 12+"],
      "download_count": 0,
      "rating": null,
      "image_original": "assets/images/previews/autumn-warm-original.jpg",
      "image_preset": "assets/images/previews/autumn-warm-preset.jpg",
      "gallery": ["assets/images/samples/aw-01.jpg", "assets/images/samples/aw-02.jpg"],
      "preset_file": "assets/presets/autumn-warm.xmp",
      "suggested_use": {
        "photo_type": ["landscape", "portrait"],
        "lighting": ["golden-hour", "overcast"],
        "iso_range": "100-400",
        "style": "warm-dramatic",
        "mood": "adventurous",
        "difficulty": "beginner"
      },
      "xmp_values": {
        "Exposure2012": 0.15,
        "Contrast2012": 20,
        "Highlights2012": -30,
        "Shadows2012": 25,
        "Whites2012": 10,
        "Blacks2012": -15,
        "Clarity2012": 10,
        "Dehaze": 0,
        "Vibrance": 15,
        "Saturation": 5,
        "Temperature": 5800,
        "Tint": 8,
        "ToneCurve": [[0,0],[64,58],[128,138],[192,202],[255,255]],
        "ToneCurveRed": [[0,0],[255,255]],
        "ToneCurveGreen": [[0,0],[255,255]],
        "ToneCurveBlue": [[0,0],[128,110],[255,235]],
        "HueAdjustmentRed": 0,
        "SaturationAdjustmentOrange": 10,
        "LuminanceAdjustmentOrange": 5,
        "ColorGradeHighlightHue": 45,
        "ColorGradeHighlightSat": 15,
        "ColorGradeShadowHue": 220,
        "ColorGradeShadowSat": 10,
        "SharpenAmount": 40,
        "LuminanceNoiseReductionAmount": 20,
        "VignetteAmount": -15,
        "GrainAmount": 8
      }
    }
  ]
}
```

---

## 11. Stack tecnológico

| Capa | Tecnología |
|---|---|
| Hosting | GitHub Pages |
| HTML | Vanilla HTML5 semántico |
| CSS | Tailwind CSS (via CDN o build) o CSS custom properties |
| JS | Vanilla JS + módulo i18n propio (sin framework pesado) |
| Gráficas de curvas | Chart.js o D3.js |
| Slider before/after | `img-comparison-slider` (web component) |
| Datos | `presets.json` estático |
| i18n | JSON por idioma + atributos `data-i18n` |
| Analytics | Plausible Analytics (privacy-first, gratuito en OSS) |
| Conteo de descargas | GoatCounter o Cloudflare Worker + KV |
| Buy Me a Coffee | Widget oficial bmc.com |

---

## 12. Generación de presets y contenido visual

### 12.1 Archivos .xmp — Presets de Lightroom

Los presets de Lightroom son archivos XML (`crs:` namespace). Campos clave:

```xml
<?xml version="1.0" encoding="utf-8"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"
      crs:ProcessVersion="11.0"
      crs:Exposure2012="0.15"
      crs:Contrast2012="20"
      crs:Highlights2012="-30"
      crs:Shadows2012="25"
      crs:Whites2012="10"
      crs:Blacks2012="-15"
      crs:Clarity2012="10"
      crs:Vibrance="15"
      crs:Saturation="5"
      crs:Temperature="5800"
      crs:Tint="8"
      crs:ToneCurveName2012="Custom"
      crs:VignetteAmount="-15"
      crs:GrainAmount="8"
      crs:ColorGradeHighlightHue="45"
      crs:ColorGradeHighlightSat="15"
      crs:ColorGradeShadowHue="220"
      crs:ColorGradeShadowSat="10">
      <crs:ToneCurvePV2012>0, 0, 64, 58, 128, 138, 192, 202, 255, 255</crs:ToneCurvePV2012>
      <crs:ToneCurvePV2012Blue>0, 0, 128, 110, 255, 235</crs:ToneCurvePV2012Blue>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
```

### 12.2 Tres rutas para crear presets únicos

#### Ruta A — Lightroom Classic (calidad máxima, recomendada)
1. Editar una foto en el módulo Revelado con ajustes artísticos propios
2. Clic derecho en panel Presets → "Crear Preset" → seleccionar parámetros
3. Exportar: clic derecho → "Exportar" → guarda el `.xmp`
4. El archivo es listo para distribuir y está basado en decisiones estéticas personales

#### Ruta B — Generación programática con Python (para producción en batch)

```bash
pip install Pillow opencv-python numpy jinja2
```

```python
# generate_xmp.py — genera archivos .xmp desde una definición JSON
import xml.etree.ElementTree as ET
from xml.dom import minidom

def generate_xmp(name: str, values: dict, output_path: str):
    """Genera un preset .xmp válido para Lightroom."""
    root = ET.Element("x:xmpmeta", {"xmlns:x": "adobe:ns:meta/"})
    rdf = ET.SubElement(root, "rdf:RDF",
        {"xmlns:rdf": "http://www.w3.org/1999/02/22-rdf-syntax-ns#"})
    desc = ET.SubElement(rdf, "rdf:Description",
        {"xmlns:crs": "http://ns.adobe.com/camera-raw-settings/1.0/",
         "crs:ProcessVersion": "11.0"})

    # Atributos escalares
    scalar_keys = ["Exposure2012","Contrast2012","Highlights2012","Shadows2012",
                   "Whites2012","Blacks2012","Clarity2012","Vibrance","Saturation",
                   "Temperature","Tint","VignetteAmount","GrainAmount"]
    for k in scalar_keys:
        if k in values:
            desc.set(f"crs:{k}", str(values[k]))

    # Curva de tonos como elemento hijo
    if "ToneCurve" in values:
        curve_el = ET.SubElement(desc, "crs:ToneCurvePV2012")
        curve_el.text = ", ".join(str(p) for pair in values["ToneCurve"] for p in pair)

    xml_str = minidom.parseString(ET.tostring(root)).toprettyxml(indent="  ")
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(xml_str)
```

#### Ruta C — Darktable CLI (calidad fotográfica sin Lightroom)
```bash
# Instalar darktable en Linux/Mac
# Aplicar estilo .dtstyle a una imagen RAW o JPEG
darktable-cli input.jpg output.jpg --style "mi-preset"

# Los estilos de darktable son equivalentes a presets de Lightroom
# y pueden crearse con la GUI de darktable de forma gratuita
```

### 12.3 Pipeline de imágenes de preview

#### Fuente de imágenes — decisión implementada

**Las fotos son originales del autor (mzamudio).** Esto garantiza autoría completa sobre todo el contenido del sitio. El campo `photo_credit` en `presets.json` usa `"source": "original"` y `"url": "https://www.mzamudio.com"`.

Si en el futuro se necesitan fotos adicionales de terceros, las fuentes CC0 permitidas son:
- **Unsplash** — licencia permite modificación y uso comercial
- **Pexels** — CC0, API gratuita
- **Pixabay** — CC0, API gratuita

> Documentar crédito en `presets.json` para cualquier foto de terceros.

#### Script Python de generación de previews

```python
# generate_preview.py
from PIL import Image, ImageEnhance
import cv2
import numpy as np

def apply_tone_curve(img_array: np.ndarray, curve_points: list) -> np.ndarray:
    """Aplica una curva de tonos usando cv2.LUT."""
    # Interpolar la curva a 256 puntos
    xs = [p[0] for p in curve_points]
    ys = [p[1] for p in curve_points]
    lut = np.interp(np.arange(256), xs, ys).astype(np.uint8)
    return cv2.LUT(img_array, lut)

def apply_color_temperature(img: Image.Image, temperature: int) -> Image.Image:
    """Simula desplazamiento de temperatura de color."""
    r, g, b = img.split()
    if temperature > 5500:  # más cálido
        factor = (temperature - 5500) / 4500
        r = r.point(lambda x: min(255, int(x * (1 + 0.15 * factor))))
        b = b.point(lambda x: int(x * (1 - 0.10 * factor)))
    else:  # más frío
        factor = (5500 - temperature) / 4500
        b = b.point(lambda x: min(255, int(x * (1 + 0.15 * factor))))
        r = r.point(lambda x: int(x * (1 - 0.10 * factor)))
    return Image.merge('RGB', (r, g, b))

def apply_preset_simulation(img: Image.Image, xmp_values: dict) -> Image.Image:
    """Simula un preset XMP sobre una imagen JPEG para generar el preview."""
    # Exposure
    exposure = xmp_values.get('Exposure2012', 0)
    img = ImageEnhance.Brightness(img).enhance(1 + exposure * 0.3)
    # Contrast
    contrast = xmp_values.get('Contrast2012', 0)
    img = ImageEnhance.Contrast(img).enhance(1 + contrast / 200)
    # Saturation
    sat = xmp_values.get('Saturation', 0)
    vib = xmp_values.get('Vibrance', 0)
    img = ImageEnhance.Color(img).enhance(1 + (sat + vib * 0.5) / 100)
    # Color temperature
    temp = xmp_values.get('Temperature', 5500)
    img = apply_color_temperature(img, temp)
    # Tone curve
    curve = xmp_values.get('ToneCurve', [[0,0],[255,255]])
    img_arr = np.array(img)
    img_arr = apply_tone_curve(img_arr, curve)
    img = Image.fromarray(img_arr)
    # Vignette
    vignette = xmp_values.get('VignetteAmount', 0)
    if vignette < 0:
        img = apply_vignette(img, abs(vignette) / 100)
    return img

def create_split_preview(original_path: str, preset_values: dict, output_path: str):
    """Genera imagen split 50/50 para el catálogo."""
    original = Image.open(original_path).convert('RGB')
    preset_img = apply_preset_simulation(original.copy(), preset_values)
    w, h = original.size
    split = Image.new('RGB', (w, h))
    split.paste(original.crop((0, 0, w//2, h)), (0, 0))
    split.paste(preset_img.crop((w//2, 0, w, h)), (w//2, 0))
    # Línea divisoria
    from PIL import ImageDraw
    draw = ImageDraw.Draw(split)
    draw.line([(w//2, 0), (w//2, h)], fill='white', width=2)
    split.save(output_path, 'JPEG', quality=92)
    return split

def apply_vignette(img: Image.Image, strength: float) -> Image.Image:
    """Aplica viñeta oscura en los bordes."""
    w, h = img.size
    Y, X = np.ogrid[:h, :w]
    cx, cy = w/2, h/2
    dist = np.sqrt(((X - cx)/cx)**2 + ((Y - cy)/cy)**2)
    vignette = np.clip(1 - dist * strength * 0.8, 0.2, 1)
    img_arr = np.array(img).astype(float)
    img_arr *= vignette[:, :, np.newaxis]
    return Image.fromarray(img_arr.astype(np.uint8))
```

#### Workflow end-to-end implementado

```
1. Diseñar preset en Lightroom Classic → exportar .xmp a assets/presets/
2. Fotografiar la escena con cámara propia (fotos originales del autor)
3. Exportar foto original → assets/images/previews/[slug]-original.jpg
4. Exportar foto con preset aplicado → assets/images/previews/[slug]-preset.jpg
5. Ejecutar: python scripts/generate_preview.py --slug [slug]
   → genera [slug]-split.jpg (1200×800px)
6. Ejecutar: python scripts/generate_xmp.py --slug [slug]
   → sobreescribe assets/presets/[slug].xmp desde presets.json
7. Actualizar presets.json: campos xmp_values, photo_credit, last_updated
8. Agregar preset/[slug].html (plantilla de detalle — Fase 2)
9. Commit + push → GitHub Pages despliega automáticamente
```

> **Nota Windows:** los scripts usan solo caracteres ASCII en `print()` para evitar `UnicodeEncodeError` en terminales cp1252.

---

## 13. Analítica de descargas

Como GitHub Pages es 100% estático, el conteo de descargas requiere una solución externa mínima:

### Opción A — GoatCounter (recomendada para inicio)
- Registrar cuenta en goatcounter.com (gratuito para open source)
- Snippet JS + rastreo de clicks en botón de descarga como eventos custom

### Opción B — Cloudflare Worker + KV (más robusto)
- Worker gratuito que incrementa un KV store al recibir `GET /api/download/:slug`
- El botón de descarga llama al worker antes de redirigir al .xmp
- Devuelve el conteo actualizado en JSON

### Opción C — Simplificado para MVP
- `download_count` hardcodeado en `presets.json`
- Actualizado manualmente o vía GitHub Action periódico

---

## 14. SEO y rendimiento

- Meta tags Open Graph por página de preset (imagen split como `og:image`)
- Meta `og:locale` y `og:locale:alternate` para los 3 idiomas
- `hreflang` tags para señalizar variantes de idioma (mismo URL, idioma cambia por JS)
- `sitemap.xml` generado estáticamente
- Todas las imágenes en formato WebP con fallback JPEG
- Lazy loading de imágenes en el catálogo
- LCP < 2.5s (Core Web Vitals target)
- Sin JavaScript bloqueante

---

## 15. Diseño visual

- **Paleta base:** dark mode por defecto (`#0A0A0A`, `#111`), acentos por categoría
- **Tipografía:** Inter o Geist (Google Fonts, sans-serif moderna)
- **Spacing:** sistema 8px base
- **Color de acento por categoría:**
  - Seasons → ámbar / terracota
  - Color → magenta / cyan
  - Creative → verde neón / violeta
  - B&W → escala de grises puros
- **Selector de idioma:** icono de globo + código de idioma, sin banderas si se prefiere minimalismo; dropdown sutil alineado a la derecha del nav
- **Animaciones:** hover suave en tarjetas, transición de slider, sin over-animation

---

## 16. Roadmap de implementación

### Fase 1 — MVP ✅ Completada (2026-04-14)
- [x] Estructura de archivos y repo GitHub (`mfzamudio/lr-mz-presets`)
- [x] `presets.json` con 4 presets iniciales (1 por categoría)
- [x] Archivos `i18n/es.json`, `i18n/en.json`, `i18n/fr.json`
- [x] Módulo `i18n.js` con selector de idioma funcional
- [x] Landing page con hero, categorías y footer
- [x] Catálogo filtrable con grid de tarjetas split
- [x] Deploy en GitHub Pages — sitio live

### Fase 2 — Detalle y analítica ✅ Completada (2026-04-14)
- [x] Página de detalle con slider before/after (`img-comparison-slider`)
- [x] Panel analítico completo: curva de tonos (Chart.js), exposición, color/temperatura, Color Grade, HSL, detalle, efectos, histograma
- [x] Metadatos de uso sugerido (todos los valores traducidos)
- [x] Presets relacionados al pie de cada página de detalle
- [x] Instrucciones de instalación colapsables en 3 idiomas
- [x] `preset/detail.js` — lógica compartida para las 4 páginas de detalle

### Fase 3 — Contenido y polish (pendiente)
- [ ] 16+ presets finales (4+ por categoría)
- [ ] Galería de inspiración por preset (3-6 fotos)
- [ ] Buy Me a Coffee — confirmar URL de cuenta
- [ ] Favicon y meta `theme-color`
- [ ] Responsive móvil verificado en todas las páginas
- [ ] SEO: sitemap.xml, hreflang, Open Graph completo
- [ ] Dominio personalizado (opcional)

### Fase 4 — Analítica y crecimiento (pendiente)
- [ ] GoatCounter o Cloudflare Worker para descargas reales
- [ ] Tracking de clicks en botón de descarga
- [ ] Compartir en redes sociales (og:image por preset)

---

## 17. Consideraciones legales

- Los presets distribuidos son propiedad del autor; licencia explícita recomendada: CC BY-NC 4.0 o uso personal gratuito.
- Las imágenes de preview deben documentar su fuente (Unsplash/Pexels) aunque no sea legalmente requerido.
- El botón "Descargar" debe incluir texto aclarando la licencia de uso.
- Los presets no incluyen modificación de software de terceros; son archivos de configuración XML.

---

*Documento generado el 2026-04-13. Versión 0.3 — actualizado 2026-04-14 tras completar Fases 1 y 2.*

"""
generate_preview.py
-------------------
Genera imágenes de preview (split antes/después) para el catálogo web.
Las imágenes resultantes se guardan en assets/images/previews/.

Uso:
    python scripts/generate_preview.py                     # todos los presets
    python scripts/generate_preview.py --slug autumn-warm  # solo uno

Requisitos:
    pip install Pillow opencv-python numpy

Notas:
- Se espera que la imagen original esté ya en assets/images/previews/[slug]-original.jpg
- El script aplica una simulación del preset y genera [slug]-preset.jpg
- Luego combina ambas en [slug]-split.jpg (imagen dividida 50/50)
- La simulación es aproximada (no reemplaza Lightroom); útil para previews representativos
"""

import argparse
import json
import math
import os
from pathlib import Path

try:
    import numpy as np
    from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
    import cv2
except ImportError as e:
    print(f"Error: faltan dependencias. Ejecuta: pip install -r scripts/requirements.txt\n{e}")
    raise

# ─── Rutas ────────────────────────────────────────────────────────────────────

ROOT         = Path(__file__).parent.parent
PRESETS_JSON = ROOT / "data" / "presets.json"
PREVIEWS_DIR = ROOT / "assets" / "images" / "previews"

TARGET_W, TARGET_H = 1200, 800   # dimensiones de salida
JPEG_QUALITY = 92


# ─── Utilidades de imagen ─────────────────────────────────────────────────────

def clamp(value: float, lo: float = 0.0, hi: float = 255.0) -> float:
    return max(lo, min(hi, value))


def apply_tone_curve(img_arr: np.ndarray, points: list) -> np.ndarray:
    """Aplica una curva de tonos usando interpolación lineal y cv2.LUT."""
    if not points or len(points) < 2:
        return img_arr
    xs = np.array([p[0] for p in points], dtype=float)
    ys = np.array([p[1] for p in points], dtype=float)
    lut = np.interp(np.arange(256), xs, ys).astype(np.uint8)
    return cv2.LUT(img_arr, lut)


def apply_color_temperature(img: Image.Image, temperature: int) -> Image.Image:
    """Simula un desplazamiento de temperatura de color."""
    neutral = 5500
    if abs(temperature - neutral) < 100:
        return img
    r, g, b = img.split()
    if temperature > neutral:
        factor = min((temperature - neutral) / 4500, 1.0)
        r = r.point(lambda x: int(clamp(x * (1 + 0.18 * factor))))
        b = b.point(lambda x: int(clamp(x * (1 - 0.12 * factor))))
    else:
        factor = min((neutral - temperature) / 4500, 1.0)
        b = b.point(lambda x: int(clamp(x * (1 + 0.18 * factor))))
        r = r.point(lambda x: int(clamp(x * (1 - 0.12 * factor))))
    return Image.merge("RGB", (r, g, b))


def apply_vignette(img: Image.Image, amount: float) -> Image.Image:
    """Aplica viñeta oscura en los bordes. amount: 0-1 (1 = vignette máxima)."""
    w, h = img.size
    Y, X = np.ogrid[:h, :w]
    cx, cy = w / 2.0, h / 2.0
    dist = np.sqrt(((X - cx) / cx) ** 2 + ((Y - cy) / cy) ** 2)
    mask = np.clip(1.0 - dist * amount * 0.9, 0.1, 1.0)
    arr  = np.array(img, dtype=float)
    arr *= mask[:, :, np.newaxis]
    return Image.fromarray(arr.astype(np.uint8))


def apply_grain(img: Image.Image, amount: float, size: float) -> Image.Image:
    """Añade grano de película."""
    if amount <= 0:
        return img
    arr   = np.array(img, dtype=float)
    noise = np.random.normal(0, amount * 0.8, arr.shape)
    arr   = np.clip(arr + noise, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)


# ─── Simulación del preset ────────────────────────────────────────────────────

def apply_preset_simulation(img: Image.Image, xmp: dict) -> Image.Image:
    """
    Simula los ajustes de un preset .xmp sobre una imagen JPEG.
    No reemplaza Adobe Lightroom, pero genera previews representativos.
    """
    # Redimensionar para procesamiento (más rápido)
    orig_size = img.size
    img = img.convert("RGB")

    # 1. Exposure (±EV aproximado)
    exposure = xmp.get("Exposure2012", 0)
    if exposure != 0:
        factor = 2 ** exposure  # simulación EV
        img = img.point(lambda x: int(clamp(x * factor)))

    # 2. Contrast
    contrast = xmp.get("Contrast2012", 0)
    if contrast != 0:
        img = ImageEnhance.Contrast(img).enhance(1 + contrast / 150)

    # 3. Highlights / Shadows (curva soft de zonas tonales)
    highlights = xmp.get("Highlights2012", 0)
    shadows    = xmp.get("Shadows2012", 0)
    if highlights != 0 or shadows != 0:
        arr = np.array(img, dtype=float)
        # Highlights afectan los tonos altos (> 128)
        hi_mask = np.clip((arr - 128) / 127, 0, 1)
        arr += hi_mask * (highlights * 0.6)
        # Shadows afectan los tonos bajos (< 128)
        sh_mask = np.clip(1 - arr / 128, 0, 1)
        arr += sh_mask * (shadows * 0.6)
        img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

    # 4. Whites / Blacks
    whites = xmp.get("Whites2012", 0)
    blacks = xmp.get("Blacks2012", 0)
    if whites != 0 or blacks != 0:
        arr = np.array(img, dtype=float)
        arr = arr + whites * 0.3 * (arr / 255)          # whites: sube el límite superior
        arr = arr + blacks * 0.3 * (1 - arr / 255)      # blacks: levanta/baja las sombras
        img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

    # 5. Clarity (micro-contraste via unsharp mask)
    clarity = xmp.get("Clarity2012", 0)
    if clarity > 0:
        blurred = img.filter(ImageFilter.GaussianBlur(radius=8))
        img_arr = np.array(img, dtype=float)
        blr_arr = np.array(blurred, dtype=float)
        img_arr = np.clip(img_arr + (img_arr - blr_arr) * (clarity / 80), 0, 255)
        img = Image.fromarray(img_arr.astype(np.uint8))

    # 6. Saturation / Vibrance
    saturation = xmp.get("Saturation", 0)
    vibrance   = xmp.get("Vibrance", 0)
    total_sat  = saturation + vibrance * 0.6
    if total_sat != 0:
        img = ImageEnhance.Color(img).enhance(1 + total_sat / 100)

    # 7. Color temperature
    temperature = xmp.get("Temperature", 5500)
    img = apply_color_temperature(img, temperature)

    # 8. Tone curve (curva global RGB)
    curve = xmp.get("ToneCurve")
    if curve:
        arr = np.array(img)
        arr = apply_tone_curve(arr, curve)
        img = Image.fromarray(arr)

    # 9. Tone curve por canal
    for ch_key, ch_idx, pil_ch in [
        ("ToneCurveRed", 0, "R"),
        ("ToneCurveGreen", 1, "G"),
        ("ToneCurveBlue", 2, "B"),
    ]:
        ch_curve = xmp.get(ch_key)
        if ch_curve and len(ch_curve) >= 2 and ch_curve != [[0, 0], [255, 255]]:
            arr = np.array(img)
            arr[:, :, ch_idx] = apply_tone_curve(arr[:, :, ch_idx], ch_curve)
            img = Image.fromarray(arr)

    # 10. Vignette
    vignette_amount = xmp.get("VignetteAmount", 0)
    if vignette_amount < 0:
        img = apply_vignette(img, abs(vignette_amount) / 100)

    # 11. Grain
    grain_amount = xmp.get("GrainAmount", 0)
    grain_size   = xmp.get("GrainSize", 25)
    if grain_amount > 0:
        img = apply_grain(img, grain_amount, grain_size)

    return img


# ─── Imagen split ─────────────────────────────────────────────────────────────

def create_split_image(original: Image.Image, preset: Image.Image) -> Image.Image:
    """Combina original (izquierda) y preset (derecha) en una imagen 50/50."""
    w, h = original.size
    split = Image.new("RGB", (w, h))
    split.paste(original.crop((0, 0, w // 2, h)), (0, 0))
    split.paste(preset.crop((w // 2, 0, w, h)), (w // 2, 0))

    # Línea divisoria blanca
    draw = ImageDraw.Draw(split)
    draw.line([(w // 2, 0), (w // 2, h)], fill=(255, 255, 255), width=2)

    return split


# ─── Pipeline principal ───────────────────────────────────────────────────────

def process_preset(preset_data: dict, force: bool = False) -> None:
    slug     = preset_data["slug"]
    xmp_vals = preset_data.get("xmp_values", {})

    original_path = PREVIEWS_DIR / f"{slug}-original.jpg"
    preset_path   = PREVIEWS_DIR / f"{slug}-preset.jpg"
    split_path    = PREVIEWS_DIR / f"{slug}-split.jpg"

    if not original_path.exists():
        print(f"  [!] {slug}: no se encontró la imagen original en {original_path}")
        print(f"      Guarda una imagen base como: {original_path}")
        return

    print(f"  >> Procesando {slug}...")

    # Abrir y redimensionar original
    original = Image.open(original_path).convert("RGB")
    original = original.resize((TARGET_W, TARGET_H), Image.LANCZOS)

    # Guardar original redimensionado (si no existe ya)
    if not preset_path.exists() or force:
        # Generar versión con preset simulado
        preset_img = apply_preset_simulation(original.copy(), xmp_vals)
        preset_img.save(preset_path, "JPEG", quality=JPEG_QUALITY, optimize=True)
        print(f"     OK preset: {preset_path.name}")

    # Generar split
    if not split_path.exists() or force:
        original_rs = Image.open(original_path).convert("RGB").resize((TARGET_W, TARGET_H), Image.LANCZOS)
        preset_rs   = Image.open(preset_path).convert("RGB")
        split_img   = create_split_image(original_rs, preset_rs)
        split_img.save(split_path, "JPEG", quality=JPEG_QUALITY, optimize=True)
        print(f"     OK split:  {split_path.name}")

    # Guardar original redimensionado (sobrescribe con versión correcta)
    original.save(original_path, "JPEG", quality=JPEG_QUALITY, optimize=True)
    print(f"     OK original redimensionado: {original_path.name}")


# ─── CLI ──────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="Genera imágenes de preview (split antes/después) para el catálogo"
    )
    parser.add_argument("--slug",  help="Procesar solo este slug")
    parser.add_argument("--force", action="store_true",
                        help="Regenerar aunque los archivos ya existan")
    args = parser.parse_args()

    PREVIEWS_DIR.mkdir(parents=True, exist_ok=True)

    with open(PRESETS_JSON, encoding="utf-8") as f:
        data = json.load(f)

    presets = data.get("presets", [])
    if args.slug:
        presets = [p for p in presets if p["slug"] == args.slug]
        if not presets:
            print(f"Error: no se encontró el preset '{args.slug}'")
            return

    print(f"Generando previews para {len(presets)} preset(s)...\n")

    for p in presets:
        process_preset(p, force=args.force)

    print(f"\nListo.")


if __name__ == "__main__":
    main()

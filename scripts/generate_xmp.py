"""
generate_xmp.py
---------------
Genera archivos .xmp válidos para Adobe Lightroom a partir de los datos
en data/presets.json.

Uso:
    python scripts/generate_xmp.py                  # genera todos los presets
    python scripts/generate_xmp.py --slug autumn-warm  # solo uno

Requisitos: ninguno (solo stdlib de Python 3.8+)
"""

import argparse
import json
import os
from pathlib import Path
from xml.dom import minidom
import xml.etree.ElementTree as ET

# ─── Rutas ────────────────────────────────────────────────────────────────────

ROOT = Path(__file__).parent.parent
PRESETS_JSON = ROOT / "data" / "presets.json"
OUTPUT_DIR   = ROOT / "assets" / "presets"


# ─── Parámetros escalares admitidos ───────────────────────────────────────────

SCALAR_KEYS = [
    "Exposure2012", "Contrast2012", "Highlights2012", "Shadows2012",
    "Whites2012", "Blacks2012", "Clarity2012", "Texture", "Dehaze",
    "Vibrance", "Saturation", "Temperature", "Tint",
    "HueAdjustmentRed", "HueAdjustmentOrange", "HueAdjustmentYellow",
    "HueAdjustmentGreen", "HueAdjustmentAqua", "HueAdjustmentBlue",
    "HueAdjustmentPurple", "HueAdjustmentMagenta",
    "SaturationAdjustmentRed", "SaturationAdjustmentOrange",
    "SaturationAdjustmentYellow", "SaturationAdjustmentGreen",
    "SaturationAdjustmentAqua", "SaturationAdjustmentBlue",
    "SaturationAdjustmentPurple", "SaturationAdjustmentMagenta",
    "LuminanceAdjustmentRed", "LuminanceAdjustmentOrange",
    "LuminanceAdjustmentYellow", "LuminanceAdjustmentGreen",
    "LuminanceAdjustmentAqua", "LuminanceAdjustmentBlue",
    "LuminanceAdjustmentPurple", "LuminanceAdjustmentMagenta",
    "ColorGradeHighlightHue", "ColorGradeHighlightSat",
    "ColorGradeMidtoneHue", "ColorGradeMidtoneSat",
    "ColorGradeShadowHue", "ColorGradeShadowSat",
    "SharpenAmount", "SharpenRadius",
    "LuminanceNoiseReductionAmount", "ColorNoiseReductionAmount",
    "VignetteAmount", "VignetteMidpoint",
    "GrainAmount", "GrainSize", "GrainFrequency",
]

# Parámetros que van como elementos hijo (listas de puntos)
CURVE_KEYS = {
    "ToneCurve":      "crs:ToneCurvePV2012",
    "ToneCurveRed":   "crs:ToneCurvePV2012Red",
    "ToneCurveGreen": "crs:ToneCurvePV2012Green",
    "ToneCurveBlue":  "crs:ToneCurvePV2012Blue",
}


# ─── Generación de XMP ────────────────────────────────────────────────────────

def curve_to_str(points: list) -> str:
    """Convierte [[x,y], [x,y]...] a '0, 0, 64, 58, ...' """
    return ", ".join(str(v) for pair in points for v in pair)


def generate_xmp(preset: dict, output_path: Path) -> None:
    """Genera un archivo .xmp válido para Lightroom a partir de xmp_values."""

    values = preset.get("xmp_values", {})
    name   = preset.get("name", "Unnamed")

    # Raíz del documento XMP
    root = ET.Element("x:xmpmeta", {
        "xmlns:x": "adobe:ns:meta/",
        "x:xmptk": "Adobe XMP Core 7.0"
    })

    rdf = ET.SubElement(root, "rdf:RDF", {
        "xmlns:rdf": "http://www.w3.org/1999/02/22-rdf-syntax-ns#"
    })

    desc_attribs = {
        "rdf:about": "",
        "xmlns:crs": "http://ns.adobe.com/camera-raw-settings/1.0/",
        "crs:ProcessVersion": "11.0",
        "crs:Name": name,
    }

    # Atributos escalares
    for key in SCALAR_KEYS:
        if key in values:
            desc_attribs[f"crs:{key}"] = str(values[key])

    # Nombre de curva personalizada
    if "ToneCurve" in values:
        desc_attribs["crs:ToneCurveName2012"] = "Custom"

    desc = ET.SubElement(rdf, "rdf:Description", desc_attribs)

    # Curvas como elementos hijo
    for json_key, xml_tag in CURVE_KEYS.items():
        if json_key in values:
            ns, local = xml_tag.split(":")
            el = ET.SubElement(desc, xml_tag)
            el.text = "\n        " + curve_to_str(values[json_key]) + "\n      "

    # Formatear y escribir
    raw_xml = ET.tostring(root, encoding="unicode")
    pretty  = minidom.parseString(raw_xml).toprettyxml(indent="  ", encoding=None)
    # Eliminar la declaración XML redundante que genera minidom
    lines = pretty.split("\n")
    if lines[0].startswith("<?xml"):
        lines[0] = '<?xml version="1.0" encoding="UTF-8"?>'

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    print(f"  OK {output_path.name}")


# ─── CLI ──────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="Genera archivos .xmp para Lightroom")
    parser.add_argument("--slug", help="Generar solo el preset con este slug")
    args = parser.parse_args()

    with open(PRESETS_JSON, encoding="utf-8") as f:
        data = json.load(f)

    presets = data.get("presets", [])
    if args.slug:
        presets = [p for p in presets if p["slug"] == args.slug]
        if not presets:
            print(f"Error: no se encontró el preset '{args.slug}'")
            return

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Generando {len(presets)} preset(s) en {OUTPUT_DIR}/\n")

    for preset in presets:
        out = OUTPUT_DIR / f"{preset['slug']}.xmp"
        generate_xmp(preset, out)

    print(f"\nListo. {len(presets)} archivo(s) generado(s).")



if __name__ == "__main__":
    main()

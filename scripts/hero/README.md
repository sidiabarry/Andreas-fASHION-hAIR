# Titelbild der Startseite

Quelle: Bild der Inhaberin (KI-erstellt, im Hero als „Symbolbild · mit KI erstellt“ gekennzeichnet).
Arbeitsordner `$S` mit `still/src.png` (Original) und `font/` (Bodoni Moda, OFL, Instanzen über `fontTools.varLib.instancer`).

1. `detext.py $S` – entfernt den eingebrannten Schriftzug (Maske + Inpainting + Wandkorn) → `still/clean.png`
2. `still.py $S public/assets/world` – Querformat `hero-cover.jpg` und Hochformat `hero-cover-mobile.jpg`
   (Ausschnitt, Wand über dem Kopf ergänzt, Platz für den Schriftzug)
3. `mast.py $S 48 24 0.5` – Schriftzug „ANDRÉIA’S / FASHION HAIR“ als SVG-Pfade (HarfBuzz-Satz) → `src/components/home/Masthead.tsx`

## Titelbild „Leinenwand“ (seit 14.12.2026)

Quelle: zwei Studiobilder der Inhaberin (KI-erstellt), quer 1838 × 856 und hoch 1122 × 1402. Kein eingebrannter Text.

1. `upscale.py RealESRGAN_x2plus.pth quelle.webp quelle-x2.png` – Real-ESRGAN ×2 in Kacheln auf der CPU
   (`pip install torch torchvision spandrel` in einer eigenen venv; Gewichte aus den Real-ESRGAN-Releases v0.2.1)
2. `wand.py quer.webp quer-x2.png hero-wand.png` – mischt ×2 mit Lanczos (55/45), damit Haut und Korn natürlich bleiben
3. `wand.py hoch.webp hoch-x2.png hero-wand-mobile.png 840` – zusätzlich 840 px freie Wand oben (Platz für den Schriftzug)
4. JPEG q88, progressiv, nach `public/assets/world/`; Maße in `src/components/home/HeroCover.tsx` nachtragen


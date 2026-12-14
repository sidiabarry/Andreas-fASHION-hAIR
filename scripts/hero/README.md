# Titelbild der Startseite

Quelle: Bild der Inhaberin (KI-erstellt, im Hero als „Symbolbild · mit KI erstellt“ gekennzeichnet).
Arbeitsordner `$S` mit `still/src.png` (Original) und `font/` (Bodoni Moda, OFL, Instanzen über `fontTools.varLib.instancer`).

1. `detext.py $S` – entfernt den eingebrannten Schriftzug (Maske + Inpainting + Wandkorn) → `still/clean.png`
2. `still.py $S public/assets/world` – Querformat `hero-cover.jpg` und Hochformat `hero-cover-mobile.jpg`
   (Ausschnitt, Wand über dem Kopf ergänzt, Platz für den Schriftzug)
3. `mast.py $S 48 24 0.5` – Schriftzug „ANDRÉIA’S / FASHION HAIR“ als SVG-Pfade (HarfBuzz-Satz) → `src/components/home/Masthead.tsx`

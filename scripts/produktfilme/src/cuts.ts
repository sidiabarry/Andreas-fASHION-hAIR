/**
 * Zeitplan der Produktfilme („königliches Atelier“). Schnittliste: films.json (auch von prepare.py gelesen).
 *
 * Ablauf je Film: Elfenbein-Karte, der Phönix zeichnet sich als feine Goldlinie, Namenszug erscheint →
 * weiche Überblendung (14 Bilder) ins Material → Szenen mit Überblendungen → zurück auf die Karte, der Namenszug
 * verblasst. Erstes und letztes Bild sind dieselbe leere Karte: Die Endlosschleife läuft ohne Sprung.
 */
import films from "./films.json";

export type Scene = { clip: string; frames: number; focus: number };
export type Plan = { id: string; scenes: Scene[] };

export const FPS = 30;
export const FADE = 14; // Überblendung (~0,47 s)
export const INTRO = 39; // Karte bis Ende der Überblendung in Szene I (1,3 s)
export const OUTRO_HOLD = 3; // Karte mit Marke, nach der Überblendung (Schluss gesamt 14 + 13 Bilder = 0,9 s)
export const OUTRO_FADE = 9; // Marke verblasst
export const OUTRO_REST = 1; // leere Karte = erstes Bild

type Raw = { scenes: (string | number)[][] };

export const PLANS: Plan[] = Object.entries((films as { films: Record<string, Raw> }).films).map(([id, film]) => ({
  id,
  scenes: film.scenes.map((s, i) => ({
    clip: `clips/${id}-${i + 1}.mp4`,
    frames: Math.round((Number(s[2]) - Number(s[1])) * FPS), // jeder stabilisierte Clip hat mindestens so viele Bilder
    focus: s[3] === undefined ? 0.5 : Number(s[3]),
  })),
}));

export type Timing = { starts: number[]; end: number; total: number };

/** Szene I beginnt mit der Überblendung aus der Karte; jede weitere überlappt die vorige um FADE Bilder. */
export function timing(plan: Plan): Timing {
  const starts: number[] = [];
  let at = INTRO - FADE;
  for (const scene of plan.scenes) {
    starts.push(at);
    at += scene.frames - FADE;
  }
  const end = at + FADE; // Ende der letzten Szene (dort ist die Karte wieder ganz da)
  return { end, starts, total: end + OUTRO_HOLD + OUTRO_FADE + OUTRO_REST };
}

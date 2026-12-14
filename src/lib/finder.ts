import { METHOD_IDS } from "@/lib/hair-options";
import type { HairStructure, MethodId } from "@/lib/hair-options";

/** Haarstärke im Finder (zweite Frage); „unsure“ = „Ich bin unsicher“. */
export const FINDER_THICKNESS = ["fine", "medium", "unsure"] as const;

/**
 * Antworten des Finders. Haarstärke und Struktur sind getrennte Fragen, weil Haar zugleich fein und lockig sein kann.
 * Die Struktur kommt aus der gemeinsamen Liste (`HAIR_STRUCTURES`: glatt, wellig, lockig, kraus), dazu „unsure“.
 */
export type FinderAnswer = {
  who: "self" | "pro";
  thickness: (typeof FINDER_THICKNESS)[number];
  structure: HairStructure | "unsure";
  goal: "occasion" | "volume" | "updo" | "flat";
};

/** Punkte je Haartyp und Ziel. Grundlage: Methodeneigenschaften (flach, Fülle, Hochstecken, Selbsteinsatz), keine Versprechen. */
type HairProfile = "fine" | "medium" | "curly";
const HAIR: Record<HairProfile, Partial<Record<MethodId, number>>> = {
  curly: { butterfly: 1, genius: 1, keratin: 1, thin: 4 },
  fine: { butterfly: 1, genius: 2, invisible: 3, keratin: 1, tape: 1, thin: 3 },
  medium: { butterfly: 3, genius: 2, invisible: 1, keratin: 2, tape: 2, thin: 1 },
};
const GOAL: Record<FinderAnswer["goal"], Partial<Record<MethodId, number>>> = {
  flat: { genius: 2, invisible: 3, thin: 3 },
  occasion: { butterfly: 1, invisible: 1 },
  updo: { invisible: 3, keratin: 3, tape: 1 },
  volume: { butterfly: 3, genius: 2, tape: 1, thin: 2 },
};

/** Struktur → Haarprofil: lockig und kraus zählen wie früher „Lockig“, glatt, wellig und „unsicher“ bringen keine Punkte. */
const STRUCTURE: Record<FinderAnswer["structure"], HairProfile | null> = { glatt: null, kraus: "curly", lockig: "curly", unsure: null, wellig: null };
const THICKNESS: Record<FinderAnswer["thickness"], HairProfile | null> = { fine: "fine", medium: "medium", unsure: null };

/**
 * Orientierung aus vier Antworten: Wer selbst einsetzen möchte, bekommt Clip-in; sonst gewinnen die festen Methoden
 * mit den meisten Punkten aus Haarstärke, Struktur und Ziel. Stärke und Struktur zählen zusammen; wer nur eines davon
 * angibt (das andere „unsicher“ bzw. glatt oder wellig), bekommt genau die Empfehlung der früheren Einzelfrage.
 * Bei Gleichstand gewinnt die Technik mit Packungen im Shop, dann die Reihenfolge.
 */
export function rankMethods(answer: FinderAnswer, inShop: ReadonlySet<MethodId>): MethodId[] {
  if (answer.who === "self") return ["clip"];
  const profiles = [THICKNESS[answer.thickness], STRUCTURE[answer.structure]].filter((profile): profile is HairProfile => profile !== null);
  const hair = (id: MethodId) => profiles.reduce((sum, profile) => sum + (HAIR[profile][id] ?? 0), 0);
  const score = (id: MethodId) => hair(id) + (GOAL[answer.goal][id] ?? 0) + (inShop.has(id) ? 0.5 : 0);
  return METHOD_IDS.filter((id) => id !== "clip")
    .map((id, index) => ({ id, index, score: score(id) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 2)
    .map((entry) => entry.id);
}

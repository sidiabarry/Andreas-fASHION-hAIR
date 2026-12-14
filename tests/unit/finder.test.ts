import assert from "node:assert/strict";
import { test } from "node:test";

import { METHOD_IDS as COLLECTION_METHOD_IDS } from "@/lib/collection";
import { FINDER_THICKNESS, rankMethods } from "@/lib/finder";
import type { FinderAnswer } from "@/lib/finder";
import { HAIR_STRUCTURES, METHOD_IDS } from "@/lib/hair-options";
import type { MethodId } from "@/lib/hair-options";

const shop = new Set<MethodId>(["clip", "thin", "genius", "butterfly", "invisible"]);
const GOALS = ["occasion", "volume", "updo", "flat"] as const;
const STRUCTURES = [...HAIR_STRUCTURES, "unsure"] as const;

/** Alle Antwortkombinationen einer Person, die nicht selbst einsetzt bzw. selbst einsetzt. */
function answers(who: FinderAnswer["who"]): FinderAnswer[] {
  return FINDER_THICKNESS.flatMap((thickness) => STRUCTURES.flatMap((structure) => GOALS.map((goal) => ({ goal, structure, thickness, who }))));
}

/** Der Finder vor der Aufteilung in Haarstärke und Struktur (eine Frage: fein, mittel oder lockig), unverändert kopiert. */
function legacyRank(answer: { who: "self" | "pro"; hair: "fine" | "medium" | "curly"; goal: FinderAnswer["goal"] }, inShop: ReadonlySet<MethodId>): MethodId[] {
  const ORDER: MethodId[] = ["clip", "thin", "genius", "butterfly", "invisible", "tape", "keratin"];
  const HAIR: Record<"fine" | "medium" | "curly", Partial<Record<MethodId, number>>> = {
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
  if (answer.who === "self") return ["clip"];
  const score = (id: MethodId) => (HAIR[answer.hair][id] ?? 0) + (GOAL[answer.goal][id] ?? 0) + (inShop.has(id) ? 0.5 : 0);
  return ORDER.filter((id) => id !== "clip")
    .map((id, index) => ({ id, index, score: score(id) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 2)
    .map((entry) => entry.id);
}

test("Finder: Methodenliste ist für Finder, Formulare und Kollektion dieselbe", () => {
  assert.equal(COLLECTION_METHOD_IDS, METHOD_IDS);
  assert.deepEqual([...METHOD_IDS], ["clip", "thin", "genius", "butterfly", "invisible", "tape", "keratin"]);
});

test("Finder: Selbst einsetzen ergibt immer Clip-in, auch fein und für besondere Anlässe", () => {
  assert.deepEqual(rankMethods({ goal: "occasion", structure: "glatt", thickness: "fine", who: "self" }, shop), ["clip"]);
  assert.deepEqual(rankMethods({ goal: "occasion", structure: "unsure", thickness: "fine", who: "self" }, shop), ["clip"]);
  for (const answer of answers("self")) assert.deepEqual(rankMethods(answer, shop), ["clip"]);
});

test("Finder: feste Methoden nie Clip-in, immer zwei verschiedene Vorschläge", () => {
  for (const inShop of [shop, new Set<MethodId>(), new Set<MethodId>(METHOD_IDS)]) {
    for (const answer of answers("pro")) {
      const result = rankMethods(answer, inShop);
      assert.equal(result.length, 2);
      assert.notEqual(result[0], result[1]);
      assert.ok(!result.includes("clip"));
      for (const id of result) assert.ok((METHOD_IDS as readonly string[]).includes(id));
    }
  }
});

test("Finder: Wer nur Stärke oder nur Locken angibt, bekommt die Empfehlung der früheren Einzelfrage", () => {
  for (const inShop of [shop, new Set<MethodId>(), new Set<MethodId>(METHOD_IDS)]) {
    for (const who of ["self", "pro"] as const) {
      for (const goal of GOALS) {
        for (const thickness of ["fine", "medium"] as const) {
          for (const structure of ["glatt", "wellig", "unsure"] as const) {
            assert.deepEqual(rankMethods({ goal, structure, thickness, who }, inShop), legacyRank({ goal, hair: thickness, who }, inShop));
          }
        }
        for (const structure of ["lockig", "kraus"] as const) {
          assert.deepEqual(rankMethods({ goal, structure, thickness: "unsure", who }, inShop), legacyRank({ goal, hair: "curly", who }, inShop));
        }
      }
    }
  }
});

test("Finder: Locken führen zum Tressenband, Hochstecken zu Tape oder Bondings", () => {
  assert.equal(rankMethods({ goal: "volume", structure: "lockig", thickness: "unsure", who: "pro" }, shop)[0], "thin");
  assert.equal(rankMethods({ goal: "volume", structure: "kraus", thickness: "unsure", who: "pro" }, shop)[0], "thin");
  assert.ok(["invisible", "keratin"].includes(rankMethods({ goal: "updo", structure: "glatt", thickness: "fine", who: "pro" }, shop)[0]));
  assert.equal(rankMethods({ goal: "volume", structure: "glatt", thickness: "medium", who: "pro" }, shop)[0], "butterfly");
});

test("Finder: Fein und lockig zugleich – beide Angaben zählen", () => {
  const fineStraight = rankMethods({ goal: "updo", structure: "glatt", thickness: "fine", who: "pro" }, shop);
  const fineCurly = rankMethods({ goal: "updo", structure: "lockig", thickness: "fine", who: "pro" }, shop);
  assert.equal(fineStraight[0], "invisible");
  assert.deepEqual(fineCurly, ["thin", "invisible"]);
  for (const goal of GOALS) {
    assert.ok(rankMethods({ goal, structure: "kraus", thickness: "fine", who: "pro" }, shop).includes("thin"));
  }
});

test("Finder: Ganz unsicher – die Empfehlung folgt allein dem Ziel", () => {
  assert.deepEqual(rankMethods({ goal: "updo", structure: "unsure", thickness: "unsure", who: "pro" }, shop), ["invisible", "keratin"]);
  assert.deepEqual(rankMethods({ goal: "volume", structure: "unsure", thickness: "unsure", who: "pro" }, shop), ["butterfly", "thin"]);
});

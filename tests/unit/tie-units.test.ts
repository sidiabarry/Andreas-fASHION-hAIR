import assert from "node:assert/strict";
import test from "node:test";

import { tieUnits } from "../../src/lib/tieUnits";
import { formatLength, parseLengthCm } from "../../src/lib/units";

const N = " ";

test("tieUnits: Zahl und Einheit bleiben zusammen", () => {
  assert.equal(tieUnits("Echthaar-Topper 45 cm"), `Echthaar-Topper 45${N}cm`);
  assert.equal(tieUnits("Set 194 g · 2.010,31 € / 1 kg"), `Set 194${N}g · 2.010,31${N}€ / 1${N}kg`);
  assert.equal(tieUnits("Basis 11 × 9 cm"), `Basis 11${N}×${N}9${N}cm`);
  assert.equal(tieUnits("20 %"), `20${N}%`);
  assert.equal(tieUnits("18 in"), `18${N}in`);
});

test("tieUnits: Wörter bleiben unberührt, Anzeige-Umschaltung funktioniert weiter", () => {
  assert.equal(tieUnits("3 in der Hand, 2 gute Stücke"), "3 in der Hand, 2 gute Stücke");
  assert.equal(tieUnits("45 cm"), tieUnits(tieUnits("45 cm")));
  assert.equal(parseLengthCm("45 cm"), 45);
  assert.ok(formatLength(45, "in"));
});

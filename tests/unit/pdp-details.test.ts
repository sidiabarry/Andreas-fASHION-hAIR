import assert from "node:assert/strict";
import { test } from "node:test";

import { colorFromSpecs, repeatsSubtitle, roman, splitBenefit, starParts, withoutContained, withoutShown } from "@/components/pdp/listText";
import { getProduct, productCopy, products, productText } from "@/data/catalog";

test("Merkblatt: Eintrag entfällt, wenn er ganz in einem anderen steht", () => {
  assert.deepEqual(withoutContained(["100 % Echthaar aus Vietnam, besonders fein", "Echthaar", "Haarlänge 55 cm"]), ["100 % Echthaar aus Vietnam, besonders fein", "Haarlänge 55 cm"]);
  // Groß-/Kleinschreibung und Leerzeichen egal
  assert.deepEqual(withoutContained(["echthaar ", "Loses Echthaar am Bündel"]), ["Loses Echthaar am Bündel"]);
  // Nur ganze Wörter: „Echthaar“ steht nicht in „Echthaarperücke“
  assert.deepEqual(withoutContained(["Echthaar", "Echthaarperücke"]), ["Echthaar", "Echthaarperücke"]);
  // Gleiche Einträge bleiben einmal stehen, Reihenfolge unverändert, nichts ergänzt
  assert.deepEqual(withoutContained(["Pflege A", "Pflege B", "Pflege A"]), ["Pflege A", "Pflege B"]);
  assert.deepEqual(withoutContained([]), []);
});

test("Merkblatt: echte Stücke 425 und 435 zeigen „Echthaar“ nicht doppelt", () => {
  for (const slug of ["genius-weft-55-cm-blond-ombre-425", "double-drawn-echthaar-45-cm-dunkelbraun-435"]) {
    const product = getProduct(slug);
    assert.ok(product, slug);
    const specs = productText(product, "de").specs;
    const shown = withoutContained(specs);
    assert.ok(!shown.includes("Echthaar"), slug);
    assert.equal(shown.length, specs.length - 1, slug);
  }
});

test("Vorteile: Merkmal → Nutzen", () => {
  assert.deepEqual(splitBenefit("Lockig → das Haar bringt seine Locken mit"), { benefit: "das Haar bringt seine Locken mit", feature: "Lockig" });
  assert.deepEqual(splitBenefit("Nur ein Merkmal"), { benefit: "", feature: "Nur ein Merkmal" });
  const copy = productCopy(getProduct("genius-weft-55-cm-blond-ombre-425")!, "pt");
  for (const line of copy?.benefits ?? []) assert.ok(splitBenefit(line).benefit.length > 0, line);
});

test("Ziffern und Titel mit Goldwort", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 9].map(roman), ["I", "II", "III", "IV", "V", "IX"]);
  assert.deepEqual(starParts("Das Stück *im Detail.*"), ["Das Stück ", "im Detail.", ""]);
});

test("Farbe: Spezifikationszeile wird in allen Sprachen erkannt (de, en, es, pt)", () => {
  assert.equal(colorFromSpecs(["Länge: 55 cm", "Farbe: Dunkelbraun"]), "Dunkelbraun");
  assert.equal(colorFromSpecs(["Colour: Dark brown"]), "Dark brown");
  assert.equal(colorFromSpecs(["Color: Castaño oscuro"]), "Castaño oscuro");
  assert.equal(colorFromSpecs(["Cor: Castanho-escuro"]), "Castanho-escuro");
  // „Cor“ nur als ganze Beschriftung, nicht als Wortanfang („Corte: …“)
  assert.equal(colorFromSpecs(["Corte: reto"]), null);
  assert.equal(colorFromSpecs([]), null);
});

test("Farbe: jedes Produkt mit deutscher Farbzeile hat sie auch in en, es und pt (kein deutscher Rückfall)", () => {
  for (const product of products) {
    if (!colorFromSpecs(productText(product, "de").specs)) continue;
    for (const locale of ["en", "es", "pt"] as const) {
      assert.ok(colorFromSpecs(productText(product, locale).specs), `${product.id} ${locale}: keine Farbzeile erkannt`);
    }
  }
});

test("Merkblatt: Werte, die schon in den Eigenschaften stehen, entfallen; längere Einträge bleiben", () => {
  const shown = ["55 cm", "50 g", "Glatt", "Dunkelbraun"];
  assert.deepEqual(withoutShown(["Echthaar", "Haarlänge 55 cm", "Farbe: Dunkelbraun", "Struktur: Glatt", "50 g je Packung"], shown), ["Echthaar"]);
  // Länger als Begriff plus Wert: bleibt (neue Aussage)
  assert.deepEqual(withoutShown(["Haarlänge 55 cm, am Ansatz dichter"], shown), ["Haarlänge 55 cm, am Ansatz dichter"]);
  assert.deepEqual(withoutShown(["Echthaar"], [null, ""]), ["Echthaar"]);
});

test("Schlagzeile entfällt, wenn sie nur den Untertitel wiederholt", () => {
  assert.equal(repeatsSubtitle("Dunkelbraun und 55 cm lang, glatt bis in die Spitzen", "Dunkelbraun, glatt"), true);
  assert.equal(repeatsSubtitle("Ein Topper, der wie eigenes Haar fällt", "Blond mit Reflexen"), false);
  assert.equal(repeatsSubtitle("Irgendetwas", ""), false);
});

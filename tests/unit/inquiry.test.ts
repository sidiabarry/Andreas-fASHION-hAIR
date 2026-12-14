import assert from "node:assert/strict";
import { test } from "node:test";

import { getProductById } from "@/data/catalog";
import { amountKindFor, CUSTOM_STRUCTURES, CUSTOM_SYSTEMS, methodFor, parseRef, systemForCategory } from "@/lib/custom-request";
import { HAIR_STRUCTURES, METHOD_IDS } from "@/lib/hair-options";
import { inquirySchema } from "@/lib/validation";

const valid = {
  email: "kundin@example.org",
  message: "Ich hätte gern einen Topper.",
  name: "Test Kundin",
  privacy: true,
  startedAt: Date.now() - 10_000,
  topic: "massanfertigung",
};

test("Maßanfertigung: Strukturliste gemeinsam für Finder und Formular, mit Kraus", () => {
  assert.deepEqual([...HAIR_STRUCTURES], ["glatt", "wellig", "lockig", "kraus"]);
  assert.deepEqual([...CUSTOM_STRUCTURES], [...HAIR_STRUCTURES, "unsure"]);
  for (const id of METHOD_IDS) assert.ok((CUSTOM_SYSTEMS as readonly string[]).includes(id), id);
});

test("Maßanfertigung: Mengenfrage passt zur Produktart", () => {
  for (const id of METHOD_IDS) assert.equal(amountKindFor(id), "fullness", id);
  assert.equal(amountKindFor("topper"), "area");
  assert.equal(amountKindFor("pony"), "area");
  assert.equal(amountKindFor("haarsystem"), "area");
  assert.equal(amountKindFor("peruecke"), "head");
  assert.equal(amountKindFor("unsure"), "free");
  assert.equal(amountKindFor(""), "free");
  assert.equal(methodFor("thin"), "thin");
  assert.equal(methodFor("topper"), "");
});

test("Bezugsstück: nur Katalognummern, alles andere wird ignoriert", () => {
  assert.equal(parseRef("200"), 200);
  assert.equal(parseRef("17"), 17);
  for (const bad of ["", "0", "017", "-1", "1e3", "0x10", " 200", "200 ", "12.5", "1234567", "<script>", "200<b>", undefined, null, 200, ["200"]]) {
    assert.equal(parseRef(bad), null, JSON.stringify(bad));
  }
  assert.equal(systemForCategory("topper"), "topper");
  assert.equal(systemForCategory("peruecken"), "peruecke");
  assert.equal(systemForCategory("pony"), "pony");
  assert.equal(systemForCategory("maenner"), "haarsystem");
  assert.equal(systemForCategory("pflege"), "");
});

test("Bezugsstück: Topper Nr. 200 und Nr. 17 sind verschiedene Stücke im Katalog", () => {
  const a = getProductById(200);
  const b = getProductById(17);
  assert.ok(a && b);
  assert.notEqual(a.slug, b.slug);
  assert.equal(systemForCategory(a.category), "topper");
  assert.equal(systemForCategory(b.category), "topper");
});

test("Anfrage: neue Felder der Maßanfertigung werden angenommen", () => {
  const r = inquirySchema.safeParse({ ...valid, area: ["scheitel", "oberkopf"], base: "13 × 10", head: "", ref: "200", structure: "kraus", system: "topper" });
  assert.ok(r.success, JSON.stringify(r.error?.issues));
  assert.deepEqual(r.data.area, ["scheitel", "oberkopf"]);
  assert.equal(r.data.ref, 200);
  assert.equal(r.data.structure, "kraus");
  assert.equal(r.data.system, "topper");
  assert.equal(r.data.base, "13 × 10");

  const ext = inquirySchema.safeParse({ ...valid, fullness: "more", method: "thin", system: "thin" });
  assert.ok(ext.success, JSON.stringify(ext.error?.issues));
  assert.equal(ext.data.method, "thin");
  assert.equal(ext.data.fullness, "more");
});

test("Anfrage: ohne neue Felder gültig wie bisher", () => {
  const r = inquirySchema.safeParse(valid);
  assert.ok(r.success, JSON.stringify(r.error?.issues));
  assert.equal(r.data.ref, null);
  assert.deepEqual(r.data.area, []);
  assert.equal(r.data.system, "");
});

test("Anfrage: fremde Werte in Auswahlfeldern werden verworfen, nie übernommen", () => {
  const r = inquirySchema.safeParse({ ...valid, area: ["scheitel", "<b>"], fullness: "alles", ref: "<script>alert(1)</script>", structure: "x", system: "evil" });
  assert.ok(r.success, JSON.stringify(r.error?.issues));
  assert.deepEqual(r.data.area, []);
  assert.equal(r.data.fullness, "");
  assert.equal(r.data.ref, null);
  assert.equal(r.data.structure, "");
  assert.equal(r.data.system, "");
  assert.equal(inquirySchema.safeParse({ ...valid, method: "evil" }).success, false);
  assert.equal(inquirySchema.safeParse({ ...valid, base: "x".repeat(41) }).success, false);
});

import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { clientMessages } from "@/i18n/client-messages";
import de from "@/messages/de.json";
import en from "@/messages/en.json";
import es from "@/messages/es.json";
import pt from "@/messages/pt.json";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

/** Client-Dateien und Hilfsfunktionen, denen ein Übersetzer übergeben wird (z. B. unitText). */
const sources = files(join(process.cwd(), "src"))
  .map((path) => ({ path, text: readFileSync(path, "utf8") }))
  .filter(({ text }) => /^\s*["']use client["']/.test(text) || /type RootT\b/.test(text));

/** Alle Schlüssel, die eine Datei über ihre Übersetzer liest (statischer Teil vor einem `${…}`). */
function usedKeys(text: string): string[] {
  const keys: string[] = [];
  const translators = new Map<string, string>();
  for (const m of text.matchAll(/const (\w+) = useTranslations\((?:["'](\w+)["'])?\)/g)) translators.set(m[1], m[2] ?? "");
  if (/type RootT\b/.test(text)) translators.set("t", "");
  for (const [name, ns] of translators) {
    const call = new RegExp(`\\b${name}(?:\\.raw|\\.rich|\\.has|\\.markup)?\\(\\s*([\`"'])([^\`"']+)\\1`, "g");
    for (const m of text.matchAll(call)) {
      const key = m[2].split("${")[0].replace(/\.$/, "");
      if (key) keys.push(ns ? `${ns}.${key}` : key);
    }
  }
  return keys;
}

function has(messages: unknown, key: string): boolean {
  let node: unknown = messages;
  for (const part of key.split(".")) {
    if (!node || typeof node !== "object" || !(part in (node as object))) return false;
    node = (node as Record<string, unknown>)[part];
  }
  return true;
}

test("Client-Komponenten finden jeden ihrer Schlüssel in der Auswahl für den Browser", () => {
  assert.ok(sources.length > 20, "Client-Dateien gefunden");
  const missing: string[] = [];
  let count = 0;
  for (const { path, text } of sources) {
    for (const key of usedKeys(text)) {
      count++;
      for (const [lang, messages] of Object.entries({ de, en, es, pt })) {
        const picked = clientMessages(messages as Record<string, unknown>);
        // nur Schlüssel prüfen, die es überhaupt gibt (Tippfehler fängt i18n.test.ts bzw. der Typprüfer)
        if (has(messages, key) && !has(picked, key)) missing.push(`${lang}: ${key} (${path.split("/src/")[1]})`);
      }
    }
  }
  assert.ok(count > 100, `nur ${count} Schlüssel gefunden – Suchmuster prüfen`);
  assert.deepEqual(missing, []);
});

test("Auswahl für den Browser ist deutlich kleiner als alle Texte", () => {
  const all = JSON.stringify(de).length;
  const picked = JSON.stringify(clientMessages(de as Record<string, unknown>)).length;
  assert.ok(picked < all * 0.5, `${picked} von ${all} Zeichen`);
  // Texte, die nur Server-Komponenten rendern, gehen nicht mit
  for (const ns of ["home", "about", "guide", "faqPage", "legal", "objections"]) assert.ok(!(ns in clientMessages(de as Record<string, unknown>)), ns);
});

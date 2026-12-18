# Andrea’s Fashion Hair – Arbeitsregeln für Claude

Shop der HaarManufaktur von Andreia Pereira Da Costa („Andrea“), Iserlohn: Echthaar-Topper, Perücken, Pony, Haarsysteme, Pflege; Extensions (6 Methoden) nur auf Anfrage. Next.js 16 App Router, React 19, TS, next-intl, Vercel. Ton: ruhig, würdevoll, ehrlich – nie mitleidig, nie marktschreierisch.

Diese Datei lädt **jeder** Agent komplett. Kurz halten; Details stehen in `docs/` und werden nur bei Bedarf gelesen.

## Befehle

- `npm run wt:prepare` – zuerst in jedem frischen Worktree (node_modules per Hardlink, Routentypen, eigener Port)
- `npm run verify` – Lint + Typecheck + Unit-Tests (schnell, vor jedem Commit)
- `npm run build` – Production-Build inkl. `check:launch` (Warnmodus)
- `AFH_DEMO=1 npx next dev -p <PORT>` – Demo-Modus mit Kasse; Port aus `wt:prepare`
- `npm run check:launch` – fehlende Pflichtangaben

## Wo was liegt (Zuständigkeit = Agent in `.claude/agents/`)

| Bereich | Dateien | Agent |
| --- | --- | --- |
| Startseite, „Über Andrea“, Partikel/Film | `src/app/[locale]/page.tsx`, `ueber-andrea/`, `src/components/home/**`, `src/components/fx/**`, `globals.css` (nur `af-home*`/neue Tokens) | `home-design` |
| Kollektion, Produkt, Warenkorb, Kasse, Bestellung | `kollektion/ produkt/ warenkorb/ kasse/ bestellung/`, `src/components/{product,cart}/**`, `src/lib/{cart,order,money}.ts` | `shop-conversion` |
| Rechtstexte, Firmendaten, Launch-Sperre | `src/content/legal/**`, `src/config/**`, `scripts/check-launch.ts`, `docs/COMPLIANCE.md` | `legal-compliance` |
| Übersetzungen | `src/messages/**`, `scripts/catalog-i18n/**`, `src/i18n/**` | `i18n` |
| Plattform, Sicherheit, Server, DB | `next.config.ts`, `src/proxy.ts`, `src/server/**`, `src/app/api/**`, `supabase/**`, `src/lib/{seo,jsonld,validation}.ts` | `platform` |
| Prüfen (Build, Tests, Screenshots, axe) | nur lesen/ausführen | `qa` |
| Code finden, Fragen beantworten | nur lesen | `scout` |

Gemeinsam genutzt (nur ergänzen, nie umbenennen): Tokens in `globals.css` (`docs/DESIGN-TOKENS.md`), `src/data/catalog.ts`-API, `useCart()`, `Link` aus `@/i18n/navigation`. Schnittstellen: `docs/ARCHITEKTUR.md`.

## Harte Regeln

1. **Nichts erfinden.** Keine Fakten, Zahlen, Bewertungen, Zitate, Preise, Rechtsangaben. Unbekanntes bleibt `null` bzw. wird als offene Frage gemeldet. Quelle für Andrea: `docs/ANDREA-GESCHICHTE.md`.
2. Keine Heilversprechen, keine Krankenkassen-Aussagen, keine Countdowns, Streichpreise, Fake-Knappheit (echt ist nur: jedes Stück gibt es einmal).
3. Kein Drittanbieter im Browser (keine CDNs, Fonts, Analytics, Embeds) – sonst wird ein Cookie-Banner nötig. CSP mit Nonce: keine Inline-Skripte.
4. Server Components als Standard; `"use client"` nur wo Interaktion nötig ist. Preise nur serverseitig aus dem Katalog.
5. Jede sichtbare Zeichenkette über `src/messages/<lang>.json` (de, en, es, pt freigeschaltet; Portugiesisch = pt-BR, Glossar `docs/arbeitsnotizen/i18n-pt-glossar.md`). Neue Schlüssel immer in **allen** freigeschalteten Sprachen anlegen.
6. Bewegung: transform/opacity, `prefers-reduced-motion` und Pause-Schalter respektieren, Zielgröße ≥ 44 px, Kontrast laut Tokens.
7. Commit-Nachrichten auf Deutsch, kurz, im Stil der bisherigen Historie.

## Arbeitsweise mit Agenten (Token sparen)

- **Orchestrator** (Hauptsitzung) plant, verteilt, merged, pusht. Er liest keine großen Dateien selbst, sondern fragt `scout`.
- Schreibende Agenten arbeiten **im eigenen Worktree** (`isolation: worktree`), committen dort und nennen am Ende den Branch. Der Orchestrator merged in den Arbeitsbranch; nur er pusht.
- **Übergaben über Dateien, nicht über den Chat:** ausführliche Ergebnisse nach `$COORD/findings/<agent>-<thema>.md` im eigenen Worktree (`$COORD` gibt `wt:prepare` aus; Agenten dürfen nicht außerhalb ihres Worktrees schreiben). Antwort an den Orchestrator: höchstens 10 Zeilen – Ergebnis, Branch, Pfad zur Notiz, offene Fragen.
- Gezielt lesen: erst `Grep`/`Glob`, dann `Read` mit `offset/limit`. Nie lesen: `package-lock.json`, `.next/`, Fotos in `public/assets/originals/`, übersetzte Rechtstexte, wenn Deutsch reicht.
- Befehlsausgaben kürzen (`| tail -20`, `grep -E "error|fail"`). Screenshots für eigene Prüfung mit `deviceScaleFactor: 1`.
- Unabhängige Aufgaben parallel starten; nie zwei Agenten auf dieselben Dateien.

## Freigaben und Livegang
- **Ein Push auf diesen Branch kann live gehen.** Laut Deployment-Metadaten vom 17.12. wurde der Stand dieses Branches als Production auf `andreasfashionhair.com` ausgeliefert. [BITTE BESTÄTIGEN: Ist das so gewollt?]
- Darum: Der Orchestrator pusht, merged in `main` und öffnet Pull Requests **nur nach ausdrücklicher Freigabe von Sidia**.
- Keine Testdaten und keine Testbestellungen in Production. Tests nur im Demo-Modus (`AFH_DEMO=1`).
- Keine Secrets in Chat, Code, Notizen oder Commits. Nach einem Key-Wechsel prüfen, dass der neue Wert an **allen** Stellen steht (Vercel, ggf. Supabase, lokale Datei).
- Die Nachsende-Route `/api/intern/mail-nachsenden` ist durch `MAIL_RESEND_TOKEN` geschützt. Token nach Gebrauch in Vercel löschen.

## Mail und Benachrichtigungen (Namen, keine Werte)
`RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO_OWNER`, `MAIL_COPY_TO` (identische Kopie an Sidia), `MAIL_RESEND_TOKEN`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
`MAIL_COPY_TO` und `MAIL_RESEND_TOKEN` fehlen noch in `.env.example`. [ERGÄNZEN]
Absender-Domain für Kundenmails: [OFFEN: `andreasfashionhair.com` oder `bpagentics.com`? Im Code steht sie nicht, sie kommt aus `MAIL_FROM` in Vercel.]

## Entscheidungen, die feststehen (aus Docs und Sessions)
- Live-Domain: `andreasfashionhair.com` (in Vercel seit 30.11.). Die `.de`-Domain ist laut Inhaberin erledigt.
- Sprachen: de, en, es, pt (pt-BR). fr ist nicht mehr freigeschaltet. Bei neuen Sprachen `latin-ext` in `src/app/fonts.ts` wieder ergänzen.
- Schriften: Geist, Geist Mono, Cormorant Garamond. Der Claim „HaarManufaktur" ist ein Vektor, Pinyon Script wird nicht mehr geladen.
- Name: überall „Andrea's Fashion Hair" (typografischer Apostroph), die Person heißt „Andrea". Nur Impressum und `ownerFullName` führen den rechtlichen Namen.
- Kasse in Production bleibt geschlossen, bis die Zahlungswege geklärt sind (`docs/CHECKLISTE-LAUNCH.md`).
- Fragen an Andrea (Rücksendekosten, Stückzahl in der Telegram-Kurzmeldung, Preis in der Pille u.a.) stehen in `docs/STAND.md`. Nicht selbst beantworten.

## Abnahme bei Design-Änderungen
1. Mobil: Angebot, Preis und CTA im ersten Bildschirm.
2. Ein Fremder versteht in 10 Sekunden, was angeboten wird und was er tun soll.
3. Kein Element aus der Anti-AI-Liste.
4. `npm run verify`, Build und axe ohne Verstoß, Ergebnis nennen statt behaupten.

**Anti-AI-Liste:** [BITTE ERGÄNZEN: drei konkrete Merkmale, die für Sidia „nach KI" aussehen, plus ein Gegenbeispiel-Link.]

## Glossar
Resend (Mail), Supabase (Datenbank), Vercel (Hosting), Telegram-Bot (Meldung bei Bestellung/Anfrage), Orchestrator (Hauptsitzung), Worktree (isolierte Arbeitskopie eines Agenten), Einzelstück (jedes Stück gibt es einmal).

## Übergabe
Aktueller Stand und offene Punkte: `docs/UEBERGABE.md` und `docs/STAND.md`. Am Ende jeder Session beide aktualisieren.

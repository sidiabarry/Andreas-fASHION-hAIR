"use client";

import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

import { Field } from "@/components/forms/Field";
import { Honeypot } from "@/components/forms/Honeypot";
import { StartedAt } from "@/components/forms/StartedAt";
import { amountKindFor, CUSTOM_STRUCTURES, CUSTOM_SYSTEMS, methodFor } from "@/lib/custom-request";
import { METHOD_IDS } from "@/lib/hair-options";
import type { CustomStructure, CustomSystem } from "@/lib/custom-request";
import { FULLNESS_LEVELS, HAIR_AREAS } from "@/lib/hair-options";
import type { Fullness, HairArea } from "@/lib/hair-options";

const STEPS = ["system", "length", "color", "structure", "amount", "contact"] as const;

/** Schnellwahl für Länge und Farbe: setzt nur den Text im Feld (der Server bekommt wie bisher das Freitextfeld). Schlüssel zu `custom.quick.*`. */
const LENGTH_CHIPS = ["lengthShort", "lengthMid", "lengthLong", "unsure"] as const;
const COLOR_CHIPS = ["blond", "brown", "copper", "grey", "black"] as const;

/**
 * Maßanfertigung in sechs Schritten. Alle Schritte bleiben im Formular (nur ausgeblendet),
 * damit jede Eingabe beim Absenden mitgeht. System, Struktur und die Angaben aus Schritt 5 gehen als eigene Felder
 * an den Server (feste Listen aus `@/lib/hair-options`); Schritt 5 fragt je Produktart passend (`amountKindFor`).
 */
export function CustomWizard({
  action,
  alertRef,
  contact,
  errorText,
  initialProduct,
  initialSystem = "",
  locale,
  pending,
  reference,
}: {
  action: (payload: FormData) => void;
  alertRef: RefObject<HTMLDivElement | null>;
  contact: ReactNode;
  errorText: string | null;
  initialProduct: string;
  /** Vorauswahl aus dem Bezugsstück (Topper → Topper usw.), änderbar */
  initialSystem?: CustomSystem | "";
  locale: string;
  pending: boolean;
  /** Geprüfte Katalognummer des Bezugsstücks (?ref=) */
  reference?: number;
}) {
  const t = useTranslations("custom");
  const ti = useTranslations("inquiry");
  const id = useId();
  // Nach einem Fehler (Pflichtfelder liegen im letzten Schritt) bleibt der Kontaktschritt offen.
  const [step, setStep] = useState(errorText ? STEPS.length - 1 : 0);
  const [system, setSystem] = useState<CustomSystem | "">(initialSystem);
  const [structure, setStructure] = useState<CustomStructure | "">("");
  const [fullness, setFullness] = useState<Fullness | "">("");
  const [areas, setAreas] = useState<HairArea[]>([]);
  const [length, setLength] = useState("");
  const [color, setColor] = useState("");
  const [summary, setSummary] = useState<{ label: string; step: number; value: string }[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const last = step === STEPS.length - 1;
  const kind = amountKindFor(system);
  // Titel und Hinweis: in Schritt 5 je Produktart, sonst je Schritt
  const head = STEPS[step] === "amount" ? `amount.${kind}` : `steps.${STEPS[step]}`;

  // „Ihre Angaben“ vor dem Senden: liest, was in den Schritten gewählt oder getippt wurde (nur Nichtleeres)
  const collect = () => {
    const form = formRef.current;
    if (!form) return [];
    const typed = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? "";
    const picked = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.closest("label")?.textContent?.trim() ?? "";
    const areaList = [...form.querySelectorAll<HTMLInputElement>('input[name="area"]:checked')].map((input) => input.closest("label")?.textContent?.trim() ?? "").join(", ");
    const amount = [picked("fullness"), areaList, typed("amount"), typed("base"), typed("head")].filter(Boolean).join(", ");
    return [
      { label: t("summary.system"), step: 0, value: picked("system") },
      { label: t("summary.length"), step: 1, value: typed("length") },
      { label: t("summary.color"), step: 2, value: typed("color") },
      { label: t("summary.structure"), step: 3, value: picked("structure") },
      { label: t("summary.amount"), step: 4, value: amount },
    ].filter((row) => row.value);
  };

  const go = (next: number) => {
    const target = Math.min(STEPS.length - 1, Math.max(0, next));
    if (target === STEPS.length - 1) setSummary(collect());
    setStep(target);
    document.getElementById(`${id}-title`)?.focus();
  };

  const choice = <T extends string>(name: string, ids: readonly T[], value: T | "", set: (v: T) => void, label: (v: T) => string) => (
    <div aria-labelledby={`${id}-title`} className="af-choices mf-choices" role="radiogroup">
      {ids.map((option) => (
        <label className="af-choice mf-choice" data-on={value === option} key={option}>
          <input checked={value === option} className="af-ui-check" name={name} onChange={() => set(option)} type="radio" value={option} />
          <span>{label(option)}</span>
        </label>
      ))}
    </div>
  );

  // Schnellwahl als Tasten mit Haarlinie (keine Pflicht): ein Druck trägt den Text ins Feld darunter ein, tippen geht weiter
  const quick = (group: string, keys: readonly string[], value: string, set: (v: string) => void) => (
    <div aria-label={t(`quick.${group}`)} className="mf-quick" role="group">
      {keys.map((key) => {
        const label = t(`quick.${key}`);
        return (
          <button aria-pressed={value === label} className="mf-quick__btn" key={key} onClick={() => set(value === label ? "" : label)} type="button">
            {label}
          </button>
        );
      })}
    </div>
  );

  return (
    <form
      action={action}
      className="af-form af-wizard mf-wiz"
      noValidate
      ref={formRef}
      onKeyDown={(event) => {
        // Enter in einem Textfeld geht zum nächsten Schritt statt abzusenden
        if (event.key === "Enter" && !last && (event.target as HTMLElement).tagName === "INPUT" && (event.target as HTMLInputElement).type === "text") {
          event.preventDefault();
          go(step + 1);
        }
      }}
    >
      {errorText ? (
        <div className="af-msg" data-kind="error" ref={alertRef} role="alert" tabIndex={-1}>
          {errorText}
        </div>
      ) : null}
      <input name="locale" type="hidden" value={locale} />
      <input name="topic" type="hidden" value="massanfertigung" />
      <input name="method" type="hidden" value={methodFor(system)} />
      <input name="product" type="hidden" value={initialProduct} />
      {reference ? <input name="ref" type="hidden" value={reference} /> : null}
      <StartedAt />
      <Honeypot />

      <div className="af-wizard__head mf-wiz__head">
        <div className="mf-wiz__meta">
          <p className="af-mono" aria-live="polite">
            {t("stepOf", { step: step + 1, total: STEPS.length })}
          </p>
          {/* Fortschritt als sechs Haarlinien (wie der Technik-Finder); erledigte und aktuelle in Tinte */}
          <ol aria-hidden="true" className="mf-wiz__steps">
            {STEPS.map((key, i) => (
              <li data-on={i <= step || undefined} key={key} />
            ))}
          </ol>
        </div>
        <h2 className="mf-wiz__title" id={`${id}-title`} tabIndex={-1}>
          {t(`${head}.title`)}
        </h2>
        <p className="af-note mf-wiz__hint">{t(`${head}.hint`)}</p>
      </div>

      <div className="mf-groups" hidden={step !== 0}>
        {/* Zwölf Möglichkeiten in drei Gruppen: Extensions nach Methode, Haarteile, „weiß ich noch nicht“ */}
        {[
          { id: "extensions", ids: CUSTOM_SYSTEMS.filter((v) => (METHOD_IDS as readonly string[]).includes(v)) },
          { id: "pieces", ids: CUSTOM_SYSTEMS.filter((v) => v === "topper" || v === "peruecke" || v === "pony" || v === "haarsystem") },
          { id: "other", ids: CUSTOM_SYSTEMS.filter((v) => v === "unsure") },
        ].map((group) => (
          <div className="mf-group" key={group.id} role="group" aria-label={group.id === "other" ? undefined : t(`groups.${group.id}`)} aria-labelledby={group.id === "other" ? `${id}-title` : undefined}>
            {group.id === "other" ? null : <p className="af-mono mf-group__title">{t(`groups.${group.id}`)}</p>}
            {choice("system", group.ids, system, setSystem, (v) => (v === "topper" || v === "peruecke" || v === "pony" || v === "haarsystem" || v === "unsure" ? t(`systems.${v}`) : t(`methods.${v}`)))}
          </div>
        ))}
      </div>
      <div hidden={step !== 1}>
        {quick("lengthChips", LENGTH_CHIPS, length, setLength)}
        <Field label={t("steps.length.label")} name="length" optionalLabel={t("optional")}>
          {(p) => <input {...p} className="af-ui-field" maxLength={60} onChange={(event) => setLength(event.target.value)} value={length} />}
        </Field>
      </div>
      <div hidden={step !== 2}>
        {/* Fotos kann das Formular nicht annehmen: derselbe Hinweis wie im Extensions-Formular */}
        {quick("colorChips", COLOR_CHIPS, color, setColor)}
        <Field hint={ti("photoNote")} label={t("steps.color.label")} name="color" optionalLabel={t("optional")}>
          {(p) => <input {...p} className="af-ui-field" maxLength={80} onChange={(event) => setColor(event.target.value)} value={color} />}
        </Field>
      </div>
      <div hidden={step !== 3}>{choice("structure", CUSTOM_STRUCTURES, structure, setStructure, (v) => t(`structures.${v}`))}</div>
      <div className="mf-amount" hidden={step !== 4}>
        {kind === "fullness" ? (
          <>
            {choice("fullness", FULLNESS_LEVELS, fullness, setFullness, (v) => t(`fullness.${v}`))}
            <Field label={t("amount.fullness.label")} name="amount" optionalLabel={t("optional")}>
              {(p) => <input {...p} className="af-ui-field" maxLength={80} />}
            </Field>
          </>
        ) : kind === "area" ? (
          <>
            {/* Mehrere Stellen möglich: Kästchen statt Kreise */}
            <div aria-labelledby={`${id}-title`} className="af-choices mf-choices" role="group">
              {HAIR_AREAS.map((area) => {
                const on = areas.includes(area);
                return (
                  <label className="af-choice mf-choice" data-on={on} key={area}>
                    <input
                      checked={on}
                      className="af-ui-check"
                      name="area"
                      onChange={() => setAreas((list) => (on ? list.filter((a) => a !== area) : HAIR_AREAS.filter((a) => a === area || list.includes(a))))}
                      type="checkbox"
                      value={area}
                    />
                    <span>{t(`areas.${area}`)}</span>
                  </label>
                );
              })}
            </div>
            <Field hint={t("amount.area.baseHint")} label={t("amount.area.label")} name="base" optionalLabel={t("optional")}>
              {(p) => <input {...p} className="af-ui-field" maxLength={40} />}
            </Field>
          </>
        ) : kind === "head" ? (
          <Field label={t("amount.head.label")} name="head" optionalLabel={t("optional")}>
            {(p) => <input {...p} className="af-ui-field" inputMode="decimal" maxLength={40} />}
          </Field>
        ) : (
          <Field label={t("amount.free.label")} name="amount" optionalLabel={t("optional")}>
            {(p) => <input {...p} className="af-ui-field" maxLength={80} />}
          </Field>
        )}
      </div>
      {last && summary.length ? (
        <section aria-labelledby={`${id}-summary`} className="mf-summary">
          <h3 className="af-mono" id={`${id}-summary`}>
            {t("summary.title")}
          </h3>
          <dl>
            {summary.map((row) => (
              <div key={row.step}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
                <dd>
                  <button className="af-link" onClick={() => go(row.step)} type="button">
                    {t("summary.change")}
                    <span className="af-sr"> ({row.label})</span>
                  </button>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <div className="af-form" hidden={!last}>
        {contact}
      </div>

      {!last ? (
        <div className="af-wizard__nav mf-wiz__nav" data-sticky="true">
          {step > 0 ? (
            <button className="af-cta-line" onClick={() => go(step - 1)} type="button">
              {t("back")}
            </button>
          ) : (
            <span />
          )}
          <button className="af-cta-gold af-glass af-glass--gold" onClick={() => go(step + 1)} type="button">
            {t("next")}
          </button>
        </div>
      ) : (
        <div className="af-wizard__nav mf-wiz__nav">
          <button className="af-cta-line" onClick={() => go(step - 1)} type="button">
            {t("back")}
          </button>
          <span aria-busy={pending} className="af-sr">
            {pending ? t("sending") : ""}
          </span>
        </div>
      )}
    </form>
  );
}

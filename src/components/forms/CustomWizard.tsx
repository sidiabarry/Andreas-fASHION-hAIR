"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import type { ReactNode, RefObject } from "react";

import { Field } from "@/components/forms/Field";
import { Honeypot } from "@/components/forms/Honeypot";
import { StartedAt } from "@/components/forms/StartedAt";
import { amountKindFor, CUSTOM_STRUCTURES, CUSTOM_SYSTEMS, methodFor } from "@/lib/custom-request";
import type { CustomStructure, CustomSystem } from "@/lib/custom-request";
import { FULLNESS_LEVELS, HAIR_AREAS } from "@/lib/hair-options";
import type { Fullness, HairArea } from "@/lib/hair-options";

const STEPS = ["system", "length", "color", "structure", "amount", "contact"] as const;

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
  const last = step === STEPS.length - 1;
  const kind = amountKindFor(system);
  // Titel und Hinweis: in Schritt 5 je Produktart, sonst je Schritt
  const head = STEPS[step] === "amount" ? `amount.${kind}` : `steps.${STEPS[step]}`;

  const go = (next: number) => {
    setStep(Math.min(STEPS.length - 1, Math.max(0, next)));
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

  return (
    <form
      action={action}
      className="af-form af-wizard mf-wiz"
      noValidate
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

      <div hidden={step !== 0}>{choice("system", CUSTOM_SYSTEMS, system, setSystem, (v) => (v === "topper" || v === "peruecke" || v === "pony" || v === "haarsystem" || v === "unsure" ? t(`systems.${v}`) : t(`methods.${v}`)))}</div>
      <div hidden={step !== 1}>
        <Field label={t("steps.length.label")} name="length" optionalLabel={t("optional")}>
          {(p) => <input {...p} className="af-ui-field" maxLength={60} />}
        </Field>
      </div>
      <div hidden={step !== 2}>
        {/* Fotos kann das Formular nicht annehmen: derselbe Hinweis wie im Extensions-Formular */}
        <Field hint={ti("photoNote")} label={t("steps.color.label")} name="color" optionalLabel={t("optional")}>
          {(p) => <input {...p} className="af-ui-field" maxLength={80} />}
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
      <div className="af-form" hidden={!last}>
        {contact}
      </div>

      {!last ? (
        <div className="af-wizard__nav mf-wiz__nav">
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

"use client";

import { appendVideoRequest } from "@/lib/video-note";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { FocusEvent, FormEvent, ReactNode } from "react";

import { Arrow } from "@/components/Arrow";
import { useCart } from "@/components/cart/CartProvider";
import { unitText } from "@/components/cart/unitText";
import { Field } from "@/components/forms/Field";
import { Honeypot } from "@/components/forms/Honeypot";
import { deliveryParams, ORDER_COUNTRIES, shippingCents, zoneForCountry } from "@/config/shipping";
import type { Locale } from "@/i18n/locales";
import { Link, useRouter } from "@/i18n/navigation";
import { formatPrice } from "@/lib/money";
import { placeOrder } from "@/server/actions";
import { track } from "@/lib/funnel-client";
import { tieUnits } from "@/lib/tieUnits";

import "./checkout.css";

export type CheckoutLegal = {
  buyButton: string;
  agbConsent: string;
  withdrawalNote: string;
  privacyNote: string;
  notesTitle: string;
  notes: string[];
  notesLang: string;
  notesPreface: string | null;
  /** Hinweis auf die gesetzliche Gewährleistung (Alt-Text bzw. Text, solange die amtliche Grafik fehlt) */
  warranty: string;
  warrantyImage: { src: string; width: number; height: number } | null;
  links: { agb: string; widerruf: string; datenschutz: string };
};

type Values = { name: string; email: string; phone: string; street: string; postalCode: string; city: string; country: string; note: string };
const EMPTY: Values = { city: "", country: "DE", email: "", name: "", note: "", phone: "", postalCode: "", street: "" };
const REQUIRED: (keyof Values)[] = ["name", "email", "street", "postalCode", "city", "country"];

/** Ersetzt {agb}, {widerruf}, {datenschutz} in Rechtstexten durch Links auf die Rechtsseiten. */
function linked(template: string, links: CheckoutLegal["links"]): ReactNode[] {
  const paths = { agb: "/agb", datenschutz: "/datenschutz", widerruf: "/widerruf" } as const;
  return template.split(/(\{agb\}|\{widerruf\}|\{datenschutz\})/).map((part, index) => {
    const key = part.slice(1, -1) as keyof typeof paths;
    if (part.startsWith("{") && key in paths) {
      return (
        <Link className="af-link" href={paths[key]} key={index} target="_blank">
          {links[key]}
        </Link>
      );
    }
    return part;
  });
}

function validate(values: Values, video = false): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const key of REQUIRED) if (!values[key].trim()) errors[key] = "required";
  if (values.name.trim() && values.name.trim().length < 2) errors.name = "tooShort";
  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = "email";
  if (values.postalCode.trim() && !/^[A-Za-z0-9 -]{3,12}$/.test(values.postalCode.trim())) errors.postalCode = "postalCode";
  if (values.phone.trim() && !/^[+0-9 ()/.-]{5,40}$/.test(values.phone.trim())) errors.phone = "phone";
  // Deutsche Postleitzahlen haben genau fünf Ziffern
  if (values.country === "DE" && values.postalCode.trim() && !/^\d{5}$/.test(values.postalCode.trim())) errors.postalCode = "postalCodeDe";
  // Das Video kommt per WhatsApp: ohne Handynummer kann es nicht ankommen
  if (video && !values.phone.trim()) errors.phone = "phoneVideo";
  if (!ORDER_COUNTRIES.includes(values.country)) errors.country = "country";
  return errors;
}

/**
 * Am Desktop läuft die Übersicht mit (CSS: sticky ab 961 px). Ist sie höher als der Bildschirm, wird `top` negativ:
 * Der obere Teil rollt weg, der Bestellknopf bleibt unten im Blick. Am Handy steht sie still, der Wert bleibt ungenutzt.
 */
function pinSummary(element: HTMLDivElement | null) {
  if (!element) return;
  const update = () => {
    const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--af-nav-h")) || 72;
    const top = Math.min(nav + 24, window.innerHeight - element.offsetHeight - 24);
    element.style.setProperty("--ksum-top", `${Math.round(top)}px`);
  };
  update();
  const observer = new ResizeObserver(update);
  observer.observe(element);
  window.addEventListener("resize", update);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", update);
  };
}

export function Checkout({ legal, carrier, whatsapp }: { legal: CheckoutLegal; carrier: string; whatsapp: string | null }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const cart = useCart();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const [video, setVideo] = useState(false);
  const [meta, setMeta] = useState<{ key: string; startedAt: number } | null>(() => ({ key: crypto.randomUUID(), startedAt: Date.now() }));
  const summary = useRef<HTMLDivElement>(null);

  // Meldung nach dem Rendern in den Blick holen und vorlesen lassen. Der Sprung ist bewusst sofort: Schrumpft die
  // Seite (letztes Stück vergeben, leerer Warenkorb), bricht der Browser ein weiches Scrollen ab und die Kundin
  // sähe nur den Footer.
  const [alertTick, setAlertTick] = useState(0);
  const focusAlert = () => setAlertTick((tick) => tick + 1);
  useEffect(() => {
    const element = summary.current;
    if (!alertTick || !element) return;
    element.focus({ preventScroll: true });
    element.scrollIntoView({ behavior: "instant", block: "center" });
  }, [alertTick]);

  useEffect(() => track("checkout_start"), []);

  const countries = useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: "region" });
    return ORDER_COUNTRIES.map((code) => ({ code, name: names.of(code) ?? code })).sort((a, b) =>
      a.code === "DE" ? -1 : b.code === "DE" ? 1 : a.name.localeCompare(b.name, locale),
    );
  }, [locale]);

  if (!cart.ready) return <p className="af-lead">{t("common.loading")}</p>;
  if (cart.items.length === 0) {
    return (
      <div className="af-empty">
        {/* Das letzte Stück wurde gerade vergeben und aus dem Warenkorb genommen: die Erklärung bleibt sichtbar */}
        {message ? (
          <div className="af-msg" data-kind="error" ref={summary} role="alert" tabIndex={-1}>
            {message}
          </div>
        ) : null}
        <p className="af-lead">{t("checkout.emptyCart")}</p>
        <Link className="af-cta-gold af-glass af-glass--gold" href="/kollektion">
          {t("hero.ctaCollection")} <Arrow />
        </Link>
      </div>
    );
  }

  const shipping = shippingCents(values.country, cart.subtotalCents) ?? 0;
  const total = cart.subtotalCents + shipping;
  const zone = zoneForCountry(values.country).id;
  const delivery = deliveryParams();
  const set = (key: keyof Values) => (event: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => Object.fromEntries(Object.entries(current).filter(([k]) => k !== key)));
  };
  const err = (key: string) => (errors[key] ? t(`errors.${errors[key]}`) : null);
  const detailsComplete = Object.keys(validate(values, video)).length === 0;
  // Beim Verlassen eines Feldes prüfen, sobald etwas eingegeben wurde (leere Felder meldet erst das Absenden)
  const checkOnBlur = (event: FocusEvent<HTMLFormElement>) => {
    const key = (event.target as unknown as HTMLInputElement).name as keyof Values;
    if (!(key in values) || !values[key].trim()) return;
    const found = validate(values, video);
    setErrors((current) => {
      const next = { ...current };
      if (found[key]) next[key] = found[key];
      else delete next[key];
      return next;
    });
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(values, video);
    setErrors(found);
    setMissing(Object.keys(found));
    if (Object.keys(found).length) {
      setMessage(t("errors.summary", { count: Object.keys(found).length }));
      focusAlert();
      return;
    }
    if (!meta) return;
    const website = String(new FormData(event.currentTarget).get("website") ?? "");
    setMessage(null);
    setMissing([]);
    startTransition(async () => {
      const result = await placeOrder(locale, {
        ...values,
        consents: {},
        note: video ? appendVideoRequest(values.note, 800) : values.note,
        idempotencyKey: meta.key,
        items: cart.lines,
        startedAt: meta.startedAt,
        website,
      }).catch(() => null);
      if (!result) {
        setMessage(t("checkout.failed"));
        focusAlert();
        return;
      }
      if (result.ok) {
        track("order_submit");
        cart.clear();
        router.push({ pathname: `/bestellung/${result.id}`, query: { code: result.token } });
        return;
      }
      if (result.error === "sold" && result.soldSlugs) {
        const names = result.soldSlugs.map((slug) => cart.lookup(slug)?.name ?? slug).join(", ");
        result.soldSlugs.forEach((slug) => cart.remove(slug));
        setMessage(t("checkout.unavailable", { names }));
      } else if (result.error === "invalid" && result.fields) {
        setErrors(result.fields);
        setMissing(Object.keys(result.fields));
        setMessage(t("checkout.fixErrors"));
      } else if (result.error === "rate") {
        setMessage(t("checkout.rateLimited"));
      } else if (result.error === "closed") {
        setMessage(t("checkout.closed"));
      } else if (result.error === "country") {
        setErrors({ country: "country" });
        setMessage(t("checkout.fixErrors"));
      } else if (result.error === "bot") {
        setMessage(t("errors.bot"));
        setMeta({ key: meta.key, startedAt: Date.now() - 5000 });
      } else {
        setMessage(t("checkout.failed"));
      }
      focusAlert();
    });
  };

  return (
    <form className="af-checkout" noValidate onBlur={checkOnBlur} onSubmit={submit}>
      {/* Handy: eine kompakte Zeile; die Liste bleibt für Screenreader (aria-current) und ab Tablet sichtbar */}
      <ol aria-label={t("checkout.progress")} className="af-steps-nav">
        <li aria-current={!detailsComplete ? "step" : undefined}>1 · {t("checkoutx.progressDetails")}</li>
        <li aria-current={detailsComplete ? "step" : undefined}>2 · {t("checkoutx.progressOrder")}</li>
        <li>3 · {t("checkoutx.progressDone")}</li>
      </ol>
      <p aria-hidden="true" className="af-steps-compact">
        {t("checkoutx.stepOf", { n: detailsComplete ? 2 : 1, name: detailsComplete ? t("checkoutx.progressOrder") : t("checkoutx.progressDetails"), total: 3 })}
      </p>
      {message ? (
        <div className="af-msg" data-kind="error" ref={summary} role="alert" tabIndex={-1}>
          {message}
          {missing.length ? (
            <ul className="af-msg__list">
              {missing.map((key) => (
                <li key={key}>
                  <a className="af-link" href={`#f-${key}`} onClick={(event) => { event.preventDefault(); const el = document.getElementById(`f-${key}`); el?.focus(); el?.scrollIntoView({ block: "center" }); }}>
                    {t(`checkout.${key}`)}
                  </a>
                  {": "}
                  {t(`errors.${errors[key] ?? "invalid"}`)}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <Honeypot />
      {/* Bestellsumme vor der langen Adresseingabe (die Übersicht folgt erst unter dem Formular) */}
      <p className="af-checkout__brief">
        <span>{t("checkoutx.brief")}</span>
        <b>{formatPrice(total, locale)}</b>
      </p>
      <div className="af-checkout__grid">
        <div className="af-form">
          <fieldset className="af-fieldset">
            <legend className="af-h3">{t("checkoutx.contactTitle")}</legend>
            <div className="af-form__two">
              <Field error={err("name")} label={t("checkout.name")} name="name" required requiredLabel={t("common.required")}>
                {(p) => <input {...p} className="af-ui-field" autoComplete="name" maxLength={120} onChange={set("name")} value={values.name} />}
              </Field>
              <Field error={err("email")} hint={t("checkout.emailHint")} label={t("checkout.email")} name="email" required requiredLabel={t("common.required")}>
                {(p) => <input {...p} className="af-ui-field" autoComplete="email" inputMode="email" maxLength={160} onChange={set("email")} type="email" value={values.email} />}
              </Field>
            </div>
            <Field error={err("phone")} label={t("checkout.phone")} name="phone" optionalLabel={t("common.optional")}>
              {(p) => <input {...p} className="af-ui-field" autoComplete="tel" inputMode="tel" maxLength={40} onChange={set("phone")} type="tel" value={values.phone} />}
            </Field>
          </fieldset>
          <fieldset className="af-fieldset">
            <legend className="af-h3">{t("checkoutx.addressTitle")}</legend>
            <Field error={err("street")} label={t("checkout.street")} name="street" required requiredLabel={t("common.required")}>
              {(p) => <input {...p} className="af-ui-field" autoComplete="street-address" maxLength={160} onChange={set("street")} value={values.street} />}
            </Field>
            <div className="af-form__two">
              <Field error={err("postalCode")} label={t("checkout.postalCode")} name="postalCode" required requiredLabel={t("common.required")}>
                {(p) => <input {...p} className="af-ui-field" autoComplete="postal-code" inputMode={values.country === "DE" ? "numeric" : "text"} maxLength={12} onChange={set("postalCode")} value={values.postalCode} />}
              </Field>
              <Field error={err("city")} label={t("checkout.city")} name="city" required requiredLabel={t("common.required")}>
                {(p) => <input {...p} className="af-ui-field" autoComplete="address-level2" maxLength={120} onChange={set("city")} value={values.city} />}
              </Field>
            </div>
            <Field
              error={err("country")}
              hint={t.rich("checkout.countryHint", { ...deliveryParams(), link: (chunks) => <Link className="af-link" href={{ pathname: "/anfrage", query: { thema: "bestellung" } }}>{chunks}</Link> })}
              label={t("checkout.country")}
              name="country"
              required
              requiredLabel={t("common.required")}
            >
              {(p) => (
                <select {...p} className="af-ui-field af-ui-select" autoComplete="country" onChange={set("country")} value={values.country}>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field error={err("note")} hint={t("checkout.noteHint")} label={t("checkout.note")} name="note" optionalLabel={t("common.optional")}>
              {(p) => <textarea {...p} className="af-ui-field" maxLength={760} onChange={set("note")} value={values.note} />}
            </Field>
            <div className="af-check">
              <input checked={video} className="af-ui-check" id="packvideo" onChange={(event) => setVideo(event.target.checked)} type="checkbox" />
              <label htmlFor="packvideo">
                {t("shop.videoOption")}
                <small className="af-note" style={{ display: "block" }}>
                  {t("shop.videoHint")}
                </small>
              </label>
            </div>
          </fieldset>
        </div>

        {/* AGB-, Widerrufs- und Datenschutzhinweis, Pflichthinweise und EU-Gewährleistung stehen vor der Übersicht: im
            Lesefluss vor dem Knopf. Zwischen Gesamtsumme und Bestellknopf steht nichts (§ 312j Abs. 2 BGB, Entscheidung
            der Inhaberin). Am Desktop links unter dem Formular, die Übersicht läuft daneben mit. */}
        <div className="af-checkout__notes">
          {legal.notes.length ? (
            <section aria-label={legal.notesTitle}>
              <h2 className="af-mono">{legal.notesTitle}</h2>
              {legal.notesPreface ? <p className="af-note">{legal.notesPreface}</p> : null}
              <ul className="af-note" lang={legal.notesLang} style={{ margin: 0, paddingLeft: 20 }}>
                {legal.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {legal.warrantyImage ? (
            // eslint-disable-next-line @next/next/no-img-element -- amtliche Grafik unverändert ausliefern
            <img alt={legal.warranty} className="af-warranty" height={legal.warrantyImage.height} src={legal.warrantyImage.src} width={legal.warrantyImage.width} />
          ) : legal.warranty ? (
            <p className="af-msg" data-kind="info" lang={legal.notesLang}>
              {legal.warranty}
            </p>
          ) : null}
          <fieldset className="af-fieldset af-checkout__consents">
            <legend className="af-sr">{t("checkout.consentsLegend")}</legend>
            <p className="af-note">{linked(t.raw("checkout.agbNotice") as string, legal.links)}</p>
            <p className="af-note">{linked(legal.withdrawalNote, legal.links)}</p>
            <p className="af-note">{linked(legal.privacyNote, legal.links)}</p>
          </fieldset>
        </div>

        <div className="af-sum af-checkout__summary" ref={pinSummary}>
          <h2 className="af-h3">{t("checkoutx.summaryTitle")}</h2>
          <ul className="af-lines af-ksum__lines" aria-label={t("checkout.items")}>
            {cart.items.map(({ product, quantity }) => (
              <li className="af-ksum__line" key={product.slug}>
                <Image alt="" className="af-ksum__img" height={72} sizes="56px" src={product.image} width={56} />
                <span className="af-ksum__name">
                  {quantity > 1 ? `${quantity} × ` : ""}
                  {tieUnits(product.name)}
                  <small className="af-note">{tieUnits(product.subtitle)}</small>
                  {product.unit ? <small className="af-note">{unitText(t, product.unit, locale)}</small> : null}
                </span>
                <span className="af-ksum__price">{formatPrice(product.priceCents * quantity, locale)}</span>
              </li>
            ))}
          </ul>
          <dl className="af-review__dl">
            <dt>{t("checkout.deliveryTime")}</dt>
            <dd>
              {zone === "de" ? t("checkout.deliveryTimeDe", { ...delivery, carrier }) : t("checkout.deliveryTimeEu", { ...delivery, carrier })}{" "}
              {cart.items.some((i) => i.product.category === "maenner" && !i.product.unique) ? t("checkout.deliveryCustom", delivery) : null}
            </dd>
            <dt>{t("checkout.payment")}</dt>
            <dd>{t("checkout.paymentText")}</dd>
          </dl>
          <div className="af-sum__row">
            <span>{t("cart.shipping")}</span>
            <span>{shipping === 0 ? t("checkout.shippingFree") : formatPrice(shipping, locale)}</span>
          </div>
          <div className="af-sum__row af-sum__total">
            <span>{t("checkout.total")}</span>
            <span>{formatPrice(total, locale)}</span>
          </div>
          <button aria-busy={pending} className="af-cta-band af-glass af-glass--gold" disabled={pending || !meta} type="submit">
            {pending ? <span aria-hidden="true" className="af-ui-loading" /> : null}
            {pending ? t("common.sending") : legal.buyButton}
          </button>
        </div>

        <div className="af-checkout__undecided">
          <aside aria-labelledby="undecided-title" className="af-review">
            <h2 className="af-h3" id="undecided-title">
              {t("checkoutx.undecidedTitle")}
            </h2>
            <p className="af-note">{t("checkoutx.undecided")}</p>
            <div className="af-hero-actions" style={{ marginTop: 0 }}>
              <Link className="af-cta-line" href={{ pathname: "/anfrage", query: { thema: "bestellung" } }}>
                {t("checkoutx.undecidedCta")}
              </Link>
              {whatsapp ? (
                <a className="af-chip" href={whatsapp} rel="noopener noreferrer" target="_blank">
                  {t("product.askWhatsappShort")}
                  <span className="af-sr"> {t("common.newTab")}</span>
                </a>
              ) : null}
            </div>
          </aside>
        </div>
      </div>
    </form>
  );
}

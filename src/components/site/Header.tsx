"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { Arrow } from "@/components/Arrow";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { useCart } from "@/components/cart/CartProvider";
import { useLocalList, WISHLIST_KEY } from "@/components/cart/useLocalList";
import { MethodDiagram } from "@/components/extensions/MethodDiagram";
import { Logo } from "@/components/Logo";
import { Link, usePathname } from "@/i18n/navigation";
import type { MethodId } from "@/lib/collection";

import "../shop.css";

import { CheckoutBar } from "./CheckoutBar";
import { LocaleLinks, PrefsMenu, UnitSegment } from "./MenuPrefs";

export type NavMethod = { id: MethodId; image: string | null; onRequest: boolean };

/** Kapitelziffern im Handy-Menü (römisch, wie in den Kapiteln der Seiten) */
const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

const WhatsAppGlyph = () => (
  <svg aria-hidden="true" fill="currentColor" height="18" viewBox="0 0 24 24" width="18">
    <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.9L3.6 20.5l4.2-1.1A8.5 8.5 0 1 0 12 3.5Zm0 1.6a6.9 6.9 0 1 1-3.6 12.8l-.3-.2-2.4.6.6-2.3-.2-.3A6.9 6.9 0 0 1 12 5.1Zm-3 3.2c-.2 0-.5 0-.7.3-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.8 2.2.9 2.6.7 3.1.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3-1.8-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.6.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.3 0-.4.1-.6l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5Z" />
  </svg>
);

const Chevron = ({ dir = "down" }: { dir?: "down" | "right" | "left" }) => (
  <svg aria-hidden="true" className="af-chev" data-dir={dir} fill="none" height="12" viewBox="0 0 12 12" width="12">
    <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.3" />
  </svg>
);

/**
 * Kopfzeile und Menü im Stil eines Ateliers.
 * Desktop: vier Einträge in gesperrten Versalien, Extensions mit Panel (sieben Techniken als Medaillons),
 * rechts Beratung, Sprache/Maße, Merkliste, Warenkorb.
 * Handy: Vollbild-Menü mit großen Serifen-Einträgen und Beschreibung; Extensions öffnet eine Unterseite
 * (Baymard: Kategorien zuoberst, Unterebenen mit „Alle ansehen“), darunter Beratung, Sprache und Maße.
 */
export function Header({ methods = [], whatsapp = null }: { methods?: NavMethod[]; whatsapp?: string | null }) {
  const t = useTranslations();
  const cart = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<"main" | "ext">("main");
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const megaTimer = useRef<number | undefined>(undefined);
  const menuButton = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const count = cart.ready ? cart.count : 0;
  const wishlist = useLocalList(WISHLIST_KEY);

  // Menü schließen, sobald sich die Seite ändert (Zustand beim Rendern anpassen)
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
    setLevel("main");
    setMega(false);
  }

  // Haarlinie unter der Kopfzeile erst, wenn die Seite darunter läuft
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Extensions-Panel: Escape schließt
  useEffect(() => {
    if (!mega) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMega(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mega]);
  // Wie das Panel offen ist: per Zeigen (hover) oder per Klick angeheftet (click). Ein Klick auf den Pfeil, nachdem das
  // Zeigen es geöffnet hat, heftet es an, statt es wieder zu schließen; angeheftet schließt es nicht beim Wegzeigen.
  const megaVia = useRef<"hover" | "click" | null>(null);
  useEffect(() => {
    if (!mega) megaVia.current = null;
  }, [mega]);
  const megaOpen = () => {
    window.clearTimeout(megaTimer.current);
    if (megaVia.current === "click") return;
    megaTimer.current = window.setTimeout(() => {
      megaVia.current = "hover";
      setMega(true);
    }, 90);
  };
  const megaClose = () => {
    window.clearTimeout(megaTimer.current);
    if (megaVia.current === "click") return;
    megaTimer.current = window.setTimeout(() => setMega(false), 200);
  };

  // Handy-Menü: Escape schließt, Seite darunter scrollt nicht mit, Fokus auf den ersten Eintrag der Ebene
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setLevel("main");
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = before;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  // Wächst das Fenster auf Desktop-Breite, schließt das Handy-Menü (sonst bliebe die Seite gesperrt)
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 961px)");
    const onChange = () => {
      if (wide.matches) {
        setOpen(false);
        setLevel("main");
      }
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => sheet.current?.querySelector<HTMLElement>(`[data-pane="${level}"] [data-autofocus]`)?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [open, level]);

  const current = (href: string) => (pathname === href ? "page" : undefined);
  const primary = [
    { desc: t("nav.desc.topper"), href: { pathname: "/kollektion", query: { kategorie: "topper" } } as const, key: "topper", label: t("nav.topper") },
    { desc: t("nav.desc.peruecken"), href: { pathname: "/kollektion", query: { kategorie: "peruecken" } } as const, key: "peruecken", label: t("nav.peruecken") },
    { desc: t("nav.desc.custom"), href: "/massanfertigung" as const, key: "custom", label: t("nav.custom") },
    { desc: t("nav.desc.about"), href: "/ueber-andrea" as const, key: "about", label: t("nav.about") },
  ];
  const name = (id: MethodId) => t(`ext.methods.${id}.name`);
  const headline = t("ext.mega.headline");
  const [hMain, hEm] = headline.split("*").filter(Boolean);

  // Kasse: abgeschlossener Bereich ohne Navigation (Hooks oben laufen unverändert weiter)
  if (pathname === "/kasse") return <CheckoutBar whatsapp={whatsapp} />;

  return (
    <>
      <header className="af-nav" data-scrolled={scrolled || undefined} data-sheet={open || undefined}>
        <div className="af-wrap af-nav__in">
          <Link className="af-homelink" href="/">
            <Logo claim priority size={40} />
            <span className="af-sr"> – {t("common.home")}</span>
          </Link>
          <nav aria-label={t("nav.main")} className="af-nav__links">
            <div
              className="af-mega"
              data-open={mega || undefined}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMega(false);
              }}
              onMouseEnter={megaOpen}
              onMouseLeave={megaClose}
            >
              <Link aria-current={current("/extensions")} href="/extensions">
                {t("nav.extensions")}
              </Link>
              {methods.length ? (
                <button aria-controls="af-mega-panel" aria-expanded={mega} aria-label={t("ext.mega.toggle")} className="af-mega__btn" onClick={() => {
                    window.clearTimeout(megaTimer.current);
                    if (mega && megaVia.current === "hover") {
                      megaVia.current = "click";
                      return;
                    }
                    megaVia.current = mega ? null : "click";
                    setMega(!mega);
                  }} type="button">
                  <Chevron />
                </button>
              ) : null}
              {methods.length ? (
                <div className="af-mega__panel" hidden={!mega} id="af-mega-panel">
                  <div className="af-wrap af-mega__in">
                    <div className="af-mega__intro">
                      <p className="af-mega__kicker">{t("nav.extensions")}</p>
                      <p className="af-mega__title">
                        {hMain}
                        {hEm ? <em>{hEm}</em> : null}
                      </p>
                      <p className="af-mega__text">{t("ext.mega.text")}</p>
                      <Link className="af-mega__cta" href={{ hash: "finder", pathname: "/extensions" }}>
                        {t("ext.mega.finder")} <Arrow />
                      </Link>
                      <Link className="af-mega__all" href={{ hash: "packungen", pathname: "/extensions" }}>
                        {t("ext.mega.all")}
                      </Link>
                    </div>
                    <ul className="af-mega__grid">
                      {methods.map((m, i) => (
                        <li key={m.id} style={{ "--i": i } as React.CSSProperties}>
                          <Link className="af-mega__tile" href={{ hash: `technik-${m.id}`, pathname: "/extensions" }}>
                            <span className="af-mega__medal">
                              <MethodDiagram id={m.id} title="" variant="detail" />
                            </span>
                            <b>{name(m.id)}</b>
                            <span className="af-mega__tag">{t(`ext.methods.${m.id}.tagline`)}</span>
                            {m.onRequest ? <i className="af-mega__badge">{t("ext.labels.onRequestBadge")}</i> : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </div>
            {primary.map((item) => (
              <Link aria-current={typeof item.href === "string" ? current(item.href) : undefined} href={item.href} key={item.key}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="af-nav__right">
            <Link aria-current={current("/anfrage")} className="af-nav__consult" href="/anfrage">
              {t("nav.consultation")}
            </Link>
            <PrefsMenu />
            <Link aria-label={t("wishlist.nav", { count: wishlist.items.length })} className="af-iconbtn af-glass" href="/merkliste">
              <svg aria-hidden="true" fill={wishlist.items.length ? "currentColor" : "none"} height="18" viewBox="0 0 24 24" width="18">
                <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 7.9 3.8 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.9 1.4-1.8 2.8-2.9 4.8-2.9 3.4 0 5.5 3.4 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4Z" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </Link>
            <Link aria-label={t("common.cartWithCount", { count })} className="af-bag af-glass" data-count={count} href="/warenkorb">
              <svg aria-hidden="true" className="af-bag__icon" fill="none" height="19" viewBox="0 0 24 24" width="19">
                <path d="M5.4 8.6h13.2l-1 11a1.7 1.7 0 0 1-1.7 1.5H8.1a1.7 1.7 0 0 1-1.7-1.5l-1-11Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" />
                <path d="M9 8.6V7.2a3 3 0 0 1 6 0v1.4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
              </svg>
              <span aria-hidden="true" className="af-bag__text">
                {t("common.cart")}
              </span>{" "}
              <b aria-hidden="true">{count}</b>
            </Link>
            <button
              aria-controls="af-sheet"
              aria-expanded={open}
              aria-label={open ? t("common.close") : t("common.menu")}
              className="af-menu"
              onClick={() => {
                setOpen((value) => !value);
                setLevel("main");
              }}
              ref={menuButton}
              type="button"
            >
              <span aria-hidden="true" className="af-menu__icon">
                <i />
                <i />
              </span>
              {/* „Menü“ rollt beim Öffnen weg, das Kreuz bleibt; die Breite bleibt gleich, der Vorlesename wechselt */}
              <span aria-hidden="true" className="af-menu__label" data-open={open || undefined}>
                {t("common.menu")}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="af-sheet" data-level={level} hidden={!open} id="af-sheet" ref={sheet}>
        <nav aria-label={t("nav.mobile")} className="af-sheet__panes">
          <div className="af-sheet__pane" data-pane="main" inert={level !== "main"}>
            <ol className="af-sheet__list">
              <li style={{ "--i": 0 } as React.CSSProperties}>
                <button aria-expanded={level === "ext"} className="af-sheet__item" data-autofocus="" onClick={() => setLevel("ext")} type="button">
                  <i aria-hidden="true">{ROMAN[0]}</i>
                  <span>
                    <b>{t("nav.extensions")}</b>
                    <small>{t("nav.desc.extensions")}</small>
                  </span>
                  <Chevron dir="right" />
                </button>
              </li>
              {primary.map((item, i) => (
                <li key={item.key} style={{ "--i": i + 1 } as React.CSSProperties}>
                  <Link aria-current={typeof item.href === "string" ? current(item.href) : undefined} className="af-sheet__item" href={item.href}>
                    <i aria-hidden="true">{ROMAN[i + 1]}</i>
                    <span>
                      <b>{item.label}</b>
                      <small>{item.desc}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>

            <aside className="af-sheet__consult" style={{ "--i": 5 } as React.CSSProperties}>
              <p className="af-sheet__consulttitle">{t("nav.consultTitle")}</p>
              <p className="af-sheet__consulttext">{t("nav.consultText")}</p>
              <div className="af-sheet__consultcta">
                <Link className="af-sheet__btn af-sheet__btn--gold" href="/anfrage">
                  {t("nav.consultRequest")}
                </Link>
                {whatsapp ? (
                  <a className="af-sheet__btn" href={whatsapp} rel="noopener noreferrer" target="_blank">
                    <WhatsAppGlyph />
                    {t("nav.consultWhatsapp")}
                    <span className="af-sr"> {t("common.newTab")}</span>
                  </a>
                ) : null}
              </div>
            </aside>

            <ul className="af-sheet__minor" style={{ "--i": 6 } as React.CSSProperties}>
              <li>
                <Link href="/kontakt">{t("nav.contact")}</Link>
              </li>
              <li>
                <Link href="/merkliste">{t("wishlist.title")}</Link>
              </li>
            </ul>

            <div className="af-sheet__prefs" style={{ "--i": 7 } as React.CSSProperties}>
              <div>
                <p className="af-sheet__label">{t("nav.language")}</p>
                <LocaleLinks />
              </div>
              <div>
                <p className="af-sheet__label">{t("nav.units")}</p>
                <UnitSegment />
              </div>
            </div>
          </div>

          <div className="af-sheet__pane" data-pane="ext" inert={level !== "ext"}>
            <button className="af-sheet__back" data-autofocus="" onClick={() => setLevel("main")} type="button">
              <Chevron dir="left" /> {t("nav.back")}
            </button>
            <p className="af-sheet__kicker">{t("nav.extensions")}</p>
            <p className="af-sheet__title">
              {hMain}
              {hEm ? <em>{hEm}</em> : null}
            </p>
            <ul className="af-sheet__methods">
              {methods.map((m, i) => (
                <li key={m.id} style={{ "--i": i } as React.CSSProperties}>
                  <Link className="af-sheet__method" href={{ hash: `technik-${m.id}`, pathname: "/extensions" }}>
                    <span className="af-sheet__medal">
                      <MethodDiagram id={m.id} title="" variant="detail" />
                    </span>
                    <span>
                      <b>{name(m.id)}</b>
                      <small>{t(`ext.methods.${m.id}.tagline`)}</small>
                    </span>
                    {m.onRequest ? <i className="af-sheet__badge">{t("ext.labels.onRequestBadge")}</i> : null}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="af-sheet__extcta">
              <Link className="af-sheet__btn af-sheet__btn--gold" href={{ hash: "finder", pathname: "/extensions" }}>
                {t("ext.mega.finder")}
              </Link>
              <Link className="af-sheet__all" href={{ hash: "packungen", pathname: "/extensions" }}>
                {t("ext.mega.all")} <Chevron dir="right" />
              </Link>
            </div>
          </div>
        </nav>
      </div>
      <CartDrawer checkoutOpen={cart.checkoutOpen} />
    </>
  );
}

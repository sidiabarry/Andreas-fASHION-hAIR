"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { ReactNode } from "react";

import type { ProductLite } from "@/data/catalog";
import { CART_STORAGE_KEY, cartCount, cartReducer } from "@/lib/cart";
import type { CartLine } from "@/lib/cart";

import { RECENT_KEY, useLocalList, WISHLIST_KEY } from "./useLocalList";

export type CartItem = { product: ProductLite; quantity: number };

type CartValue = {
  ready: boolean;
  /** Kurzfassung des Katalogs ist geladen (lookup liefert Daten); vorher z. B. Merkliste als „lädt“ zeigen. */
  catalogReady: boolean;
  lines: CartLine[];
  items: CartItem[];
  count: number;
  subtotalCents: number;
  justAdded: string | null;
  has: (slug: string) => boolean;
  add: (slug: string) => void;
  remove: (slug: string) => void;
  setQuantity: (slug: string, quantity: number) => void;
  clear: () => void;
  dismiss: () => void;
  lookup: (slug: string) => ProductLite | undefined;
  /** Pflege-/Befestigungsprodukte als „Passt dazu“ */
  suggestions: ProductLite[];
  checkoutOpen: boolean;
};

const CartContext = createContext<CartValue | null>(null);

function readStoredCart(): unknown {
  try {
    return JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

/**
 * Warenkorb im localStorage des Geräts (technisch notwendig nach § 25 Abs. 2 Nr. 2 TDDDG,
 * keine Einwilligung nötig). Enthält nur Produktkennungen und Mengen, keine Preise.
 *
 * Die Kurzfassung des Katalogs (Name, Bild, Preis je Stück) steht nicht mehr in jeder Seite, sondern wird erst geladen,
 * wenn sie gebraucht wird: Warenkorb, Merkliste oder „Zuletzt angesehen“ sind nicht leer, oder jemand legt etwas hinein.
 * Ein leerer Warenkorb ist sofort bereit; ein gefüllter erst, wenn die Liste da ist (sonst würde er beim Abgleich geleert).
 */
export function CartProvider({ children, catalogUrl, checkoutOpen }: { children: ReactNode; catalogUrl: string; checkoutOpen: boolean }) {
  const [products, setProducts] = useState<ProductLite[] | null>(null);
  const [state, dispatch] = useReducer(cartReducer, { lines: [] });
  const [ready, setReady] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [stored, setStored] = useState<unknown[] | null>(null);
  const [pending, setPending] = useState<string[]>([]);
  const loading = useRef(false);
  const wishlist = useLocalList(WISHLIST_KEY);
  const recent = useLocalList(RECENT_KEY, 12);
  const bySlug = useMemo(() => new Map((products ?? []).map((p) => [p.slug, p])), [products]);

  // 1. Gespeicherten Warenkorb lesen; leer = sofort bereit, ohne Katalog
  useEffect(() => {
    const raw = readStoredCart();
    const lines = Array.isArray(raw) ? raw : [];
    if (lines.length) {
      // Abgleich mit externem Speicher (localStorage) nach dem Hydrieren: gewollt im Effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStored(lines);
      return;
    }
    dispatch({ isKnown: () => false, isUnique: () => true, lines: [], type: "hydrate" });
    setReady(true);
  }, []);

  // 2. Katalog laden, sobald er gebraucht wird (einmal je Seite, danach aus dem Browser-Speicher)
  const needed = Boolean(stored?.length) || pending.length > 0 || wishlist.items.length > 0 || recent.items.length > 0;
  useEffect(() => {
    if (!needed || products || loading.current) return;
    loading.current = true;
    let cancelled = false;
    const load = (attempt: number) => {
      fetch(catalogUrl)
        .then((response) => (response.ok ? (response.json() as Promise<ProductLite[]>) : Promise.reject(new Error(String(response.status)))))
        .then((list) => {
          if (!cancelled) setProducts(list);
        })
        .catch(() => {
          // Netz weg: später noch einmal. Der gespeicherte Warenkorb bleibt unangetastet (ready bleibt false).
          if (!cancelled && attempt < 3) window.setTimeout(() => load(attempt + 1), 1500 * attempt);
          else loading.current = false;
        });
    };
    load(1);
    return () => {
      cancelled = true;
      loading.current = false;
    };
  }, [catalogUrl, needed, products]);

  // 3. Mit Katalog: gespeicherten Warenkorb abgleichen, dann wartende „In den Warenkorb“-Klicks ausführen
  useEffect(() => {
    if (!products) return;
    if (stored) {
      dispatch({ isKnown: (slug) => bySlug.has(slug), isUnique: (slug) => bySlug.get(slug)?.unique ?? true, lines: stored, type: "hydrate" });
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStored(null);
      setReady(true);
    }
    if (pending.length) {
      for (const slug of pending) {
        const product = bySlug.get(slug);
        if (product) dispatch({ slug, type: "add", unique: product.unique });
      }
      setJustAdded([...pending].reverse().find((slug) => bySlug.has(slug)) ?? null);
      setPending([]);
    }
  }, [bySlug, pending, products, stored]);

  // Andere Tabs: Änderungen übernehmen (nur mit Katalog, sonst beim nächsten Laden)
  useEffect(() => {
    if (!ready) return;
    const onStorage = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) return;
      let next: unknown = [];
      try {
        next = JSON.parse(event.newValue ?? "[]");
      } catch {
        next = [];
      }
      if (!products) {
        if (Array.isArray(next) && next.length) setStored(next);
        return;
      }
      dispatch({ isKnown: (s) => bySlug.has(s), isUnique: (s) => bySlug.get(s)?.unique ?? true, lines: next, type: "hydrate" });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [bySlug, products, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.lines));
    } catch {
      // Privater Modus: Warenkorb lebt dann nur im Speicher.
    }
  }, [state.lines, ready]);

  const add = useCallback(
    (slug: string) => {
      const product = bySlug.get(slug);
      if (!product) {
        // Katalog noch nicht da: Klick merken, nach dem Laden ausführen
        if (!products) setPending((list) => (list.includes(slug) ? list : [...list, slug]));
        return;
      }
      dispatch({ slug, type: "add", unique: product.unique });
      setJustAdded(slug);
    },
    [bySlug, products],
  );
  const remove = useCallback((slug: string) => dispatch({ slug, type: "remove" }), []);
  const setQuantity = useCallback(
    (slug: string, quantity: number) => dispatch({ quantity, slug, type: "setQuantity", unique: bySlug.get(slug)?.unique ?? true }),
    [bySlug],
  );
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const dismiss = useCallback(() => setJustAdded(null), []);

  const value = useMemo<CartValue>(() => {
    const items = state.lines
      .map((line) => ({ product: bySlug.get(line.slug), quantity: line.quantity }))
      .filter((item): item is CartItem => Boolean(item.product));
    return {
      add,
      catalogReady: products !== null,
      checkoutOpen,
      clear,
      count: cartCount(state),
      dismiss,
      has: (slug) => state.lines.some((line) => line.slug === slug) || pending.includes(slug),
      items,
      justAdded,
      lines: state.lines,
      lookup: (slug) => bySlug.get(slug),
      ready,
      remove,
      setQuantity,
      subtotalCents: items.reduce((sum, item) => sum + item.product.priceCents * item.quantity, 0),
      suggestions: (products ?? []).filter((p) => p.category === "pflege"),
    };
  }, [add, bySlug, checkoutOpen, clear, dismiss, justAdded, pending, products, ready, remove, setQuantity, state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}

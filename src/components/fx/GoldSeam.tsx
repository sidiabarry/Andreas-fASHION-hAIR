"use client";

import { useEffect } from "react";

import { isPaused, onMotionChange, prefersReducedMotion, restoreMotionChoice } from "./motion";
import { SeamEngine } from "./seamEngine";
import { buildFigure, isFigure, type Figure } from "./seamShapes";
import { samplePhoenix } from "./shapes";

/**
 * Goldnaht der Extensions-Seite: liest die Szenen aus `data-gf…`, wählt die Figur, die gerade gilt, und führt das
 * Punktfeld (seamEngine) durch die Seite. Die Figuren sitzen in der Seite (an der Oberkante ihres Abschnitts) und
 * scrollen mit; die Punkte folgen federnd. Leinwand hinter dem Inhalt, ohne Zeigerereignisse, `aria-hidden`.
 *
 *   data-gf="strands|thread|phoenix|kante-<technik>|none"   Figur des Abschnitts (none = Feld schweigt)
 *   data-gf-at="<selektor>"   Anker im Abschnitt statt seiner Oberkante (Kopf: Film-Bogen)
 *   data-gf-a / data-gf-ma    Deckkraft Desktop / Handy
 *   data-gf-heat              Anteil Kupfer (Verlauf Tiefgold → Kupfer → Champagner)
 *   data-gf-hush="<selektor>" Feld schweigt, sobald dieses Element die Bildschirmmitte erreicht
 *   data-gf-quiet             Ruhezone (Text, Links): Punkte werden weggedrückt und sind dort unsichtbar
 *
 * Messwerte für Prüfungen: window.__afhSeam (frames, count, tier, frameMs, state).
 */
const PHOENIX_SRC = "/assets/brand/phoenix.svg";
/** Leinwand beginnt unter der Kopfzeile (deren Weichzeichner muss so nicht je Bild neu rechnen) */
const TOP = 88;
const MIN_COUNT = 1500;

type Box = [number, number, number, number];
type Place = [number, number, number, number];

type Scene = {
  el: HTMLElement;
  fig: Figure | null;
  at: string | null;
  hushSel: string | null;
  a: number;
  ma: number;
  heat: number;
  /** Seitenkoordinaten (gemessen) */
  y: number;
  cx: number;
  w: number;
  box: Box | null;
  hushY: number;
};

type Tier = { shadow: boolean; dpr: number; count: number };

export type SeamInfo = { frames: number; count: number; tier: number; frameMs: number; state: string };

function attrNum(el: HTMLElement, name: string, fallback: number) {
  const n = Number(el.getAttribute(name));
  return el.hasAttribute(name) && Number.isFinite(n) ? n : fallback;
}

function readScenes(): Scene[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-gf]")).map((el) => {
    const raw = el.getAttribute("data-gf");
    const a = attrNum(el, "data-gf-a", 0.7);
    return {
      a,
      at: el.getAttribute("data-gf-at"),
      box: null,
      cx: 0,
      el,
      fig: isFigure(raw) ? raw : null,
      heat: attrNum(el, "data-gf-heat", 0),
      hushSel: el.getAttribute("data-gf-hush"),
      hushY: Infinity,
      ma: attrNum(el, "data-gf-ma", a),
      w: 0,
      y: 0,
    };
  });
}

function startSeam(host: HTMLElement) {
  restoreMotionChoice();
  const root = document.documentElement;
  const info: SeamInfo = { count: 0, frameMs: 0, frames: 0, state: "aus", tier: 0 };
  (window as unknown as { __afhSeam?: SeamInfo }).__afhSeam = info;

  // ---------- Budget und Stufen der Selbstregelung ----------
  const vw = window.innerWidth;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  let base = vw >= 1100 ? 9000 : vw >= 760 ? 6000 : 3200;
  if ((navigator.hardwareConcurrency || 4) <= 4) base = Math.round(base * 0.7);
  const tiers: Tier[] = [];
  let tierCfg: Tier = { count: base, dpr: Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75), shadow: true };
  tiers.push(tierCfg);
  const step = (c: Partial<Tier>) => {
    tierCfg = { ...tierCfg, ...c };
    tiers.push(tierCfg);
  };
  step({ shadow: false });
  if (tierCfg.dpr > 1.25) step({ dpr: 1.25 });
  while (tierCfg.count > MIN_COUNT) step({ count: Math.max(MIN_COUNT, Math.round(tierCfg.count * 0.75)) });
  if (tierCfg.dpr > 1) step({ dpr: 1 });
  let tier = 0;
  let upSteps = 0;

  // ---------- Szenen, Ruhezonen, Messung ----------
  const scenes = readScenes();
  const quietEls = Array.from(document.querySelectorAll<HTMLElement>("[data-gf-quiet]"));
  const quietPage = new Float32Array(quietEls.length * 4);
  const quietBuf = new Float32Array(24);
  const quietPick: { i: number; d: number }[] = [];
  let footY = Infinity;
  let narrow = window.innerWidth < 760;
  /** Fensterhöhe und Leinwandmaß zwischengespeichert: im Bildtakt kein Lesen, das Layout erzwingt */
  let viewH = window.innerHeight;
  let cssW = 0;
  let cssH = 0;

  const measure = () => {
    const sy = window.scrollY;
    narrow = window.innerWidth < 760;
    viewH = window.innerHeight;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      const wrap = s.el.querySelector<HTMLElement>(".af-wrap") ?? s.el.closest<HTMLElement>(".af-wrap") ?? s.el;
      const wr = wrap.getBoundingClientRect();
      const ws = getComputedStyle(wrap);
      const pl = parseFloat(ws.paddingLeft) || 0;
      const pr = parseFloat(ws.paddingRight) || 0;
      s.w = wr.width - pl - pr;
      s.cx = wr.left + pl + s.w / 2;
      const at = s.at ? s.el.querySelector<HTMLElement>(s.at) : null;
      if (at) {
        const a = at.getBoundingClientRect();
        s.box = [a.left, a.top + sy, a.width, a.height];
        s.y = a.top + sy;
      } else {
        s.box = null;
        s.y = r.top + sy - (parseFloat(getComputedStyle(s.el).marginTop) || 0);
      }
      const hush = s.hushSel ? s.el.querySelector<HTMLElement>(s.hushSel) : null;
      s.hushY = hush ? hush.getBoundingClientRect().top + sy : Infinity;
    }
    quietEls.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      quietPage.set([r.left, r.top + sy, r.right, r.bottom + sy], i * 4);
    });
    const foot = document.querySelector<HTMLElement>(".af-foot");
    footY = foot ? foot.getBoundingClientRect().top + sy : Infinity;
  };

  const pick = (sy: number, vh: number, current: Scene | null) => {
    let best: Scene | null = null;
    let bd = Infinity;
    for (const s of scenes) {
      const y = s.y - sy;
      if (y < -0.2 * vh || y > 0.85 * vh) continue;
      const d = Math.abs(y - 0.3 * vh) - (s === current ? 24 : 0);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return best;
  };
  const hushed = (s: Scene, sy: number, vh: number) => s.hushY - sy <= 0.5 * vh;

  /** Platzierung der Figur auf dem Bildschirm: Mitte x, y und Maß je Formeinheit (x, y). */
  const place = (s: Scene, sy: number): Place => {
    if (s.fig === "strands" && s.box) {
      const [bx, by, bw, bh] = s.box;
      const top = by - 0.08 * bh;
      const bottom = by + 1.2 * bh;
      return [bx + bw / 2, (top + bottom) / 2 - sy, 0.75 * bw, (bottom - top) / 2];
    }
    if (s.fig === "phoenix") {
      const r = narrow ? 36 : 48;
      return [s.cx, s.y - sy, r, r];
    }
    return [s.cx, s.y - sy, s.w / 2, s.w / 2];
  };
  /** Ausschlag des wiegenden Haars: höchstens 0,6 % der Länge */
  const swayOf = (s: Scene | null) => {
    if (!s || !s.fig) return 0;
    if (s.fig === "strands") return s.box ? 0.006 * 1.28 * s.box[3] : 0;
    if (s.fig.startsWith("kante-")) return 0.006 * (narrow ? 0.16 : 0.36) * (s.w / 2);
    return 0;
  };

  // ---------- Figuren (zwischengespeichert) ----------
  let phoenix: Float32Array | null = null;
  const cache = new Map<string, Float32Array>();
  const figureData = (s: Scene) => {
    const fig = s.fig as Figure;
    const unit = Math.max(120, Math.round(s.w / 2 / 8) * 8);
    const key = `${fig}|${narrow}|${unit}|${fig === "phoenix" && phoenix ? 1 : 0}`;
    let data = cache.get(key);
    if (!data) {
      data = buildFigure(fig, base, { narrow, phoenix, unitPx: unit });
      cache.set(key, data);
    }
    return data;
  };

  // ---------- Zustand ----------
  let canvas: HTMLCanvasElement | null = null;
  let engine: SeamEngine | null = null;
  let building = false;
  let gaveUp = false;
  let restoredOnce = false;
  let running = false;
  let raf = 0;
  let mode: "aus" | "läuft" | "still" | "pause" = "aus";
  let cur: Scene | null = null;
  let prev: Scene | null = null;
  let here: Scene | null = null;
  let slotB = 0;
  let sw = 1e3;
  let dir = 1;
  let time = 0;
  let last = 0;
  let lastSy = window.scrollY;
  let alpha = 0;
  let heat = 0;
  let loose = 0;
  let gather = 1;
  let lastInput = performance.now();
  let lastMeasure = 0;
  let skip = false;
  const ptr = { r: 110, t: 0, vx: 0, vy: 0, x: -9999, y: -9999 };
  const wave: [number, number, number, number] = [0, 0, 0, 0];
  // Bildzeiten (gleitender Mittelwert über 60 Bilder)
  const times = new Float32Array(60);
  let tIdx = 0;
  let tFill = 0;
  let tSum = 0;
  let prevDraw = 0;
  /** Bildschirm mit mehr als 60 Hz erkannt (Mittel je unter 11 ms gesehen) */
  let hiRefresh = false;
  let slowFor = 0;
  let fastFor = 0;
  let dyingFor = 0;

  const setHere = (s: Scene | null) => {
    if (here === s) return;
    here?.el.removeAttribute("data-gf-here");
    here = s;
    s?.el.setAttribute("data-gf-here", "");
  };

  const applyTier = () => {
    if (!engine || !canvas) return;
    const t = tiers[tier];
    engine.shadow = t.shadow;
    engine.count = Math.min(engine.max, t.count);
    engine.resize(cssW || window.innerWidth, cssH || window.innerHeight - TOP, TOP, t.dpr);
    info.tier = tier;
    info.count = engine.count;
    times.fill(0);
    tFill = tIdx = 0;
    tSum = 0;
    slowFor = fastFor = dyingFor = 0;
  };

  const startLoop = () => {
    if (running || !engine) return;
    running = true;
    last = performance.now();
    prevDraw = 0;
    raf = requestAnimationFrame(tick);
  };
  const stopLoop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  /** Erscheinen: Punkte als lockerer Staub um die Figur, sammeln sich in 2 s, Deckkraft steigt in 1,2 s. */
  const appear = (s: Scene, sy: number) => {
    if (!engine) return;
    const data = figureData(s);
    engine.load(slotB, data);
    engine.order(1 - slotB, slotB);
    const [cx, cy, ux, uy] = place(s, sy);
    const xy = new Float32Array(engine.max * 2);
    for (let i = 0; i < engine.max; i++) {
      const g = Math.sqrt(-2 * Math.log(Math.max(1e-6, Math.random())));
      const a = Math.random() * Math.PI * 2;
      xy[i * 2] = cx + data[i * 4] * ux + Math.cos(a) * g * 70;
      xy[i * 2 + 1] = cy - data[i * 4 + 1] * uy + Math.sin(a) * g * 40;
    }
    engine.seed(xy);
    cur = prev = s;
    sw = 1e3;
    alpha = 0;
    loose = 0;
    gather = 0.35;
    heat = s.heat;
  };

  /** Strom: die neue Figur kommt in den freien Platz; Punkte lösen sich mit Versatz von der alten. */
  const stream = (s: Scene) => {
    if (!engine || !cur) return;
    const free = 1 - slotB;
    engine.load(free, figureData(s));
    engine.order(slotB, free);
    prev = cur;
    slotB = free;
    cur = s;
    dir = s.y >= prev.y ? 1 : -1;
    sw = 0;
  };

  const silence = () => {
    engine?.clear();
    stopLoop();
    mode = "still";
    info.state = mode;
    cur = prev = null;
    setHere(null);
  };

  function tick(ts: number) {
    if (!running || !engine || !canvas) return;
    raf = requestAnimationFrame(tick);
    const now = performance.now();
    const idle = now - lastInput > 4000 && sw > 1.6 && gather >= 1 && loose < 0.01 && Math.abs(alpha - (cur ? (narrow ? cur.ma : cur.a) : 0)) < 0.01;
    // Nach 4 s ohne Eingabe: halbe Bildrate
    skip = idle ? !skip : false;
    if (skip) {
      prevDraw = 0;
      return;
    }
    const dt = Math.min(1 / 30, Math.max(0, (ts - last) / 1000));
    last = ts;
    time += dt;
    if (now - lastMeasure > 700) {
      measure();
      lastMeasure = now;
    }
    const sy = window.scrollY;
    const vh = viewH;
    const ds = sy - lastSy;
    lastSy = sy;
    // Über 2400 px/s Scrolltempo: 60 % der Strecke direkt mitnehmen
    const shift = dt > 0 && Math.abs(ds) / dt > 2400 ? -0.6 * ds : 0;

    const next = pick(sy, vh, cur);
    const live = next && next.fig && !hushed(next, sy, vh) ? next : null;
    if (live && live !== cur) {
      if (!cur || alpha < 0.02) appear(live, sy);
      else stream(live);
    }
    const goal = live ? (narrow ? live.ma : live.a) : 0;
    const k = (tau: number) => 1 - Math.exp(-dt / tau);
    alpha += (goal - alpha) * k(live ? 0.4 : 0.32);
    loose += ((live ? 0 : 1) - loose) * k(0.5);
    heat += ((cur?.heat ?? 0) - heat) * k(0.6);
    if (gather < 1) gather = Math.min(1, gather + dt * 0.325);
    sw += dt;
    if (wave[3] > 0) {
      wave[2] += dt;
      if (wave[2] > 0.5) wave[3] = 0;
    }
    if (now - ptr.t > 50) {
      const f = Math.exp(-dt / 0.06);
      ptr.vx *= f;
      ptr.vy *= f;
    }
    setHere(live && alpha > 0.15 ? cur : null);

    if (!cur) {
      silence();
      return;
    }
    // Ruhezonen: bis zu sechs sichtbare, die der Figur am nächsten liegen
    const pb = place(cur, sy);
    const pa = prev ? place(prev, sy) : pb;
    quietPick.length = 0;
    for (let i = 0; i < quietEls.length; i++) {
      const top = quietPage[i * 4 + 1] - sy;
      const bottom = quietPage[i * 4 + 3] - sy;
      if (bottom < TOP - 40 || top > vh + 40) continue;
      quietPick.push({ d: Math.max(0, top - pb[1], pb[1] - bottom), i });
    }
    quietPick.sort((a, b) => a.d - b.d);
    const qn = Math.min(6, quietPick.length);
    for (let j = 0; j < qn; j++) {
      const i = quietPick[j].i;
      quietBuf[j * 4] = quietPage[i * 4];
      quietBuf[j * 4 + 1] = quietPage[i * 4 + 1] - sy;
      quietBuf[j * 4 + 2] = quietPage[i * 4 + 2];
      quietBuf[j * 4 + 3] = quietPage[i * 4 + 3] - sy;
    }

    engine.frame({
      alpha,
      blurPx: narrow ? 6 : 9,
      clip: [TOP, footY - sy],
      dir,
      dt,
      gather,
      heat: heat > 0.01 ? heat : 0,
      loose: loose > 0.005 ? loose : 0,
      pa,
      pb,
      ptr: [ptr.x, ptr.y, ptr.vx, ptr.vy],
      ptrR: ptr.r,
      quiet: quietBuf,
      quietN: qn,
      shift,
      sw,
      sway: [swayOf(prev), swayOf(cur)],
      t: time + 30,
      wave,
    });
    info.frames++;

    // Schweigen: Deckkraft 0 erreicht → nichts mehr berechnen
    if (!live && alpha < 0.004) {
      silence();
      return;
    }
    regulate(ts);
  }

  /**
   * Selbstregelung: Bildzeit über 60 Bilder; über 20 ms für 2 s eine Stufe hinab, unter 12 ms (an 60 Hz: ohne verpasstes
   * Bild) für 10 s höchstens eine Stufe hinauf; auf der untersten Stufe unter 30 Bildern/s für 3 s: Feld blendet aus.
   */
  const regulate = (ts: number) => {
    if (prevDraw > 0) {
      const ft = ts - prevDraw;
      tSum += ft - times[tIdx];
      times[tIdx] = ft;
      tIdx = (tIdx + 1) % times.length;
      tFill = Math.min(times.length, tFill + 1);
      const avg = tSum / tFill;
      info.frameMs = Math.round(avg * 10) / 10;
      if (tFill >= 30) {
        if (avg < 11) hiRefresh = true;
        slowFor = avg > 20 ? slowFor + ft : 0;
        // „unter 12 ms“: An 60 Hz liegt der Bildabstand nie darunter; dort zählt „kein Bild verpasst“ (≤ 18,3 ms) als Luft.
        fastFor = avg < (hiRefresh ? 12 : 18.3) ? fastFor + ft : 0;
        const lowest = tier === tiers.length - 1;
        dyingFor = lowest && avg > 1000 / 30 ? dyingFor + ft : 0;
        if (dyingFor > 3000) giveUp();
        else if (slowFor > 2000 && !lowest) {
          tier++;
          applyTier();
        } else if (fastFor > 10000 && tier > 0 && upSteps < 1) {
          tier--;
          upSteps++;
          applyTier();
        }
      }
    }
    prevDraw = ts;
  };

  // ---------- Aufbau, Abbau ----------
  const ro = new ResizeObserver((entries) => {
    const r = entries[entries.length - 1].contentRect;
    cssW = r.width;
    cssH = r.height;
    applyTier();
  });

  /**
   * Vorrat in Leerlaufzeit: Phönix abtasten und alle Figuren der Seite vorab bauen (nächste zuerst, eine je Leerlauf),
   * damit der Wechsel in ein neues Kapitel kein Bild verliert.
   */
  const idle = (cb: () => void) =>
    typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(cb, { timeout: 3000 }) : window.setTimeout(cb, 300);
  const warm = () => {
    const sy = window.scrollY;
    const queue = scenes.filter((s) => s.fig && s.fig !== "phoenix").sort((a, b) => Math.abs(a.y - sy) - Math.abs(b.y - sy));
    const next = () => {
      if (!engine) return;
      const s = queue.shift();
      if (s) {
        figureData(s);
        idle(next);
      } else if (!phoenix) {
        samplePhoenix(PHOENIX_SRC).then((p) => {
          phoenix = p;
          if (engine && cur?.fig === "phoenix") engine.load(slotB, figureData(cur));
        });
      }
    };
    idle(next);
  };

  const teardown = () => {
    stopLoop();
    ro.disconnect();
    setHere(null);
    root.classList.remove("gf-live", "gf-on");
    engine?.destroy();
    engine = null;
    canvas?.remove();
    canvas = null;
    cur = prev = null;
    mode = "aus";
    info.state = mode;
  };

  function giveUp() {
    gaveUp = true;
    stopLoop();
    setHere(null);
    root.classList.remove("gf-live");
    canvas?.removeAttribute("data-on");
    info.state = "aufgegeben";
    window.setTimeout(() => {
      teardown();
      info.state = "aufgegeben";
    }, 420);
  }

  const onLost = (event: Event) => {
    event.preventDefault();
    stopLoop();
    canvas?.removeAttribute("data-on");
    root.classList.remove("gf-live");
    setHere(null);
  };
  const onRestored = () => {
    if (restoredOnce || !canvas) {
      giveUp();
      return;
    }
    restoredOnce = true;
    SeamEngine.create(canvas, base)
      .then((e) => {
        engine = e;
        cur = prev = null;
        applyTier();
        canvas?.setAttribute("data-on", "");
        root.classList.add("gf-live");
        sync();
      })
      .catch(giveUp);
  };

  const build = () => {
    if (building || engine || gaveUp) return;
    building = true;
    const c = document.createElement("canvas");
    c.className = "gf-canvas";
    c.setAttribute("aria-hidden", "true");
    host.appendChild(c);
    canvas = c;
    c.addEventListener("webglcontextlost", onLost);
    c.addEventListener("webglcontextrestored", onRestored);
    SeamEngine.create(c, base)
      .then((e) => {
        building = false;
        if (canvas !== c || prefersReducedMotion()) {
          e.destroy();
          return;
        }
        engine = e;
        // Erst die Klassen (Abschnitte bekommen position: relative), dann einmal messen: ein Layout statt zwei
        root.classList.add("gf-on", "gf-live");
        measure();
        ro.observe(c);
        applyTier();
        c.setAttribute("data-on", "");
        warm();
        sync();
      })
      .catch((error: unknown) => {
        // Kein WebGL2 oder Aufbau gescheitert: Seite bleibt vollständig, nur ohne Feld (keine Meldung im Betrieb)
        building = false;
        if (process.env.NODE_ENV !== "production") console.warn("GoldSeam:", error);
        gaveUp = true;
        c.remove();
        if (canvas === c) canvas = null;
      });
  };

  let pauseTimer = 0;
  function sync() {
    if (prefersReducedMotion()) {
      teardown();
      return;
    }
    if (!engine) {
      build();
      return;
    }
    window.clearTimeout(pauseTimer);
    if (isPaused()) {
      // Pause-Schalter: ausblenden (360 ms), dann anhalten; Haarlinien kehren zurück
      mode = "pause";
      info.state = mode;
      root.classList.remove("gf-live");
      canvas?.removeAttribute("data-on");
      setHere(null);
      pauseTimer = window.setTimeout(() => {
        stopLoop();
        cur = prev = null;
      }, 380);
      return;
    }
    root.classList.add("gf-live");
    canvas?.setAttribute("data-on", "");
    if (document.hidden) {
      stopLoop();
      return;
    }
    mode = "läuft";
    info.state = mode;
    startLoop();
  }

  // ---------- Eingaben (nur lesen, alle passiv) ----------
  const wake = () => {
    lastInput = performance.now();
    if (mode === "still" && engine && !document.hidden && !isPaused()) {
      const sy = window.scrollY;
      const vh = window.innerHeight;
      const next = pick(sy, vh, null);
      if (next && next.fig && !hushed(next, sy, vh)) {
        mode = "läuft";
        info.state = mode;
        lastSy = sy;
        startLoop();
      }
    }
  };
  const onMove = (e: PointerEvent) => {
    const now = performance.now();
    const dtm = Math.max(8, now - ptr.t);
    if (ptr.t && now - ptr.t < 120) {
      ptr.vx = ptr.vx * 0.4 + (((e.clientX - ptr.x) / dtm) * 1000) * 0.6;
      ptr.vy = ptr.vy * 0.4 + (((e.clientY - ptr.y) / dtm) * 1000) * 0.6;
    }
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.t = now;
    ptr.r = e.pointerType === "touch" ? 90 : 110;
    wake();
  };
  const onDown = (e: PointerEvent) => {
    wave[0] = e.clientX;
    wave[1] = e.clientY;
    wave[2] = 0;
    wave[3] = 1;
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.t = performance.now();
    ptr.r = e.pointerType === "touch" ? 90 : 110;
    wake();
  };
  const onLeave = () => {
    ptr.x = ptr.y = -9999;
    ptr.vx = ptr.vy = 0;
  };
  const onResize = () => {
    measure();
    wake();
  };
  const onVisibility = () => {
    if (document.hidden) stopLoop();
    else sync();
  };
  // Erste Messung kommt mit dem ersten Rückruf des Beobachters (nach dem Layout, ohne es zu erzwingen)
  const bodyRo = new ResizeObserver(() => measure());
  bodyRo.observe(document.body);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  document.addEventListener("pointerleave", onLeave, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  const offMotion = onMotionChange(sync);
  sync();

  return () => {
    offMotion();
    bodyRo.disconnect();
    window.clearTimeout(pauseTimer);
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    document.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("visibilitychange", onVisibility);
    teardown();
    gaveUp = true;
  };
}

export default function GoldSeam({ host }: { host: HTMLElement }) {
  useEffect(() => startSeam(host), [host]);
  return null;
}

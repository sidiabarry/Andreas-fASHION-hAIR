import { Cormorant_Garamond, Geist, Geist_Mono, Pinyon_Script } from "next/font/google";

/**
 * Schriften (alle SIL Open Font License 1.1). next/font lädt sie beim Build herunter und liefert
 * sie von der eigenen Domain aus: Im Browser gibt es keine Anfrage an Google.
 * Vorgeladen wird nur die Textschrift; Mono, Serif und Schreibschrift laden bei Bedarf (display: swap mit
 * angepasster Ersatzschrift), damit sie am Handy nicht mit dem Hauptbild um die Leitung konkurrieren.
 */
// Textschrift nur mit „latin“: de, en, es und pt kommen komplett damit aus (geprüft über alle Texte, Katalog und Rechtstexte).
// „latin-ext“ würde mit vorgeladen (rund 29 KB auf jeder Seite, ohne je gebraucht zu werden). Kommt eine Sprache mit
// Zeichen wie ł, ş oder ő dazu (it, nl, pl, tr sind nur vorbereitet), hier „latin-ext“ wieder ergänzen.
export const geistSans = Geist({ display: "swap", subsets: ["latin"], variable: "--font-geist-sans" });
export const geistMono = Geist_Mono({ display: "swap", preload: false, subsets: ["latin", "latin-ext"], variable: "--font-geist-mono", weight: ["400", "500"] });
// Eigene Ersatzschrift „AF Serif Fallback“ in globals.css (aufrecht wie bisher, kursiv eigens angepasst):
// Die automatische kennt nur die aufrechte Form; kursiv lief sie breiter und brach Titel um (Layout-Sprung, F14).
export const serif = Cormorant_Garamond({
  adjustFontFallback: false,
  display: "swap",
  preload: false,
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-serif",
  weight: ["500", "600"],
});
export const script = Pinyon_Script({ display: "swap", preload: false, subsets: ["latin", "latin-ext"], variable: "--font-script", weight: "400" });

export const fontVariables = [geistSans.variable, geistMono.variable, serif.variable, script.variable].join(" ");

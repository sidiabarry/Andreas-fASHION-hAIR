import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

import { legacyRedirects } from "./src/lib/legacy-redirects";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * Sicherheits-Header für alle Antworten. Die Content-Security-Policy mit Nonce setzt src/proxy.ts
 * je Anfrage; hier stehen die statischen Header (auch für Bilder, Videos und Dateien).
 */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/**
 * Frühere Adressen des Shops: die Vercel-Adresse des Projekts und die alte Domain. Sie greifen, sobald die Domain
 * am Projekt hängt (die .de-Domain stellt die Inhaberin um); alte Pfade wie /products landen danach über
 * legacyRedirects() auf der richtigen neuen Seite.
 */
const OLD_HOSTS = ["andreas-fashion-hair.vercel.app", "andreasfashionhair.de", "www.andreasfashionhair.de"];

/**
 * Eigene Domain als Hauptadresse (SITE_URL): Frühere Adressen leiten dauerhaft dorthin,
 * damit es jede Seite nur unter einer Adresse gibt. Ohne eigene Domain (Vorschau, lokal) passiert nichts.
 */
function domainRedirects() {
  const site = process.env.SITE_URL?.replace(/\/$/, "");
  if (!site || !/^https:\/\//.test(site) || site.endsWith(".vercel.app")) return [];
  return OLD_HOSTS.map((value) => ({
    source: "/:path*",
    has: [{ type: "host" as const, value }],
    destination: `${site}/:path*`,
    permanent: true,
  }));
}

const nextConfig: NextConfig = {
  // Metadaten (Titel, Canonical, hreflang) immer im <head>, nie nachgestreamt: KI-Crawler und Link-Vorschauen
  // führen kein JavaScript aus und sähen sonst bei frisch gerenderten Seiten keinen Titel (Schlussabnahme 4.12.2026).
  htmlLimitedBots: /.*/,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 80],
    deviceSizes: [360, 480, 640, 828, 1080, 1280, 1600, 1920, 2560, 3840],
    imageSizes: [64, 96, 128, 256, 384],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/:locale(de|en|es|pt)", headers: [{ key: "Vary", value: "Accept" }] },
      { source: "/:locale(de|en|es|pt)/:path*", headers: [{ key: "Vary", value: "Accept" }] },
      {
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
  async redirects() {
    return [...domainRedirects(), ...legacyRedirects()];
  },
};

export default withNextIntl(nextConfig);

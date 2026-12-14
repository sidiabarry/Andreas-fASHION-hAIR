import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    background_color: "#fbf7f1",
    description: "Echthaar-Extensions, Topper, Perücken und Haarsysteme aus dem Atelier in Iserlohn.",
    display: "browser",
    icons: [
      { sizes: "any", src: "/icon.svg", type: "image/svg+xml" },
      { sizes: "192x192", src: "/icon-192.png", type: "image/png" },
      { sizes: "512x512", src: "/icon-512.png", type: "image/png" },
    ],
    lang: "de",
    name: "Andréia's Fashion Hair",
    short_name: "Andréia's",
    start_url: "/",
    theme_color: "#fbf7f1",
  };
}

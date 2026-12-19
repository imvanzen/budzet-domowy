import type { MetadataRoute } from "next";

// Manifest PWA (/manifest.webmanifest) — instalacja aplikacji na ekranie początkowym
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Budżet domowy",
    short_name: "Budżet",
    description: "System zarządzania budżetem domowym",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    // Kolory z jasnego motywu (src/styles/hero.ts)
    background_color: "#fafafa",
    theme_color: "#fafafa",
    lang: "pl",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

import type { MetadataRoute } from "next";

// Export statique (GitHub Pages) : le manifest est généré au build.
export const dynamic = "force-static";

/**
 * Manifest PWA : permet d'ajouter Lumen à l'écran d'accueil
 * (iPad, iPhone, Android) avec le logo Lumen comme icône.
 * Le préfixe /atelier est ajouté en production (GitHub Pages).
 */
export default function manifest(): MetadataRoute.Manifest {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return {
    name: "Lumen",
    short_name: "Lumen",
    description:
      "Applications, outils, prompts, notes, carnets et inspirations, réunis dans un seul espace.",
    id: `${base}/`,
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [
      {
        src: `${base}/icon-192.png`,
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: `${base}/icon-512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: `${base}/icon-maskable-512.png`,
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: `${base}/logo.svg`,
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: `${base}/icon-maskable.svg`,
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}

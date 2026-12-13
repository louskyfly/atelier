/**
 * Génère les icônes PNG de Lumen depuis public/logo.svg
 * (écran d'accueil iPad/iPhone/Android).
 *
 *   node scripts/generate-icons.mjs
 *
 * Utilise sharp (déjà présent via Next.js). Fond noir opaque,
 * sans coins arrondis : iOS et Android arrondissent eux-mêmes.
 */
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const logo = await readFile(new URL("../public/logo.svg", import.meta.url), "utf8");

// Version plein cadre : fond noir bord à bord (pas de transparence).
const pleinCadre = logo.replace(
  '<rect width="64" height="64" rx="14" fill="#000"/>',
  '<rect width="64" height="64" fill="#000"/>',
);

// Version maskable : logo réduit, dans la zone sûre centrale (80 %).
const maskable = await readFile(
  new URL("../public/icon-maskable.svg", import.meta.url),
  "utf8",
);

const sorties = [
  ["apple-touch-icon.png", pleinCadre, 180],
  ["icon-192.png", pleinCadre, 192],
  ["icon-512.png", pleinCadre, 512],
  ["icon-maskable-512.png", maskable, 512],
];

for (const [nom, svg, taille] of sorties) {
  const chemin = new URL(`../public/${nom}`, import.meta.url);
  await sharp(Buffer.from(svg), { density: 512 })
    .resize(taille, taille)
    .flatten({ background: "#000000" })
    .png()
    .toFile(chemin.pathname);
  console.log(`${nom} (${taille}×${taille})`);
}

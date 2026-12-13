/**
 * Génère les icônes PNG de Lumen depuis public/logo.svg
 * (écran d'accueil iPad/iPhone/Android).
 *
 *   node scripts/generate-icons.mjs
 *
 * Utilise sharp (déjà présent via Next.js). Fond noir opaque,
 * sans coins arrondis : iOS et Android arrondissent eux-mêmes.
 */
import { readFile, writeFile } from "node:fs/promises";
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
  const png = await sharp(Buffer.from(svg), { density: 512 })
    .resize(taille, taille)
    .flatten({ background: "#000000" })
    .png()
    .toBuffer();
  await writeFile(chemin, png);
  console.log(`${nom} (${taille}×${taille})`);

  // iOS exige un PNG pour l'écran d'accueil, mais les PNG ne peuvent pas
  // toujours être publiés (connecteur GitHub texte uniquement). On embarque
  // donc aussi l'icône Apple en base64 dans le code : le HTML la contient
  // directement (data URI), Safari l'accepte pour « Sur l'écran d'accueil ».
  if (nom === "apple-touch-icon.png") {
    const cible = new URL("../src/lib/apple-touch-icon.ts", import.meta.url);
    await writeFile(
      cible,
      `// Généré par scripts/generate-icons.mjs — ne pas modifier à la main.\n` +
        `// Icône écran d'accueil iOS (PNG 180×180) embarquée en base64,\n` +
        `// pour ne pas dépendre d'un fichier PNG publié sur le site.\n` +
        `export const APPLE_TOUCH_ICON =\n  "data:image/png;base64,${png.toString("base64")}";\n`,
    );
    console.log("src/lib/apple-touch-icon.ts (data URI)");
  }
}

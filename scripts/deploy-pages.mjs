import { spawnSync } from "node:child_process";

/**
 * Publication sur GitHub Pages : https://louskyfly.github.io/atelier/
 * Le build est statique (next export) et le dossier out/ part sur gh-pages.
 */

const isWindows = process.platform === "win32";

function run(command, args, env = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: isWindows,
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log("Génération des icônes PNG (écran d'accueil)");
const icons = spawnSync("node", ["scripts/generate-icons.mjs"], {
  stdio: "inherit",
  shell: isWindows,
});
if (icons.status !== 0) {
  console.warn(
    "Icônes PNG non régénérées (sharp absent ?) : on continue avec celles du dépôt.",
  );
}

console.log("Construction pour https://louskyfly.github.io/atelier/");
run("npm", ["run", "build"], { NEXT_PUBLIC_BASE_PATH: "/atelier" });

console.log("Publication de out/ sur la branche gh-pages");
run("npx", ["gh-pages", "-d", "out", "--dotfiles", "--nojekyll"]);

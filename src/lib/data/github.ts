import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Synchronisation du catalogue avec les dépôts GitHub.
 *
 * Un dépôt public de `GITHUB_USER` (par défaut `louskyfly`) devient une
 * application du catalogue : nom dérivé du dépôt, description, lien, thèmes,
 * année. Les entrées existantes sont enrichies, jamais écrasées : une fiche
 * retouchée à la main garde son nom et son sous-titre.
 *
 * Les dépôts privés ne sont visibles qu'avec `GITHUB_TOKEN`.
 */

const USER = process.env.GITHUB_USER ?? "louskyfly";
const TOKEN = process.env.GITHUB_TOKEN ?? "";

/** Deux passages par heure suffisent ; le reste du temps on lit la base. */
const TTL = 10 * 60 * 1000;
let lastRun = 0;

type Repo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  topics?: string[];
  language: string | null;
  archived: boolean;
  fork: boolean;
  created_at: string;
  pushed_at: string;
  updated_at: string;
};

type Row = {
  id: string;
  source_id: string | null;
  repo: string | null;
  tagline: string;
  description: string;
  url: string;
  topics: string[] | null;
  language: string | null;
  year: string | null;
  deleted_at: string | null;
};

function titleFromSlug(slug: string) {
  return slug
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/(^|\s)(\p{L})/gu, (_, space: string, letter: string) => space + letter.toUpperCase());
}

function category(repo: Repo) {
  const haystack = [repo.name, repo.description ?? "", ...(repo.topics ?? [])]
    .join(" ")
    .toLowerCase();

  if (/(jeu|game|arcade|pixel|runner|puzzle|cluedo|loup|bunker|tower|defense|meteo)/.test(haystack)) {
    return "Jeux";
  }
  if (/(ecole|école|lycee|lycée|college|collège|eleve|élève|pedago|pédago|classe|cours|enquete|enquête|histoire|geographie|géographie|emc)/.test(haystack)) {
    return "Pédagogie";
  }
  if (/(carte|map|geo|géo|explor|voyage|monde|earth|trafic|city)/.test(haystack)) {
    return "Explorations";
  }
  return "Outils";
}

function status(repo: Repo) {
  if (repo.archived) return "abandonne";
  const days = (Date.now() - new Date(repo.pushed_at).getTime()) / 86_400_000;
  return days < 45 ? "en-developpement" : "termine";
}

function sameTopics(a: string[] | null, b: string[]) {
  const left = [...(a ?? [])].sort();
  const right = [...b].sort();
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

async function fetchRepos(): Promise<Repo[]> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "atelier-catalogue",
  };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;

  const response = await fetch(
    `https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`,
    { headers, cache: "no-store", signal: AbortSignal.timeout(9000) },
  );

  if (!response.ok) {
    throw new Error(`GitHub ${response.status}`);
  }

  const repos = (await response.json()) as Repo[];
  return repos.filter((repo) => !repo.fork);
}

export async function syncGitHubCatalog(
  supabase: SupabaseClient,
  userId: string,
): Promise<{ added: number; updated: number } | null> {
  if (Date.now() - lastRun < TTL) return null;

  let repos: Repo[];
  try {
    repos = await fetchRepos();
  } catch (caught) {
    console.error("catalogue: lecture GitHub impossible", (caught as Error).message);
    return null;
  }

  const { data, error } = await supabase
    .from("apps")
    .select("id, source_id, repo, tagline, description, url, topics, language, year, deleted_at");

  if (error) {
    console.error("catalogue: lecture impossible", error.message);
    return null;
  }

  const rows = (data ?? []) as Row[];
  const byRepo = new Map<string, Row>();
  const bySource = new Map<string, Row>();
  for (const row of rows) {
    if (row.repo) byRepo.set(row.repo.replace(/\/+$/, "").toLowerCase(), row);
    if (row.source_id) bySource.set(row.source_id, row);
  }

  const inserts: Array<Record<string, unknown>> = [];
  let updated = 0;

  for (const repo of repos) {
    const key = repo.html_url.toLowerCase();
    const existing = byRepo.get(key) ?? bySource.get(`gh:${repo.id}`);

    if (existing) {
      // Fiche déjà connue : on complète, on ne réécrit pas ce qui a été choisi.
      if (existing.deleted_at) continue;
      const patch: Record<string, unknown> = {};
      if (!existing.tagline && repo.description) patch.tagline = repo.description;
      if (!existing.description && repo.description) patch.description = repo.description;
      if (!existing.url && repo.homepage) patch.url = repo.homepage;
      if (repo.language && existing.language !== repo.language) patch.language = repo.language;
      if (!sameTopics(existing.topics, repo.topics ?? [])) patch.topics = repo.topics ?? [];
      if (!existing.year) patch.year = repo.created_at.slice(0, 4);

      if (Object.keys(patch).length) {
        const { error: patchError } = await supabase
          .from("apps")
          .update(patch)
          .eq("id", existing.id);
        if (patchError) {
          console.error("catalogue: mise à jour impossible", patchError.message);
        } else {
          updated += 1;
        }
      }
      continue;
    }

    inserts.push({
      user_id: userId,
      name: titleFromSlug(repo.name),
      tagline: repo.description ?? "",
      description: repo.description ?? "",
      url: repo.homepage || repo.html_url,
      repo: repo.html_url,
      category: category(repo),
      status: status(repo),
      favorite: false,
      language: repo.language,
      topics: repo.topics ?? [],
      year: repo.created_at.slice(0, 4),
      source_id: `gh:${repo.id}`,
    });
  }

  if (inserts.length) {
    const { error: insertError } = await supabase.from("apps").insert(inserts);
    if (insertError) {
      console.error("catalogue: ajout impossible", insertError.message);
      return null;
    }
  }

  lastRun = Date.now();
  if (inserts.length || updated) {
    console.log(`catalogue: ${inserts.length} ajout(s), ${updated} mise(s) à jour`);
  }
  return { added: inserts.length, updated };
}

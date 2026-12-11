"use client";

import type { AppStatus, CatalogApp } from "@/data/apps";
import { getMeta, setMeta } from "./db";
import { listApps, saveApp } from "./store";

/**
 * Le catalogue se met à jour depuis GitHub, dans le navigateur.
 * Seuls les dépôts publics sont visibles : un jeton côté client serait public
 * lui aussi, donc les dépôts privés restent hors du catalogue.
 */

const USER = process.env.NEXT_PUBLIC_GITHUB_USER ?? "louskyfly";
const TTL = 10 * 60 * 1000;
const LAST_KEY = "github:last";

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
  if (/(jeu|game|arcade|pixel|runner|puzzle|cluedo|loup|bunker|tower|defense)/.test(haystack)) return "Jeux";
  if (/(ecole|école|lycee|lycée|college|collège|eleve|élève|pedago|pédago|classe|cours|enquete|enquête|histoire|geographie|géographie|emc)/.test(haystack)) {
    return "Pédagogie";
  }
  if (/(carte|map|geo|géo|explor|voyage|monde|earth|trafic|city)/.test(haystack)) return "Explorations";
  return "Outils";
}

function statusOf(repo: Repo): AppStatus {
  if (repo.archived) return "abandonne";
  const days = (Date.now() - new Date(repo.pushed_at).getTime()) / 86_400_000;
  return days < 45 ? "en-developpement" : "termine";
}

export async function syncGitHub(): Promise<{ added: number; updated: number; skipped: boolean }> {
  const last = await getMeta<number>(LAST_KEY, 0);
  if (Date.now() - last < TTL) return { added: 0, updated: 0, skipped: true };

  const response = await fetch(
    `https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`,
    { headers: { Accept: "application/vnd.github+json" } },
  );

  if (!response.ok) {
    throw new Error(`GitHub répond ${response.status}`);
  }

  const repos = ((await response.json()) as Repo[]).filter((repo) => !repo.fork);
  const apps = await listApps();
  const byRepo = new Map(apps.filter((app) => app.repo).map((app) => [app.repo!.toLowerCase(), app]));

  let added = 0;
  let updated = 0;

  for (const repo of repos) {
    const key = repo.html_url.toLowerCase();
    const existing = byRepo.get(key);

    if (existing) {
      const next: CatalogApp = {
        ...existing,
        tagline: existing.tagline || repo.description || "",
        description: existing.description || repo.description || "",
        topics: repo.topics ?? existing.topics,
        language: repo.language ?? existing.language,
        year: existing.year || repo.created_at.slice(0, 4),
      };
      const changed =
        next.tagline !== existing.tagline ||
        next.description !== existing.description ||
        next.language !== existing.language ||
        next.year !== existing.year ||
        JSON.stringify(next.topics) !== JSON.stringify(existing.topics);

      if (changed) {
        await saveApp(next);
        updated += 1;
      }
      continue;
    }

    const app: CatalogApp = {
      id: `gh-${repo.id}`,
      name: titleFromSlug(repo.name),
      tagline: repo.description ?? "",
      description: repo.description ?? "",
      category: category(repo),
      url: repo.homepage || repo.html_url,
      repo: repo.html_url,
      language: repo.language,
      topics: repo.topics ?? [],
      accent: "#c9a379",
      image: null,
      year: repo.created_at.slice(0, 4),
      updatedAt: repo.pushed_at.slice(0, 10),
      isPrivate: false,
      status: statusOf(repo),
      favorite: false,
      createdAt: repo.created_at,
    };

    await saveApp(app);
    added += 1;
  }

  await setMeta(LAST_KEY, Date.now());
  return { added, updated, skipped: false };
}

export const GITHUB_USER = USER;

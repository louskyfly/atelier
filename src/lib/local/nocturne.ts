"use client";

import { uid } from "./db";
import type { IdeaRecord, NotebookPage, NotebookRecord } from "./store";

/**
 * Import depuis Nocturne, sans connaître un format figé.
 *
 * Nocturne exporte un JSON de sauvegarde (carnets) et, à terme, un export
 * prompts/idées. Ce lecteur cherche donc, dans le fichier, les listes qui
 * ressemblent à des carnets ou à des idées, et les convertit au format
 * Lumen. Les images en dataURL trop lourdes sont laissées de côté pour ne
 * pas saturer la synchronisation ; elles restent dans Nocturne.
 */

type AnyObject = Record<string, unknown>;

function isObject(value: unknown): value is AnyObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function firstText(obj: AnyObject, keys: string[]): string {
  for (const key of keys) {
    const value = text(obj[key]).trim();
    if (value) return value;
  }
  return "";
}

/** Toutes les listes d'objets trouvées dans le fichier, à plat. */
function collectLists(value: unknown, depth = 0, out: AnyObject[][] = []): AnyObject[][] {
  if (depth > 4) return out;
  if (Array.isArray(value)) {
    const objects = value.filter(isObject);
    if (objects.length) out.push(objects);
    for (const item of value.slice(0, 200)) collectLists(item, depth + 1, out);
  } else if (isObject(value)) {
    for (const item of Object.values(value)) collectLists(item, depth + 1, out);
  }
  return out;
}

function looksLikeNotebook(obj: AnyObject): boolean {
  return Boolean(
    firstText(obj, ["title", "name", "titre", "nom"]) &&
      (Array.isArray(obj.pages) ||
        Array.isArray(obj.feuillets) ||
        Array.isArray(obj.elements) ||
        Array.isArray(obj.items) ||
        text(obj.body) ||
        text(obj.content) ||
        text(obj.texte)),
  );
}

function pageText(obj: AnyObject): string {
  const direct = firstText(obj, ["body", "content", "texte", "text", "description", "note"]);
  if (direct) return direct;
  const parts: string[] = [];
  for (const key of ["elements", "items", "blocs", "blocks"]) {
    const list = obj[key];
    if (Array.isArray(list)) {
      for (const item of list) {
        if (isObject(item)) {
          const value = firstText(item, ["body", "content", "texte", "text", "title", "titre"]);
          if (value) parts.push(value);
        } else if (typeof item === "string") {
          parts.push(item);
        }
      }
    }
  }
  return parts.join("\n\n");
}

function coverOf(obj: AnyObject): string {
  const candidate = firstText(obj, ["cover", "image", "photo", "thumbnail", "visuel"]);
  // Une couverture raisonnable seulement : la synchro reste légère.
  if (candidate.startsWith("http")) return candidate;
  if (candidate.startsWith("data:image") && candidate.length < 400_000) return candidate;
  return "";
}

export type NocturneImportResult = {
  notebooks: NotebookRecord[];
  ideas: IdeaRecord[];
};

export function parseNocturneExport(payload: unknown): NocturneImportResult {
  const now = new Date().toISOString();
  const notebooks: NotebookRecord[] = [];
  const ideas: IdeaRecord[] = [];
  const seen = new Set<string>();

  for (const list of collectLists(payload)) {
    for (const item of list) {
      const title = firstText(item, ["title", "name", "titre", "nom"]);
      if (!title) continue;
      const fingerprint = `${title}:${text(item.id)}`;
      if (seen.has(fingerprint)) continue;

      const url = firstText(item, ["url", "link", "lien", "href"]);
      const isIdea =
        url.startsWith("http") &&
        !Array.isArray(item.pages) &&
        !Array.isArray(item.feuillets);

      if (isIdea) {
        seen.add(fingerprint);
        ideas.push({
          id: uid("idea"),
          title,
          description: firstText(item, ["description", "body", "content", "texte", "note"]),
          url,
          image: coverOf(item),
          category: "Idée",
          tags: ["nocturne"],
          favorite: Boolean(item.favorite ?? item.favori),
          created_at: now,
          updated_at: now,
        });
        continue;
      }

      if (!looksLikeNotebook(item)) continue;
      seen.add(fingerprint);

      const rawPages = [item.pages, item.feuillets].find(Array.isArray) as
        | unknown[]
        | undefined;
      let pages: NotebookPage[] = [];
      if (rawPages?.length) {
        pages = rawPages.filter(isObject).map((page, index) => ({
          id: uid("page"),
          title: firstText(page, ["title", "titre", "name", "nom"]) || `Page ${index + 1}`,
          body: pageText(page),
        }));
      }
      if (!pages.length) {
        pages = [{ id: uid("page"), title: "Page 1", body: pageText(item) }];
      }

      notebooks.push({
        id: uid("notebook"),
        title,
        color: firstText(item, ["color", "couleur"]) || "#c9a379",
        cover: coverOf(item),
        pages,
        created_at: now,
        updated_at: now,
      });
    }
  }

  return { notebooks, ideas };
}

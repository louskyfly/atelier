"use client";

import { APPS, type CatalogApp } from "@/data/apps";
import { SEED_PROMPTS } from "@/data/prompts-seed";
import { clearSyncState, recordDeletion, scheduleSync } from "@/lib/supabase/sync";
import type { PromptRecord } from "@/lib/prompts";
import { clear, getAll, getMeta, put, putMany, remove, setMeta, uid } from "./db";

export type NoteRecord = {
  id: string;
  title: string;
  body: string;
  created_at: string;
  updated_at: string;
};

export type NotebookPage = { id: string; title: string; body: string };

export type NotebookRecord = {
  id: string;
  title: string;
  color: string;
  cover: string;
  pages: NotebookPage[];
  created_at: string;
  updated_at: string;
};

export type IdeaRecord = {
  id: string;
  title: string;
  description: string;
  url: string;
  image: string;
  category: string;
  tags: string[];
  favorite: boolean;
  created_at: string;
  updated_at: string;
};

export const IDEA_CATEGORIES = ["Design", "Site", "Appli", "Idée", "Autre"] as const;

const SEED_AT = "2026-12-13T00:00:00.000Z";
const SEED_IDEAS: IdeaRecord[] = [
  {
    id: "idea-felvra-pinea",
    title: "Felvra — Pinea Tree Farm OS",
    description:
      "Tableau de bord sombre pour une plantation de sapins : barre latérale, cartes de chiffres, carte des parcelles cliquable. Le prompt prêt à coller est dans l'onglet Prompts.",
    url: "https://www.instagram.com/p/DgXQiXSlZDe/",
    image: "",
    category: "Design",
    tags: ["dashboard", "sombre", "carte"],
    favorite: true,
    created_at: SEED_AT,
    updated_at: SEED_AT,
  },
  {
    id: "idea-arounda-oakline",
    title: "Arounda — Oakline",
    description:
      "Tableau de bord énergie d'un quartier : chiffres en direct, graphique de charge, carte de ville 3D. Palette bleu #4F7BFF, jaune #FFBE3D, police Urbanist.",
    url: "https://www.instagram.com/p/Df97ZX9liyl/",
    image: "",
    category: "Design",
    tags: ["dashboard", "énergie", "3d"],
    favorite: true,
    created_at: SEED_AT,
    updated_at: SEED_AT,
  },
];

const SEED_KEY = "seed";
const PROMPTS_SEED_KEY = "seed-prompts-v1";
const IDEAS_SEED_KEY = "seed-ideas-v1";

/** Premier lancement : catalogue Nocturne + prompts design fournis. */
export async function ensureSeed() {
  const seeded = await getMeta<boolean>(SEED_KEY, false);
  if (!seeded) {
    const apps = await getAll<CatalogApp>("apps");
    if (!apps.length) {
      await putMany(
        "apps",
        APPS.map((app) => ({ ...app, id: app.id })),
      );
    }
    await setMeta(SEED_KEY, true);
  }
  const promptsSeeded = await getMeta<boolean>(PROMPTS_SEED_KEY, false);
  if (!promptsSeeded) {
    const existing = await getAll<PromptRecord>("prompts");
    const known = new Set(existing.map((prompt) => prompt.id));
    const missing = SEED_PROMPTS.filter((prompt) => !known.has(prompt.id));
    if (missing.length) await putMany("prompts", missing);
    await setMeta(PROMPTS_SEED_KEY, true);
  }
  const ideasSeeded = await getMeta<boolean>(IDEAS_SEED_KEY, false);
  if (!ideasSeeded) {
    const existing = await getAll<IdeaRecord>("ideas");
    const known = new Set(existing.map((idea) => idea.id));
    const missing = SEED_IDEAS.filter((idea) => !known.has(idea.id));
    if (missing.length) await putMany("ideas", missing);
    await setMeta(IDEAS_SEED_KEY, true);
  }
  scheduleSync();
}

export function listApps() {
  return getAll<CatalogApp>("apps");
}

export async function saveApp(app: CatalogApp) {
  await put("apps", app);
  scheduleSync();
}

export async function deleteApp(id: string) {
  await remove("apps", id);
  await recordDeletion("apps", id);
}

export function listPrompts() {
  return getAll<PromptRecord>("prompts");
}

export async function getPrompt(id: string) {
  const prompts = await getAll<PromptRecord>("prompts");
  return prompts.find((prompt) => prompt.id === id) ?? null;
}

export async function createPrompt(): Promise<PromptRecord> {
  const now = new Date().toISOString();
  const prompt: PromptRecord = {
    id: uid("prompt"),
    title: "Sans titre",
    description: "",
    body: "",
    category: "Divers",
    tags: [],
    project_app_id: null,
    favorite: false,
    created_at: now,
    updated_at: now,
  };
  await put("prompts", prompt);
  scheduleSync();
  return prompt;
}

export async function savePrompt(
  id: string,
  patch: Partial<Omit<PromptRecord, "id" | "created_at">>,
): Promise<PromptRecord | null> {
  const prompts = await getAll<PromptRecord>("prompts");
  const current = prompts.find((prompt) => prompt.id === id);
  if (!current) return null;
  const next: PromptRecord = { ...current, ...patch, updated_at: new Date().toISOString() };
  await put("prompts", next);
  scheduleSync();
  return next;
}

export async function deletePrompt(id: string) {
  await remove("prompts", id);
  await recordDeletion("prompts", id);
}

export async function duplicatePrompt(id: string): Promise<PromptRecord | null> {
  const prompts = await getAll<PromptRecord>("prompts");
  const source = prompts.find((prompt) => prompt.id === id);
  if (!source) return null;
  const now = new Date().toISOString();
  const copy: PromptRecord = {
    ...source,
    id: uid("prompt"),
    title: `${source.title} (copie)`,
    created_at: now,
    updated_at: now,
  };
  await put("prompts", copy);
  scheduleSync();
  return copy;
}

export function listNotes() {
  return getAll<NoteRecord>("notes");
}

export async function saveNote(note: NoteRecord) {
  await put("notes", note);
  scheduleSync();
}

export async function createNote(): Promise<NoteRecord> {
  const now = new Date().toISOString();
  const note: NoteRecord = { id: uid("note"), title: "", body: "", created_at: now, updated_at: now };
  await put("notes", note);
  scheduleSync();
  return note;
}

export async function deleteNote(id: string) {
  await remove("notes", id);
  await recordDeletion("notes", id);
}

export function listNotebooks() {
  return getAll<NotebookRecord>("notebooks");
}

export async function createNotebook(): Promise<NotebookRecord> {
  const now = new Date().toISOString();
  const notebook: NotebookRecord = {
    id: uid("notebook"),
    title: "Nouveau carnet",
    color: "#c9a379",
    cover: "",
    pages: [{ id: uid("page"), title: "Page 1", body: "" }],
    created_at: now,
    updated_at: now,
  };
  await put("notebooks", notebook);
  scheduleSync();
  return notebook;
}

export async function saveNotebook(notebook: NotebookRecord) {
  await put("notebooks", { ...notebook, updated_at: new Date().toISOString() });
  scheduleSync();
}

export async function deleteNotebook(id: string) {
  await remove("notebooks", id);
  await recordDeletion("notebooks", id);
}

export function listIdeas() {
  return getAll<IdeaRecord>("ideas");
}

export async function createIdea(): Promise<IdeaRecord> {
  const now = new Date().toISOString();
  const idea: IdeaRecord = {
    id: uid("idea"),
    title: "Nouvelle inspiration",
    description: "",
    url: "",
    image: "",
    category: "Design",
    tags: [],
    favorite: false,
    created_at: now,
    updated_at: now,
  };
  await put("ideas", idea);
  scheduleSync();
  return idea;
}

export async function saveIdea(idea: IdeaRecord) {
  await put("ideas", { ...idea, updated_at: new Date().toISOString() });
  scheduleSync();
}

export async function deleteIdea(id: string) {
  await remove("ideas", id);
  await recordDeletion("ideas", id);
}

/** Ancien nom gardé pour les sauvegardes déjà exportées. */
export type AtelierExport = {
  version: 1;
  exportedAt: string;
  apps: CatalogApp[];
  prompts: PromptRecord[];
  notes: NoteRecord[];
  notebooks?: NotebookRecord[];
  ideas?: IdeaRecord[];
};

export async function exportAll(): Promise<AtelierExport> {
  const [apps, prompts, notes, notebooks, ideas] = await Promise.all([
    getAll<CatalogApp>("apps"),
    getAll<PromptRecord>("prompts"),
    getAll<NoteRecord>("notes"),
    getAll<NotebookRecord>("notebooks"),
    getAll<IdeaRecord>("ideas"),
  ]);
  return { version: 1, exportedAt: new Date().toISOString(), apps, prompts, notes, notebooks, ideas };
}

export async function importAll(payload: AtelierExport) {
  if (!payload || payload.version !== 1) throw new Error("Fichier non reconnu.");
  if (Array.isArray(payload.apps) && payload.apps.length) await putMany("apps", payload.apps);
  if (Array.isArray(payload.prompts) && payload.prompts.length) await putMany("prompts", payload.prompts);
  if (Array.isArray(payload.notes) && payload.notes.length) await putMany("notes", payload.notes);
  if (Array.isArray(payload.notebooks) && payload.notebooks.length)
    await putMany("notebooks", payload.notebooks);
  if (Array.isArray(payload.ideas) && payload.ideas.length) await putMany("ideas", payload.ideas);
  await setMeta(SEED_KEY, true);
  await setMeta(PROMPTS_SEED_KEY, true);
  await setMeta(IDEAS_SEED_KEY, true);
  scheduleSync();
}

export async function resetAll() {
  await Promise.all([
    clear("apps"),
    clear("prompts"),
    clear("notes"),
    clear("notebooks"),
    clear("ideas"),
  ]);
  await setMeta(SEED_KEY, false);
  await setMeta(PROMPTS_SEED_KEY, false);
  await setMeta(IDEAS_SEED_KEY, false);
  await clearSyncState();
}

export async function storageUsage() {
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) return null;
  const estimate = await navigator.storage.estimate();
  return { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 };
}

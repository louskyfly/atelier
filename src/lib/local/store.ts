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

const SEED_KEY = "seed";
const PROMPTS_SEED_KEY = "seed-prompts-v1";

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

/** Ancien nom gardé pour les sauvegardes déjà exportées. */
export type AtelierExport = {
  version: 1;
  exportedAt: string;
  apps: CatalogApp[];
  prompts: PromptRecord[];
  notes: NoteRecord[];
};

export async function exportAll(): Promise<AtelierExport> {
  const [apps, prompts, notes] = await Promise.all([
    getAll<CatalogApp>("apps"),
    getAll<PromptRecord>("prompts"),
    getAll<NoteRecord>("notes"),
  ]);
  return { version: 1, exportedAt: new Date().toISOString(), apps, prompts, notes };
}

export async function importAll(payload: AtelierExport) {
  if (!payload || payload.version !== 1) throw new Error("Fichier non reconnu.");
  if (Array.isArray(payload.apps) && payload.apps.length) await putMany("apps", payload.apps);
  if (Array.isArray(payload.prompts) && payload.prompts.length) await putMany("prompts", payload.prompts);
  if (Array.isArray(payload.notes) && payload.notes.length) await putMany("notes", payload.notes);
  await setMeta(SEED_KEY, true);
  await setMeta(PROMPTS_SEED_KEY, true);
  scheduleSync();
}

export async function resetAll() {
  await Promise.all([clear("apps"), clear("prompts"), clear("notes")]);
  await setMeta(SEED_KEY, false);
  await setMeta(PROMPTS_SEED_KEY, false);
  await clearSyncState();
}

export async function storageUsage() {
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) return null;
  const estimate = await navigator.storage.estimate();
  return { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 };
}

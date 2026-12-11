import type { SupabaseClient } from "@supabase/supabase-js";
import { APPS, type AppStatus, type CatalogApp } from "@/data/apps";

type AppRow = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  url: string;
  repo: string | null;
  icon_path: string | null;
  category: string;
  status: AppStatus;
  favorite: boolean;
  language: string | null;
  topics: string[] | null;
  year: string | null;
  source_id: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export function rowToApp(row: AppRow): CatalogApp {
  return {
    id: row.source_id ?? row.id,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    category: row.category,
    url: row.url,
    repo: row.repo,
    language: row.language,
    topics: row.topics ?? [],
    accent: "#33424e",
    image: row.icon_path,
    year: row.year ?? "",
    updatedAt: row.updated_at.slice(0, 10),
    isPrivate: false,
    status: row.status,
    favorite: row.favorite,
    createdAt: row.created_at,
  };
}

export async function loadApps(supabase: SupabaseClient): Promise<CatalogApp[]> {
  const { data, error } = await supabase
    .from("apps")
    .select("*")
    .is("deleted_at", null)
    .order("name");

  if (error) throw error;
  return (data as AppRow[]).map(rowToApp);
}

/**
 * Premier passage : le catalogue Nocturne est copié dans le compte.
 * Idempotent — ne fait rien si des applications existent déjà.
 */
export async function seedAppsIfEmpty(
  supabase: SupabaseClient,
  userId: string,
): Promise<void> {
  const { count, error } = await supabase
    .from("apps")
    .select("id", { count: "exact", head: true });

  if (error) throw error;
  if (count && count > 0) return;

  const { data: existing, error: existingError } = await supabase
    .from("apps")
    .select("source_id")
    .not("source_id", "is", null);

  if (existingError) throw existingError;

  const known = new Set(
    (existing as Array<{ source_id: string | null }> | null)
      ?.map((row) => row.source_id)
      .filter((value): value is string => Boolean(value)) ?? [],
  );

  const missing = APPS.filter((app) => !known.has(app.id));
  if (!missing.length) return;

  const rows = missing.map((app) => ({
    user_id: userId,
    name: app.name,
    tagline: app.tagline,
    description: app.description,
    url: app.url,
    repo: app.repo,
    icon_path: app.image,
    category: app.category,
    status: app.status,
    favorite: app.favorite,
    language: app.language,
    topics: app.topics,
    year: app.year,
    source_id: app.id,
  }));

  const { error: insertError } = await supabase.from("apps").insert(rows);
  if (insertError) throw insertError;
}

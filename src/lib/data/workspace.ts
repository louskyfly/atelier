import type { SupabaseClient } from "@supabase/supabase-js";
import { seedAppsIfEmpty } from "./apps";

const DEFAULT_WIDGETS = [
  { type: "spotify", layout: { w: 6, h: 2 }, position: 0 },
  { type: "weather", layout: { w: 3, h: 2 }, position: 1 },
  { type: "favorites", layout: { w: 3, h: 2 }, position: 2 },
  { type: "train", layout: { w: 4, h: 2 }, position: 3 },
  { type: "catalog", layout: { w: 4, h: 2 }, position: 4 },
  { type: "quick-note", layout: { w: 4, h: 2 }, position: 5 },
];

/**
 * Prépare l’espace d’un compte qui se connecte pour la première fois :
 * réglages, catalogue Nocturne, tableau de bord et widgets par défaut.
 *
 * Idempotent et sûr en cas d’appels concurrents : le premier rendu d’une page
 * déclenche plusieurs requêtes en parallèle, et deux d’entre elles ne doivent
 * pas se disputer la même ligne `settings` (erreur duplicate key).
 */
const inflight = new Map<string, Promise<void>>();

export function ensureWorkspace(
  supabase: SupabaseClient,
  userId: string,
): Promise<void> {
  const running = inflight.get(userId);
  if (running) return running;

  const task = runEnsureWorkspace(supabase, userId).finally(() => {
    inflight.delete(userId);
  });
  inflight.set(userId, task);
  return task;
}

async function runEnsureWorkspace(
  supabase: SupabaseClient,
  userId: string,
): Promise<void> {
  const { error: settingsError } = await supabase
    .from("settings")
    .upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true });

  if (settingsError) {
    console.error("workspace: réglages impossibles", settingsError.message);
    return;
  }

  const { count, error: countError } = await supabase
    .from("apps")
    .select("id", { count: "exact", head: true });

  if (countError) {
    console.error("workspace: comptage du catalogue impossible", countError.message);
  } else if (!count) {
    try {
      await seedAppsIfEmpty(supabase, userId);
    } catch (caught) {
      console.error("workspace: import du catalogue impossible", (caught as Error).message);
    }
  }

  const { data: existingDashboard } = await supabase
    .from("dashboards")
    .select("id")
    .eq("user_id", userId)
    .limit(1)
    .maybeSingle();

  if (existingDashboard) return;

  try {
    const { data: dashboard } = await supabase
      .from("dashboards")
      .insert({ user_id: userId, name: "Accueil", position: 0 })
      .select("id")
      .single();

    if (dashboard) {
      await supabase.from("widgets").insert(
        DEFAULT_WIDGETS.map((widget) => ({
          dashboard_id: dashboard.id,
          user_id: userId,
          type: widget.type,
          layout: widget.layout,
          position: widget.position,
        })),
      );
    }
  } catch (caught) {
    console.error("workspace: tableau de bord par défaut impossible", (caught as Error).message);
  }
}

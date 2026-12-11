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
 * Prépare l'espace d'un compte qui se connecte pour la première fois :
 * réglages, catalogue Nocturne, tableau de bord et widgets par défaut.
 * Idempotent : la présence de la ligne `settings` sert de verrou.
 */
export async function ensureWorkspace(
  supabase: SupabaseClient,
  userId: string,
): Promise<void> {
  const { data: settings, error } = await supabase
    .from("settings")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("workspace: lecture des réglages impossible", error.message);
    return;
  }

  if (settings) {
    // Rattrapage : si l'import du catalogue a échoué la première fois
    // (privilèges accordés après coup), on le refait.
    const { count } = await supabase
      .from("apps")
      .select("id", { count: "exact", head: true });
    if (count === 0) {
      try {
        await seedAppsIfEmpty(supabase, userId);
      } catch (caught) {
        console.error("workspace: import tardif impossible", (caught as Error).message);
      }
    }
    return;
  }

  const { error: settingsError } = await supabase
    .from("settings")
    .insert({ user_id: userId });

  if (settingsError) {
    console.error("workspace: création des réglages impossible", settingsError.message);
    return;
  }

  try {
    await seedAppsIfEmpty(supabase, userId);
  } catch (caught) {
    console.error("workspace: import du catalogue impossible", (caught as Error).message);
  }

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

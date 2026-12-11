import type { Metadata } from "next";
import { AppCatalog } from "@/components/apps/AppCatalog";
import { APPS, type CatalogApp } from "@/data/apps";
import { loadApps } from "@/lib/data/apps";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser, supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Applications" };

export default async function AppsPage() {
  let apps: CatalogApp[] = APPS;
  let synced = false;

  if (isSupabaseConfigured && (await currentUser())) {
    try {
      const supabase = await supabaseServer();
      const rows = await loadApps(supabase);
      if (rows.length) {
        apps = rows;
        synced = true;
      }
    } catch (caught) {
      console.error("catalogue: chargement impossible", (caught as Error).message);
    }
  }

  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Bibliothèque</div>
          <h1 className="page__title">Applications</h1>
          <p className="page__intro">
            {synced
              ? `${apps.length} applications dans ton compte, synchronisées. Les modifications arriveront avec l’éditeur du catalogue.`
              : `Les ${apps.length} projets de Nocturne, affichés depuis la copie embarquée le temps que le compte finisse de s’initialiser.`}
          </p>
        </div>
        <span className="badge">{synced ? "Synchronisé" : "Copie locale"}</span>
      </header>

      <AppCatalog apps={apps} />
    </main>
  );
}

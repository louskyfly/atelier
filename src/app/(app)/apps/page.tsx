import type { Metadata } from "next";
import { AppCatalog } from "@/components/apps/AppCatalog";
import { APPS, type CatalogApp } from "@/data/apps";
import { loadApps } from "@/lib/data/apps";
import { syncGitHubCatalog } from "@/lib/data/github";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser, supabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Applications" };

export default async function AppsPage() {
  let apps: CatalogApp[] = APPS;
  let synced = false;

  const user = isSupabaseConfigured ? await currentUser() : null;

  if (user) {
    try {
      const supabase = await supabaseServer();
      await syncGitHubCatalog(supabase, user.id);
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
              ? `${apps.length} applications dans ton compte. Tes dépôts GitHub y entrent automatiquement, avec leur description et leurs thèmes.`
              : `Les ${apps.length} projets de Nocturne, affichés depuis la copie embarquée le temps que le compte finisse de s’initialiser.`}
          </p>
        </div>
      </header>

      <AppCatalog apps={apps} />
    </main>
  );
}

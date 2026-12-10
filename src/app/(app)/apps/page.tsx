import type { Metadata } from "next";
import { AppCatalog } from "@/components/apps/AppCatalog";
import { APPS } from "@/data/apps";

export const metadata: Metadata = { title: "Applications" };

export default function AppsPage() {
  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Bibliothèque</div>
          <h1 className="page__title">Applications</h1>
          <p className="page__intro">
            Les {APPS.length} projets déployés de Nocturne, repris avec leurs
            descriptions, leurs catégories et leurs visuels. Le catalogue
            deviendra éditable et synchronisé à l’étape suivante.
          </p>
        </div>
      </header>

      <AppCatalog />
    </main>
  );
}

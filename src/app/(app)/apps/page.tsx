import type { Metadata } from "next";
import { AppsView } from "@/components/apps/AppsView";

export const metadata: Metadata = { title: "Applications" };

export default function AppsPage() {
  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Bibliothèque</div>
          <h1 className="page__title">Applications</h1>
          <p className="page__intro">
            Tes dépôts GitHub y entrent automatiquement, avec leur description et
            leurs thèmes. Tout est conservé dans ce navigateur.
          </p>
        </div>
      </header>

      <AppsView />
    </main>
  );
}

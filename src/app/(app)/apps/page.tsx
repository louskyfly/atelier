import type { Metadata } from "next";
import { AppsView } from "@/components/apps/AppsView";

export const metadata: Metadata = { title: "Portfolio" };

export default function AppsPage() {
  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Portfolio</div>
          <h1 className="page__title">Mes projets</h1>
          <p className="page__intro">
            Tous tes projets au même endroit, en cartes. Touche un projet pour voir sa fiche, puis ouvre-le ou va sur son GitHub.
          </p>
        </div>
      </header>

      <AppsView />
    </main>
  );
}

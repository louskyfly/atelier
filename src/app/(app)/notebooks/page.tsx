import type { Metadata } from "next";
import { NotebooksView } from "@/components/notebooks/NotebooksView";

export const metadata: Metadata = { title: "Carnets" };

export default function NotebooksPage() {
  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Bibliothèque</div>
          <h1 className="page__title">Carnets</h1>
          <p className="page__intro">
            Tes carnets à pages, enregistrés tout seuls. Avec Supabase branché,
            tu les retrouves sur ton iPad et ton PC. Tu peux aussi importer la
            sauvegarde de tes carnets Nocturne.
          </p>
        </div>
      </header>
      <NotebooksView />
    </main>
  );
}

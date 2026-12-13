import type { Metadata } from "next";
import { IdeasView } from "@/components/ideas/IdeasView";

export const metadata: Metadata = { title: "Inspirations" };

export default function IdeasPage() {
  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Collection</div>
          <h1 className="page__title">Inspirations</h1>
          <p className="page__intro">
            Liens, images et idées de design à garder sous la main, synchronisés
            entre tes appareils quand Supabase est branché.
          </p>
        </div>
      </header>
      <IdeasView />
    </main>
  );
}

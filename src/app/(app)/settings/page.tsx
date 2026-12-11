import type { Metadata } from "next";
import { SettingsView } from "@/components/shell/SettingsView";

export const metadata: Metadata = { title: "Réglages" };

export default function SettingsPage() {
  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Plateforme</div>
          <h1 className="page__title">Réglages</h1>
          <p className="page__intro">
            L’état réel de la plateforme, sans case à cocher décorative. Tout est
            stocké dans ce navigateur.
          </p>
        </div>
      </header>

      <SettingsView />
    </main>
  );
}

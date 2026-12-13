import type { Metadata } from "next";
import { ToolsView } from "@/components/tools/ToolsView";

export const metadata: Metadata = { title: "Outils" };

export default function ToolsPage() {
  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Boîte à outils</div>
          <h1 className="page__title">Outils</h1>
          <p className="page__intro">
            Minuteur, chronomètre, convertisseurs, générateur de prompt OpenCode
            et petits outils du quotidien. Tout marche dans ton navigateur, sans compte.
          </p>
        </div>
      </header>
      <ToolsView />
    </main>
  );
}

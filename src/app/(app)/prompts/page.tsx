import type { Metadata } from "next";
import { PromptLibrary } from "@/components/prompts/PromptLibrary";

export const metadata: Metadata = { title: "Prompts" };

export default function PromptsPage() {
  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Bibliothèque</div>
          <h1 className="page__title">Prompts</h1>
          <p className="page__intro">
            Écrits sur l’iPad, copiés sur l’ordinateur. Chaque prompt est
            enregistré dans ce navigateur et garde ses étiquettes.
          </p>
        </div>
      </header>

      <PromptLibrary />
    </main>
  );
}

import type { Metadata } from "next";
import { PromptLibrary } from "@/components/prompts/PromptLibrary";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { supabaseServer } from "@/lib/supabase/server";
import type { PromptRecord } from "@/lib/prompts";

export const metadata: Metadata = { title: "Prompts" };

export default async function PromptsPage() {
  let prompts: PromptRecord[] = [];

  if (isSupabaseConfigured) {
    const supabase = await supabaseServer();
    const { data, error } = await supabase
      .from("prompts")
      .select("*")
      .is("deleted_at", null)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("prompts: chargement impossible", error.message);
    } else {
      prompts = (data ?? []) as PromptRecord[];
    }
  }

  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Bibliothèque</div>
          <h1 className="page__title">Prompts</h1>
          <p className="page__intro">
            Écrits sur l’iPad, copiés sur l’ordinateur. Chaque prompt est enregistré
            dans ton compte et garde des versions.
          </p>
        </div>
      </header>

      <PromptLibrary prompts={prompts} />
    </main>
  );
}

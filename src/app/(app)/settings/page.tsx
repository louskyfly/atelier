import type { Metadata } from "next";
import { APPS } from "@/data/apps";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Réglages" };

export default async function SettingsPage() {
  const user = isSupabaseConfigured ? await currentUser() : null;

  const rows = [
    {
      title: "Compte",
      state: user?.email ?? "Non connecté",
      detail: user
        ? "Session active. Le même compte fonctionne sur l’iPad, l’ordinateur et le téléphone."
        : "Aucune session. La plateforme reste en mode local.",
    },
    {
      title: "Synchronisation",
      state: user ? "Active" : "Inactive",
      detail: user
        ? "Les prompts et le catalogue sont lus et écrits dans PostgreSQL via ton projet Supabase. Les carnets et notes suivront."
        : "Aucune donnée n’est envoyée : le catalogue affiché est la copie embarquée.",
    },
    {
      title: "Services externes",
      state: "Aucun",
      detail:
        "Spotify, météo et horaires de train ne sont pas encore reliés. Ils apparaîtront ici avec leur état réel une fois connectés.",
    },
    {
      title: "Stockage",
      state: user ? "Supabase" : "Embarqué",
      detail: user
        ? "PostgreSQL pour les données, buckets privés pour les images. Le cache local ne sert que d’accélération."
        : `${APPS.length} applications et ${APPS.filter((app) => app.image).length} visuels sont livrés avec l’application.`,
    },
  ];

  return (
    <main className="page">
      <header className="page__head">
        <div>
          <div className="eyebrow">Plateforme</div>
          <h1 className="page__title">Réglages</h1>
          <p className="page__intro">
            L’état réel de la plateforme, sans case à cocher décorative. Chaque
            réglage n’apparaîtra ici que lorsqu’il agira vraiment.
          </p>
        </div>
      </header>

      <div style={{ borderTop: "1px solid var(--line)" }}>
        {rows.map((row) => (
          <div key={row.title} className="settings-row">
            <span style={{ fontWeight: 500, fontSize: 14 }}>{row.title}</span>
            <span style={{ color: "var(--muted)", fontSize: 13.5, lineHeight: 1.6 }}>
              {row.detail}
            </span>
            <span className="badge">{row.state}</span>
          </div>
        ))}
      </div>

      <p style={{ marginTop: 26, color: "var(--muted-2)", fontSize: 12 }}>
        Atelier · version 0.2 · socle synchronisé
      </p>
    </main>
  );
}

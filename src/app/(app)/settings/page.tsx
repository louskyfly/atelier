import type { Metadata } from "next";
import { APPS } from "@/data/apps";

export const metadata: Metadata = { title: "Réglages" };

const ROWS = [
  {
    title: "Compte",
    state: "Non configuré",
    detail:
      "L’authentification Supabase (inscription, connexion, mot de passe oublié, session persistante) sera branchée à l’étape suivante.",
  },
  {
    title: "Synchronisation",
    state: "Inactive",
    detail:
      "Aucune donnée n’est envoyée nulle part pour l’instant. Le catalogue est embarqué dans l’application.",
  },
  {
    title: "Services externes",
    state: "Aucun",
    detail: "Spotify, météo et horaires de train ne sont pas encore reliés.",
  },
  {
    title: "Stockage",
    state: "Catalogue embarqué",
    detail: `${APPS.length} applications et ${APPS.filter((app) => app.image).length} visuels sont livrés avec l’application.`,
  },
];

export default function SettingsPage() {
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
        {ROWS.map((row) => (
          <div
            key={row.title}
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(140px, 0.6fr) minmax(0, 1.6fr) auto",
              gap: 20,
              alignItems: "start",
              padding: "20px 2px",
              borderBottom: "1px solid var(--line)",
            }}
          >
            <span style={{ fontWeight: 500, fontSize: 14 }}>{row.title}</span>
            <span style={{ color: "var(--muted)", fontSize: 13.5, lineHeight: 1.6 }}>
              {row.detail}
            </span>
            <span className="badge">{row.state}</span>
          </div>
        ))}
      </div>

      <p style={{ marginTop: 26, color: "var(--muted-2)", fontSize: 12 }}>
        Atelier · version 0.1 · socle de migration
      </p>
    </main>
  );
}

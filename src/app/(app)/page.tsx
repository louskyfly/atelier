import Link from "next/link";
import {
  ArrowUpRight,
  CloudSun,
  Grid2x2,
  Headphones,
  Star,
  TrainFront,
} from "lucide-react";
import { APPS } from "@/data/apps";
import { TodayHeader } from "@/components/dashboard/TodayHeader";

const CATEGORIES = [...new Set(APPS.map((app) => app.category))];
const VISUALS = APPS.filter((app) => app.image).length;

const ROADMAP = [
  { label: "Reprise du catalogue Nocturne", state: "Fait" },
  { label: "Direction visuelle et navigation", state: "Fait" },
  { label: "Comptes et synchronisation Supabase", state: "À faire" },
  { label: "Migration des carnets et prompts", state: "À faire" },
  { label: "Tableau de bord personnalisable", state: "À faire" },
  { label: "Spotify, SNCF, météo", state: "À faire" },
  { label: "Déploiement public", state: "À faire" },
] as const;

export default function DashboardPage() {
  return (
    <main className="page">
      <TodayHeader />

      <div className="widget-grid">
        <section className="card widget widget--wide">
          <div className="card__head">
            <h2 className="card__title">À l’écoute</h2>
            <span className="badge">Non connecté</span>
          </div>
          <div className="widget__body">
            <div className="widget__empty">
              <Headphones size={20} strokeWidth={1.5} aria-hidden />
              <strong>Spotify n’est pas encore relié.</strong>
              <span>
                La connexion OAuth sera ajoutée avec les comptes. Le morceau,
                la pochette et la progression viendront de l’API officielle.
              </span>
            </div>
          </div>
        </section>

        <section className="card widget widget--third">
          <div className="card__head">
            <h2 className="card__title">Météo</h2>
            <span className="badge">Non configurée</span>
          </div>
          <div className="widget__body">
            <div className="widget__empty">
              <CloudSun size={20} strokeWidth={1.5} aria-hidden />
              <strong>Aucune ville choisie.</strong>
              <span>Prévisions Open-Meteo, sans clé.</span>
            </div>
          </div>
        </section>

        <section className="card widget widget--third">
          <div className="card__head">
            <h2 className="card__title">Favoris</h2>
            <span className="badge">Vide</span>
          </div>
          <div className="widget__body">
            <div className="widget__empty">
              <Star size={20} strokeWidth={1.5} aria-hidden />
              <strong>Rien d’épinglé.</strong>
              <span>Les favoris arriveront avec le catalogue synchronisé.</span>
            </div>
          </div>
        </section>

        <section className="card widget widget--fourth">
          <div className="card__head">
            <h2 className="card__title">Prochain train</h2>
            <span className="badge">Non configuré</span>
          </div>
          <div className="widget__body">
            <div className="widget__empty">
              <TrainFront size={20} strokeWidth={1.5} aria-hidden />
              <strong>Aucun trajet défini.</strong>
              <span>
                Gares, plage horaire et jours seront réglés trajet par trajet,
                avec la source d’horaires officielle.
              </span>
            </div>
          </div>
        </section>

        <section className="card widget widget--fourth">
          <div className="card__head">
            <h2 className="card__title">Catalogue</h2>
            <span className="badge badge--soft">Repris de Nocturne</span>
          </div>
          <div className="widget__body">
            <div className="stat-row">
              <span className="stat-value">{APPS.length}</span>
              <span className="stat-label">applications</span>
            </div>
            <div className="stat-row">
              <span className="stat-value">{CATEGORIES.length}</span>
              <span className="stat-label">catégories · {VISUALS} visuels</span>
            </div>
            <Link className="btn" href="/apps" style={{ alignSelf: "flex-start", marginTop: "auto" }}>
              <Grid2x2 aria-hidden />
              Ouvrir le catalogue
            </Link>
          </div>
        </section>

        <section className="card widget widget--fourth">
          <div className="card__head">
            <h2 className="card__title">Notes rapides</h2>
            <span className="badge">À venir</span>
          </div>
          <div className="widget__body">
            <div className="widget__empty">
              <strong>Le bloc-notes arrive après la synchronisation.</strong>
              <span>
                Il sera indépendant de la bibliothèque de prompts, comme demandé.
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="dash-cols">
        <section>
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            Feuille de route
          </div>
          <div>
            {ROADMAP.map((step) => (
              <div
                key={step.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  padding: "13px 2px",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <span style={{ fontSize: 14 }}>{step.label}</span>
                <span
                  className="badge"
                  data-done={step.state === "Fait"}
                  style={
                    step.state === "Fait"
                      ? { borderColor: "transparent", background: "var(--ink)", color: "var(--paper)" }
                      : undefined
                  }
                >
                  {step.state}
                </span>
              </div>
            ))}
          </div>
        </section>

        <aside>
          <div className="eyebrow" style={{ marginBottom: 14 }}>
            Reprise de Nocturne
          </div>
          <div className="card" style={{ padding: "18px 18px 16px" }}>
            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: "var(--muted)" }}>
              Le catalogue de <strong style={{ color: "var(--ink)" }}>{APPS.length} applications</strong>{" "}
              et ses visuels sont déjà repris. Les carnets, photos, prompts et
              idées restent pour l’instant dans le navigateur où tu as utilisé
              Nocturne : il faut les exporter pour les migrer.
            </p>
            <Link
              className="btn"
              style={{ marginTop: 14 }}
              href="https://louskyfly.github.io/nocturne/"
              target="_blank"
              rel="noreferrer"
            >
              Ouvrir Nocturne
              <ArrowUpRight aria-hidden />
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}

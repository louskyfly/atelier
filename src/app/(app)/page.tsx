"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Grid2x2,
  Lightbulb,
  NotebookPen,
  SlidersHorizontal,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";
import { APPS } from "@/data/apps";
import { TodayHeader } from "@/components/dashboard/TodayHeader";
import { WeatherWidget } from "@/components/dashboard/WeatherWidget";
import {
  ensureSeed,
  listApps,
  listIdeas,
  listNotebooks,
  listNotes,
  listPrompts,
} from "@/lib/local/store";

const VISUALS = APPS.filter((app) => app.image).length;

const ROADMAP = [
  { label: "Reprise du catalogue Nocturne", state: "Fait" },
  { label: "Direction visuelle et navigation", state: "Fait" },
  { label: "Mode sombre et typographie", state: "Fait" },
  { label: "Stockage local dans le navigateur", state: "Fait" },
  { label: "Catalogue alimenté par GitHub", state: "Fait" },
  { label: "Bibliothèque de prompts", state: "Fait" },
  { label: "Notes rapides", state: "Fait" },
  { label: "Lumen : nouveau nom et logo", state: "Fait" },
  { label: "Synchronisation Supabase entre appareils", state: "Fait" },
  { label: "Carnets à pages", state: "Fait" },
  { label: "Outils du quotidien", state: "Fait" },
  { label: "Inspirations", state: "Fait" },
  { label: "Météo Open-Meteo, sans compte", state: "Fait" },
  { label: "Import des carnets Nocturne", state: "Prêt à importer" },
  { label: "Tableau de bord personnalisable", state: "Fait" },
] as const;

const WIDGETS = [
  { id: "weather", label: "Météo" },
  { id: "favorites", label: "Favoris" },
  { id: "catalog", label: "Catalogue" },
  { id: "notes", label: "Notes" },
  { id: "notebooks", label: "Carnets" },
  { id: "ideas", label: "Inspirations" },
  { id: "tools", label: "Outils" },
] as const;

type WidgetId = (typeof WIDGETS)[number]["id"];
type Counts = {
  apps: number;
  prompts: number;
  notes: number;
  notebooks: number;
  ideas: number;
  favorites: number;
};

export default function DashboardPage() {
  const [counts, setCounts] = useState<Counts>({
    apps: APPS.length,
    prompts: 0,
    notes: 0,
    notebooks: 0,
    ideas: 0,
    favorites: 0,
  });
  const [hidden, setHidden] = useState<WidgetId[]>([]);
  const [customizing, setCustomizing] = useState(false);

  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        const saved = localStorage.getItem("lumen-hidden-widgets");
        if (saved) setHidden(JSON.parse(saved) as WidgetId[]);
      } catch {
        // Tableau complet par défaut.
      }
    });
    let alive = true;
    (async () => {
      await ensureSeed();
      const [apps, prompts, notes, notebooks, ideas] = await Promise.all([
        listApps(),
        listPrompts(),
        listNotes(),
        listNotebooks(),
        listIdeas(),
      ]);
      if (!alive) return;
      setCounts({
        apps: apps.length || APPS.length,
        prompts: prompts.length,
        notes: notes.length,
        notebooks: notebooks.length,
        ideas: ideas.length,
        favorites: prompts.filter((prompt) => prompt.favorite).length,
      });
    })().catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  function toggleWidget(id: WidgetId) {
    setHidden((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      localStorage.setItem("lumen-hidden-widgets", JSON.stringify(next));
      return next;
    });
  }

  const show = (id: WidgetId) => !hidden.includes(id);

  return (
    <main className="page">
      <TodayHeader />

      <div className="dash-customize">
        <button
          type="button"
          className="btn btn--small"
          onClick={() => setCustomizing((value) => !value)}
        >
          <SlidersHorizontal aria-hidden />
          Personnaliser
        </button>
        {customizing ? (
          <div className="chip-row" aria-label="Widgets affichés">
            {WIDGETS.map((widget) => (
              <button
                key={widget.id}
                type="button"
                className="chip"
                data-on={show(widget.id)}
                onClick={() => toggleWidget(widget.id)}
              >
                {widget.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="widget-grid">
        {show("weather") ? <WeatherWidget /> : null}

        {show("favorites") ? (
          <section className="card widget widget--third">
            <div className="card__head">
              <h2 className="card__title">Favoris</h2>
              <span className="badge">{counts.favorites ? `${counts.favorites}` : "Vide"}</span>
            </div>
            <div className="widget__body">
              <div className="widget__empty">
                <Star size={20} strokeWidth={1.5} aria-hidden />
                <strong>
                  {counts.favorites
                    ? `${counts.favorites} prompt(s) favori(s).`
                    : "Rien d’épinglé."}
                </strong>
                <span>
                  {counts.favorites
                    ? "Retrouve-les en tête de la bibliothèque de prompts."
                    : "Épingle un prompt pour le garder sous la main."}
                </span>
                <Link className="btn btn--small" href="/prompts">
                  <Sparkles aria-hidden />
                  Ouvrir les prompts
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        {show("catalog") ? (
          <section className="card widget widget--fourth">
            <div className="card__head">
              <h2 className="card__title">Catalogue</h2>
              <span className="badge badge--soft">Local + GitHub</span>
            </div>
            <div className="widget__body">
              <div className="stat-row">
                <span className="stat-value">{counts.apps}</span>
                <span className="stat-label">applications</span>
              </div>
              <div className="stat-row">
                <span className="stat-value">{counts.prompts}</span>
                <span className="stat-label">
                  prompts · {counts.notes} notes · {VISUALS} visuels
                </span>
              </div>
              <Link
                className="btn"
                href="/apps"
                style={{ alignSelf: "flex-start", marginTop: "auto" }}
              >
                <Grid2x2 aria-hidden />
                Ouvrir le catalogue
              </Link>
            </div>
          </section>
        ) : null}

        {show("notes") ? (
          <section className="card widget widget--fourth">
            <div className="card__head">
              <h2 className="card__title">Notes rapides</h2>
              <span className="badge">{counts.notes ? `${counts.notes}` : "Vide"}</span>
            </div>
            <div className="widget__body">
              <div className="widget__empty">
                <NotebookPen size={20} strokeWidth={1.5} aria-hidden />
                <strong>
                  {counts.notes
                    ? `${counts.notes} note(s) dans Lumen.`
                    : "Aucune note pour l’instant."}
                </strong>
                <span>Synchronisées entre iPad et PC quand ton compte est connecté.</span>
                <Link className="btn btn--small" href="/notes">
                  Ouvrir les notes
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        {show("notebooks") ? (
          <section className="card widget widget--fourth">
            <div className="card__head">
              <h2 className="card__title">Carnets</h2>
              <span className="badge">{counts.notebooks ? `${counts.notebooks}` : "Vide"}</span>
            </div>
            <div className="widget__body">
              <div className="widget__empty">
                <BookOpen size={20} strokeWidth={1.5} aria-hidden />
                <strong>
                  {counts.notebooks
                    ? `${counts.notebooks} carnet(s) à pages.`
                    : "Aucun carnet pour l’instant."}
                </strong>
                <span>Crée un carnet, ou importe la sauvegarde de tes carnets Nocturne.</span>
                <Link className="btn btn--small" href="/notebooks">
                  Ouvrir les carnets
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        {show("ideas") ? (
          <section className="card widget widget--fourth">
            <div className="card__head">
              <h2 className="card__title">Inspirations</h2>
              <span className="badge">{counts.ideas ? `${counts.ideas}` : "Vide"}</span>
            </div>
            <div className="widget__body">
              <div className="widget__empty">
                <Lightbulb size={20} strokeWidth={1.5} aria-hidden />
                <strong>
                  {counts.ideas
                    ? `${counts.ideas} inspiration(s) gardée(s).`
                    : "Aucune inspiration pour l’instant."}
                </strong>
                <span>Liens, images et idées de design, au même endroit.</span>
                <Link className="btn btn--small" href="/ideas">
                  Ouvrir les inspirations
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        {show("tools") ? (
          <section className="card widget widget--fourth">
            <div className="card__head">
              <h2 className="card__title">Outils</h2>
              <span className="badge badge--soft">Sans compte</span>
            </div>
            <div className="widget__body">
              <div className="widget__empty">
                <Wrench size={20} strokeWidth={1.5} aria-hidden />
                <strong>Minuteur, convertisseurs, prompt OpenCode…</strong>
                <span>Tout marche dans ton navigateur, gratuitement.</span>
                <Link className="btn btn--small" href="/tools">
                  Ouvrir les outils
                </Link>
              </div>
            </div>
          </section>
        ) : null}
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
                <span className="badge" data-done={step.state === "Fait"}>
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
              Le catalogue de{" "}
              <strong style={{ color: "var(--ink)" }}>{counts.apps} applications</strong> est
              déjà repris. Pour tes carnets Nocturne : ouvre Nocturne sur ton iPad,
              Bibliothèque → sauvegarde, puis importe le fichier dans{" "}
              <strong style={{ color: "var(--ink)" }}>Carnets → Importer depuis Nocturne</strong>.
              Nocturne n’est ni supprimé ni modifié.
            </p>
            <div className="button-row" style={{ marginTop: 14 }}>
              <Link className="btn" href="/notebooks">
                <BookOpen aria-hidden />
                Importer mes carnets
              </Link>
              <Link
                className="btn"
                href="https://louskyfly.github.io/nocturne/"
                target="_blank"
                rel="noreferrer"
              >
                Ouvrir Nocturne
                <ArrowUpRight aria-hidden />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

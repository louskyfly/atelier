"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
import { ensureSeed, listApps, listNotes, listPrompts } from "@/lib/local/store";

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
  { label: "Synchronisation Supabase entre appareils", state: "Prêt à brancher" },
  { label: "Import des carnets Nocturne", state: "À faire" },
  { label: "Tableau de bord personnalisable", state: "À faire" },
] as const;

type Counts = { apps: number; prompts: number; notes: number; favorites: number };

export default function DashboardPage() {
  const [counts, setCounts] = useState<Counts>({
    apps: APPS.length,
    prompts: 0,
    notes: 0,
    favorites: 0,
  });

  useEffect(() => {
    let alive = true;

    (async () => {
      await ensureSeed();
      const [apps, prompts, notes] = await Promise.all([listApps(), listPrompts(), listNotes()]);
      if (!alive) return;
      setCounts({
        apps: apps.length || APPS.length,
        prompts: prompts.length,
        notes: notes.length,
        favorites: prompts.filter((prompt) => prompt.favorite).length,
      });
    })().catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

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
                La connexion se fera directement depuis le navigateur, sans
                serveur relais : le morceau et sa pochette viendront de l’API
                officielle.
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
            <span className="badge">{counts.favorites ? `${counts.favorites}` : "Vide"}</span>
          </div>
          <div className="widget__body">
            <div className="widget__empty">
              <Star size={20} strokeWidth={1.5} aria-hidden />
              <strong>
                {counts.favorites ? `${counts.favorites} prompt(s) favori(s).` : "Rien d’épinglé."}
              </strong>
              <span>
                {counts.favorites
                  ? "Retrouve-les en tête de la bibliothèque de prompts."
                  : "Épingle un prompt pour le garder sous la main."}
              </span>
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
            <span className="badge badge--soft">Local + GitHub</span>
          </div>
          <div className="widget__body">
            <div className="stat-row">
              <span className="stat-value">{counts.apps}</span>
              <span className="stat-label">applications</span>
            </div>
            <div className="stat-row">
              <span className="stat-value">{counts.prompts}</span>
              <span className="stat-label">prompts · {counts.notes} notes · {VISUALS} visuels</span>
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
            <span className="badge">{counts.notes ? `${counts.notes}` : "Vide"}</span>
          </div>
          <div className="widget__body">
            <div className="widget__empty">
              <strong>
                {counts.notes
                  ? `${counts.notes} note(s) dans ce navigateur.`
                  : "Aucune note pour l’instant."}
              </strong>
              <span>
                Une fois Supabase branché dans les Réglages, tes notes se
                retrouvent sur ton iPad et ton PC.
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
              Le catalogue de <strong style={{ color: "var(--ink)" }}>{counts.apps} applications</strong>{" "}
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

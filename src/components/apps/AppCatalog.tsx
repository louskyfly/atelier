"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Code2,
  FolderGit2,
  LayoutGrid,
  List,
  Search,
  Star,
} from "lucide-react";
import { type AppStatus, type CatalogApp } from "@/data/apps";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function matches(app: CatalogApp, query: string) {
  if (!query) return true;
  const haystack = normalize(
    [app.name, app.tagline, app.description, app.category, ...app.topics].join(" "),
  );
  return haystack.includes(query);
}

const STATUS_LABELS: Record<AppStatus, string> = {
  termine: "Terminé",
  "en-developpement": "En développement",
  "en-pause": "En pause",
  abandonne: "Abandonné",
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function AppCatalog({ apps }: { apps: CatalogApp[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Toutes");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const categories = useMemo(
    () => ["Toutes", ...new Set(apps.map((app) => app.category))],
    [apps],
  );

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return apps
      .filter(
        (app) => (category === "Toutes" || app.category === category) && matches(app, q),
      )
      .sort((a, b) => a.name.localeCompare(b.name, "fr"));
  }, [apps, query, category]);

  const selected =
    results.find((app) => app.id === selectedId) ?? results[0] ?? null;

  const stats = useMemo(() => {
    const byCategory = categories
      .slice(1)
      .map((item) => ({
        name: item,
        count: apps.filter((app) => app.category === item).length,
      }))
      .sort((a, b) => b.count - a.count);
    return {
      total: apps.length,
      categories: byCategory,
      finished: apps.filter((app) => app.status === "termine").length,
      favorites: apps.filter((app) => app.favorite).length,
      languages: new Set(apps.map((app) => app.language).filter(Boolean)).size,
      latest: [...apps].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0],
    };
  }, [apps, categories]);

  const maxCategory = Math.max(1, ...stats.categories.map((item) => item.count));

  return (
    <>
      {/* Chiffres clés, comme un poste de contrôle */}
      <section className="kpi-grid" aria-label="Chiffres clés du portfolio">
        <article className="kpi-card kpi-card--hero">
          <span className="kpi-card__label">Projets</span>
          <strong className="kpi-card__value">{stats.total}</strong>
          <span className="kpi-card__hint">
            {stats.categories.length} catégories · {stats.languages} langages
          </span>
          <span className="kpi-card__bar" aria-hidden>
            <span style={{ width: "100%" }} />
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-card__label">Terminés</span>
          <strong className="kpi-card__value">{stats.finished}</strong>
          <span className="kpi-card__hint">
            sur {stats.total} projets
          </span>
          <span className="kpi-card__bar kpi-card__bar--yellow" aria-hidden>
            <span
              style={{
                width: `${stats.total ? Math.round((stats.finished / stats.total) * 100) : 0}%`,
              }}
            />
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-card__label">Favoris</span>
          <strong className="kpi-card__value">
            <Star aria-hidden className="kpi-card__star" />
            {stats.favorites}
          </strong>
          <span className="kpi-card__hint">projets mis en avant</span>
          <span className="kpi-card__bar" aria-hidden>
            <span
              style={{
                width: `${stats.total ? Math.max(4, Math.round((stats.favorites / stats.total) * 100)) : 0}%`,
              }}
            />
          </span>
        </article>

        <article className="kpi-card">
          <span className="kpi-card__label">Dernier mouvement</span>
          <strong className="kpi-card__value kpi-card__value--small">
            {stats.latest ? formatDate(stats.latest.updatedAt) : "—"}
          </strong>
          <span className="kpi-card__hint">
            {stats.latest ? stats.latest.name : "Aucun projet"}
          </span>
          <span className="kpi-card__live">
            <span aria-hidden /> Catalogue synchronisé avec GitHub
          </span>
        </article>
      </section>

      {/* Répartition par catégorie, cliquable pour filtrer */}
      <section className="card category-chart" aria-label="Répartition par catégorie">
        <div className="card__head">
          <h2 className="card__title">Répartition</h2>
          <span className="mono category-chart__total">{stats.total} projets</span>
        </div>
        <div className="category-chart__rows">
          {stats.categories.map((item) => (
            <button
              key={item.name}
              type="button"
              className="category-chart__row"
              data-on={category === item.name}
              onClick={() =>
                setCategory(category === item.name ? "Toutes" : item.name)
              }
              aria-pressed={category === item.name}
            >
              <span className="category-chart__name">{item.name}</span>
              <span className="category-chart__track" aria-hidden>
                <span style={{ width: `${(item.count / maxCategory) * 100}%` }} />
              </span>
              <span className="mono category-chart__count">{item.count}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="catalog-toolbar">
        <div className="search catalog-toolbar__search">
          <Search aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher un projet, un thème…"
            aria-label="Rechercher un projet"
          />
        </div>

        <div className="segmented" role="group" aria-label="Affichage">
          <button
            type="button"
            data-on={view === "grid"}
            onClick={() => setView("grid")}
            aria-pressed={view === "grid"}
          >
            <LayoutGrid size={13} aria-hidden /> Grille
          </button>
          <button
            type="button"
            data-on={view === "list"}
            onClick={() => setView("list")}
            aria-pressed={view === "list"}
          >
            <List size={13} aria-hidden /> Liste
          </button>
        </div>

        <span className="mono catalog-toolbar__count">
          {results.length.toString().padStart(2, "0")} / {apps.length}
        </span>
      </div>

      <div className="chip-row" style={{ marginBottom: 22 }}>
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className="chip"
            data-on={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
            {item !== "Toutes" ? (
              <span className="chip__count">
                {apps.filter((app) => app.category === item).length}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="card" style={{ padding: "48px 24px", textAlign: "center" }}>
          <p style={{ margin: 0, color: "var(--muted)" }}>
            Aucun projet ne correspond à « {query} ».
          </p>
        </div>
      ) : (
        <div className="portfolio-layout">
          <div className="portfolio-main">
            {view === "grid" ? (
              <div className="app-grid">
                {results.map((app, index) => (
                  <button
                    key={app.id}
                    type="button"
                    style={{ animationDelay: `${Math.min(index, 14) * 55}ms` }}
                    className="app-card app-card--button"
                    data-selected={selected?.id === app.id}
                    onClick={() => setSelectedId(app.id)}
                    aria-pressed={selected?.id === app.id}
                  >
                    <span className="app-card__media">
                      {app.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={app.image} alt="" loading="lazy" />
                      ) : (
                        <span className="app-card__fallback" aria-hidden>
                          {app.name.slice(0, 1)}
                        </span>
                      )}
                      <span className="app-card__status" data-status={app.status}>
                        {STATUS_LABELS[app.status]}
                      </span>
                    </span>
                    <span className="app-card__body">
                      <span className="app-card__cat">{app.category}</span>
                      <span className="app-card__name">{app.name}</span>
                      <span className="app-card__tagline">{app.tagline}</span>
                      <span className="app-card__foot">
                        <span className="mono">{app.year}</span>
                        {app.language ? (
                          <span className="app-card__lang">{app.language}</span>
                        ) : null}
                        <ArrowUpRight aria-hidden />
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="app-list">
                {results.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    className="app-row app-row--button"
                    data-selected={selected?.id === app.id}
                    onClick={() => setSelectedId(app.id)}
                    aria-pressed={selected?.id === app.id}
                  >
                    <span className="app-row__icon">
                      {app.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={app.image} alt="" loading="lazy" />
                      ) : (
                        app.name.slice(0, 1)
                      )}
                    </span>
                    <span style={{ minWidth: 0, textAlign: "left" }}>
                      <span style={{ display: "block", fontWeight: 600 }}>{app.name}</span>
                      <span
                        style={{
                          display: "block",
                          color: "var(--muted)",
                          fontSize: 12.5,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {app.tagline}
                      </span>
                    </span>
                    <span className="badge hide-mobile">{app.category}</span>
                    <span className="mono" style={{ color: "var(--muted-2)", fontSize: 11 }}>
                      {app.year}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Fiche de détail du projet sélectionné */}
          {selected ? (
            <aside key={selected.id} className="card project-detail" aria-label={`Fiche de ${selected.name}`}>
              <div className="project-detail__media">
                {selected.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selected.image} alt="" />
                ) : (
                  <div className="app-card__fallback" aria-hidden>
                    {selected.name.slice(0, 1)}
                  </div>
                )}
                <span className="app-card__status" data-status={selected.status}>
                  {STATUS_LABELS[selected.status]}
                </span>
              </div>

              <div className="project-detail__body">
                <span className="app-card__cat">{selected.category}</span>
                <h2 className="project-detail__name">{selected.name}</h2>
                <p className="project-detail__tagline">{selected.tagline}</p>
                {selected.description ? (
                  <p className="project-detail__desc">{selected.description}</p>
                ) : null}

                <dl className="project-detail__facts">
                  <div>
                    <dt>
                      <CalendarDays aria-hidden /> Année
                    </dt>
                    <dd>{selected.year}</dd>
                  </div>
                  <div>
                    <dt>
                      <Code2 aria-hidden /> Langage
                    </dt>
                    <dd>{selected.language ?? "—"}</dd>
                  </div>
                  <div>
                    <dt>
                      <FolderGit2 aria-hidden /> Mis à jour
                    </dt>
                    <dd>{formatDate(selected.updatedAt)}</dd>
                  </div>
                </dl>

                {selected.topics.length ? (
                  <div className="chip-row">
                    {selected.topics.map((topic) => (
                      <span key={topic} className="badge badge--soft">
                        {topic}
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="project-detail__actions">
                  <a
                    className="btn btn--primary"
                    href={selected.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ouvrir le projet <ArrowUpRight aria-hidden />
                  </a>
                  {selected.repo ? (
                    <a
                      className="btn"
                      href={selected.repo}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FolderGit2 aria-hidden /> GitHub
                    </a>
                  ) : null}
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      )}
    </>
  );
}

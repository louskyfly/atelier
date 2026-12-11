"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, LayoutGrid, List, Search } from "lucide-react";
import { type CatalogApp } from "@/data/apps";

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

export function AppCatalog({ apps }: { apps: CatalogApp[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Toutes");
  const [view, setView] = useState<"grid" | "list">("grid");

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

  return (
    <>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div className="search" style={{ flex: "1 1 260px", maxWidth: 360 }}>
          <Search aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une application, un thème…"
            aria-label="Rechercher une application"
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

        <span className="mono" style={{ marginLeft: "auto", color: "var(--muted)", fontSize: 12 }}>
          {results.length.toString().padStart(2, "0")} / {apps.length}
        </span>
      </div>

      <div className="chip-row" style={{ marginBottom: 26 }}>
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className="chip"
            data-on={category === item}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="card" style={{ padding: "48px 24px", textAlign: "center" }}>
          <p style={{ margin: 0, color: "var(--muted)" }}>
            Aucune application ne correspond à « {query} ».
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="app-grid">
          {results.map((app) => (
            <a
              key={app.id}
              className="app-card"
              href={app.url}
              target="_blank"
              rel="noreferrer"
            >
              <div className="app-card__media">
                {app.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={app.image} alt="" loading="lazy" />
                ) : (
                  <div className="app-card__fallback" aria-hidden>
                    {app.name.slice(0, 1)}
                  </div>
                )}
              </div>
              <div className="app-card__body">
                <span className="app-card__cat">{app.category}</span>
                <h2 className="app-card__name">{app.name}</h2>
                <p className="app-card__tagline">{app.tagline}</p>
                <div className="app-card__foot">
                  <span className="mono">{app.year}</span>
                  <ArrowUpRight aria-hidden />
                </div>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <div className="app-list">
          {results.map((app) => (
            <a
              key={app.id}
              className="app-row"
              href={app.url}
              target="_blank"
              rel="noreferrer"
            >
              <span className="app-row__icon">
                {app.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={app.image} alt="" loading="lazy" />
                ) : (
                  app.name.slice(0, 1)
                )}
              </span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: "block", fontWeight: 500 }}>{app.name}</span>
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
            </a>
          ))}
        </div>
      )}
    </>
  );
}

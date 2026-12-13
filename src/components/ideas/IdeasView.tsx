"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Lightbulb, Plus, Search, Star, Trash2 } from "lucide-react";
import {
  createIdea,
  deleteIdea,
  ensureSeed,
  IDEA_CATEGORIES,
  listIdeas,
  saveIdea,
  type IdeaRecord,
} from "@/lib/local/store";

/** Inspirations : liens, images et idées à garder sous la main. */
export function IdeasView() {
  const [ideas, setIdeas] = useState<IdeaRecord[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Toutes");
  const [ready, setReady] = useState(false);

  async function refresh() {
    setIdeas(
      (await listIdeas()).sort(
        (a, b) =>
          Number(b.favorite) - Number(a.favorite) ||
          b.updated_at.localeCompare(a.updated_at),
      ),
    );
  }

  useEffect(() => {
    (async () => {
      await ensureSeed();
      await refresh();
    })()
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ideas.filter((idea) => {
      if (category !== "Toutes" && idea.category !== category) return false;
      if (!needle) return true;
      return [idea.title, idea.description, idea.url, idea.tags.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [ideas, query, category]);

  async function update(next: IdeaRecord) {
    setIdeas((current) => current.map((row) => (row.id === next.id ? next : row)));
    await saveIdea(next);
  }

  async function add() {
    await createIdea();
    await refresh();
  }

  return (
    <>
      <div className="prompt-toolbar">
        <label className="search">
          <Search aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Chercher une inspiration…"
            aria-label="Chercher une inspiration"
          />
        </label>
        <button className="btn btn--primary" type="button" onClick={add}>
          <Plus aria-hidden />
          Nouvelle inspiration
        </button>
      </div>

      <div className="chip-row" style={{ marginBottom: 16 }} aria-label="Catégories">
        {["Toutes", ...IDEA_CATEGORIES].map((item) => (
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

      {!ready ? null : filtered.length === 0 ? (
        <div className="empty-state">
          <Lightbulb aria-hidden />
          <p>
            {ideas.length
              ? "Rien pour cette recherche ou cette catégorie."
              : "Aucune inspiration pour l’instant. Ajoute un lien, une image ou une idée qui te plaît."}
          </p>
        </div>
      ) : (
        <div className="prompt-grid">
          {filtered.map((idea) => (
            <article key={idea.id} className="prompt-card idea-card">
              {idea.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="idea-card__image" src={idea.image} alt="" loading="lazy" />
              ) : null}
              <div className="prompt-card__top">
                <span className="badge badge--soft">{idea.category}</span>
                <button
                  type="button"
                  className="icon-button"
                  data-on={idea.favorite}
                  aria-label={idea.favorite ? "Retirer des favoris" : "Mettre en favori"}
                  onClick={() => update({ ...idea, favorite: !idea.favorite })}
                >
                  <Star aria-hidden fill={idea.favorite ? "currentColor" : "none"} />
                </button>
              </div>
              <input
                className="editor-title"
                value={idea.title}
                placeholder="Titre"
                aria-label="Titre de l’inspiration"
                onChange={(event) => update({ ...idea, title: event.target.value })}
              />
              <textarea
                className="editor-body"
                value={idea.description}
                placeholder="Pourquoi ça t’inspire, ce que tu veux reprendre…"
                aria-label="Description"
                rows={4}
                onChange={(event) => update({ ...idea, description: event.target.value })}
              />
              <input
                className="input"
                value={idea.url}
                placeholder="Lien (https://…)"
                aria-label="Lien"
                inputMode="url"
                onChange={(event) => update({ ...idea, url: event.target.value })}
              />
              <input
                className="input"
                value={idea.image}
                placeholder="Adresse d’une image (https://…)"
                aria-label="Adresse d’une image"
                inputMode="url"
                onChange={(event) => update({ ...idea, image: event.target.value })}
              />
              <div className="idea-card__row">
                <select
                  className="input"
                  value={idea.category}
                  aria-label="Catégorie"
                  onChange={(event) => update({ ...idea, category: event.target.value })}
                >
                  {IDEA_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  value={idea.tags.join(", ")}
                  placeholder="Étiquettes, séparées par des virgules"
                  aria-label="Étiquettes"
                  onChange={(event) =>
                    update({
                      ...idea,
                      tags: event.target.value
                        .split(",")
                        .map((tag) => tag.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
              <div className="prompt-card__foot">
                {idea.url.startsWith("http") ? (
                  <a className="btn btn--small" href={idea.url} target="_blank" rel="noreferrer">
                    Ouvrir
                    <ArrowUpRight aria-hidden />
                  </a>
                ) : (
                  <span className="mono">Sans lien</span>
                )}
                <button
                  type="button"
                  className="btn btn--small"
                  onClick={async () => {
                    await deleteIdea(idea.id);
                    await refresh();
                  }}
                >
                  <Trash2 aria-hidden />
                  Supprimer
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

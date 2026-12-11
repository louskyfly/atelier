"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Plus, Search, Star } from "lucide-react";
import { PROMPT_CATEGORIES, formatDate, type PromptRecord } from "@/lib/prompts";
import { createPrompt, listPrompts, savePrompt } from "@/lib/local/store";
import { PromptEditor } from "./PromptEditor";

type Filter = "all" | "favorites" | string;

export function PromptLibrary() {
  const [prompts, setPrompts] = useState<PromptRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function refresh() {
    setPrompts(await listPrompts());
  }

  useEffect(() => {
    refresh()
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: prompts.length, favorites: 0 };
    for (const prompt of prompts) {
      if (prompt.favorite) result.favorites += 1;
      result[prompt.category] = (result[prompt.category] ?? 0) + 1;
    }
    return result;
  }, [prompts]);

  const visible = useMemo(() => {
    const q = query
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

    return prompts
      .filter((prompt) => {
        if (filter === "favorites" && !prompt.favorite) return false;
        if (filter !== "all" && filter !== "favorites" && prompt.category !== filter) return false;
        if (!q) return true;
        const haystack = `${prompt.title} ${prompt.description} ${prompt.body} ${prompt.tags.join(" ")}`
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }, [prompts, query, filter]);

  async function create() {
    const prompt = await createPrompt();
    await refresh();
    setEditing(prompt.id);
  }

  async function copy(prompt: PromptRecord) {
    await navigator.clipboard.writeText(prompt.body);
    setCopied(prompt.id);
    window.setTimeout(() => setCopied((current) => (current === prompt.id ? null : current)), 1600);
  }

  const current = editing ? prompts.find((prompt) => prompt.id === editing) ?? null : null;

  if (current) {
    return (
      <PromptEditor
        prompt={current}
        onClose={() => {
          setEditing(null);
          refresh().catch(() => {});
        }}
        onChanged={refresh}
        onDeleted={async () => {
          setEditing(null);
          await refresh();
        }}
      />
    );
  }

  return (
    <>
      <div className="prompt-toolbar">
        <div className="search" style={{ flex: "1 1 280px", maxWidth: 420 }}>
          <Search aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Chercher dans les titres et le contenu…"
            aria-label="Rechercher un prompt"
          />
        </div>
        <button className="btn btn--primary" type="button" onClick={create}>
          <Plus aria-hidden />
          Nouveau prompt
        </button>
      </div>

      <div className="chip-row prompt-filters">
        <button type="button" className="chip" data-on={filter === "all"} onClick={() => setFilter("all")}>
          Tous <span className="chip__count">{counts.all ?? 0}</span>
        </button>
        <button
          type="button"
          className="chip"
          data-on={filter === "favorites"}
          onClick={() => setFilter("favorites")}
        >
          Favoris <span className="chip__count">{counts.favorites ?? 0}</span>
        </button>
        {PROMPT_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className="chip"
            data-on={filter === category}
            onClick={() => setFilter(category)}
          >
            {category}
            {counts[category] ? <span className="chip__count">{counts[category]}</span> : null}
          </button>
        ))}
      </div>

      {!ready ? null : visible.length === 0 ? (
        <div className="empty-state">
          <p>
            {prompts.length === 0
              ? "Aucun prompt pour l’instant. Crée le premier : il est enregistré dans ce navigateur."
              : "Aucun prompt ne correspond à ce filtre."}
          </p>
        </div>
      ) : (
        <div className="prompt-grid">
          {visible.map((prompt) => (
            <article key={prompt.id} className="prompt-card">
              <div className="prompt-card__top">
                <span className="prompt-card__cat">{prompt.category}</span>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={prompt.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                  aria-pressed={prompt.favorite}
                  data-on={prompt.favorite}
                  onClick={async () => {
                    await savePrompt(prompt.id, { favorite: !prompt.favorite });
                    await refresh();
                  }}
                >
                  <Star aria-hidden />
                </button>
              </div>

              <button type="button" className="prompt-card__link" onClick={() => setEditing(prompt.id)}>
                <h2>{prompt.title}</h2>
                {prompt.description ? <p>{prompt.description}</p> : null}
                {prompt.body ? <pre className="prompt-card__body">{prompt.body.slice(0, 180)}</pre> : null}
              </button>

              <div className="prompt-card__foot">
                <span className="mono">{formatDate(prompt.updated_at)}</span>
                <button type="button" className="btn btn--small" onClick={() => copy(prompt)} disabled={!prompt.body}>
                  <Copy aria-hidden />
                  {copied === prompt.id ? "Copié" : "Copier"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

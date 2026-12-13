"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Plus, Search, Trash2, Upload } from "lucide-react";
import { parseNocturneExport } from "@/lib/local/nocturne";
import { putMany } from "@/lib/local/db";
import {
  createNotebook,
  deleteNotebook,
  ensureSeed,
  listNotebooks,
  saveNotebook,
  type NotebookRecord,
} from "@/lib/local/store";
import { scheduleSync } from "@/lib/supabase/sync";

const COLORS = ["#c9a379", "#86ab8b", "#7d9bb3", "#cf7f5f", "#b39ddb", "#d8ad67"];

/** Carnets : plusieurs pages par carnet, enregistrés tout seuls et synchronisés. */
export function NotebooksView() {
  const [notebooks, setNotebooks] = useState<NotebookRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pageId, setPageId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);

  async function refresh(keep?: string) {
    const rows = (await listNotebooks()).sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at),
    );
    setNotebooks(rows);
    const next = rows.find((row) => row.id === (keep ?? selectedId)) ?? rows[0] ?? null;
    setSelectedId(next?.id ?? null);
    setPageId((current) =>
      next?.pages.some((page) => page.id === current) ? current : (next?.pages[0]?.id ?? null),
    );
  }

  useEffect(() => {
    (async () => {
      await ensureSeed();
      await refresh();
    })()
      .catch(() => {})
      .finally(() => setReady(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return notebooks;
    return notebooks.filter(
      (notebook) =>
        notebook.title.toLowerCase().includes(needle) ||
        notebook.pages.some(
          (page) =>
            page.title.toLowerCase().includes(needle) ||
            page.body.toLowerCase().includes(needle),
        ),
    );
  }, [notebooks, query]);

  const selected = notebooks.find((notebook) => notebook.id === selectedId) ?? null;
  const page = selected?.pages.find((item) => item.id === pageId) ?? selected?.pages[0] ?? null;

  async function update(next: NotebookRecord) {
    setNotebooks((current) =>
      current.map((row) => (row.id === next.id ? next : row)),
    );
    await saveNotebook(next);
  }

  async function add() {
    const notebook = await createNotebook();
    await refresh(notebook.id);
  }

  async function importNocturne(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    if (!chosen) return;
    try {
      const payload = JSON.parse(await chosen.text());
      const { notebooks: imported, ideas } = parseNocturneExport(payload);
      if (!imported.length && !ideas.length) {
        setMessage(
          "Aucun carnet reconnu dans ce fichier. Dans Nocturne, exporte la sauvegarde des carnets (Bibliothèque → sauvegarde), puis réessaie ici.",
        );
        return;
      }
      if (imported.length) await putMany("notebooks", imported);
      if (ideas.length) await putMany("ideas", ideas);
      scheduleSync();
      await refresh(imported[0]?.id);
      setMessage(
        `Import Nocturne terminé : ${imported.length} carnet(s) et ${ideas.length} inspiration(s) ajoutés. Vérifie-les ici, Nocturne n'a pas été touché.`,
      );
    } catch (caught) {
      setMessage(`Import impossible : ${(caught as Error).message}`);
    } finally {
      if (file.current) file.current.value = "";
    }
  }

  return (
    <>
      <div className="prompt-toolbar">
        <label className="search">
          <Search aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Chercher dans les carnets…"
            aria-label="Chercher dans les carnets"
          />
        </label>
        <div className="button-row">
          <button className="btn" type="button" onClick={() => file.current?.click()}>
            <Upload aria-hidden />
            Importer depuis Nocturne
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json"
            hidden
            onChange={importNocturne}
          />
          <button className="btn btn--primary" type="button" onClick={add}>
            <Plus aria-hidden />
            Nouveau carnet
          </button>
        </div>
      </div>

      {message ? <p className="settings-note">{message}</p> : null}

      {!ready ? null : notebooks.length === 0 ? (
        <div className="empty-state">
          <BookOpen aria-hidden />
          <p>
            Aucun carnet pour l’instant. Crée le premier, ou importe la sauvegarde
            de tes carnets Nocturne : ouvre Nocturne sur ton iPad, Bibliothèque →
            sauvegarde, puis « Importer depuis Nocturne » ici.
          </p>
        </div>
      ) : (
        <div className="notebook-layout">
          <div className="notebook-list" role="list">
            {filtered.map((notebook) => (
              <button
                key={notebook.id}
                type="button"
                className="notebook-item"
                data-active={notebook.id === selectedId}
                onClick={() => {
                  setSelectedId(notebook.id);
                  setPageId(notebook.pages[0]?.id ?? null);
                }}
              >
                <span
                  className="notebook-item__dot"
                  style={{ background: notebook.color }}
                  aria-hidden
                />
                <span>
                  <strong>{notebook.title || "Sans titre"}</strong>
                  <small>
                    {notebook.pages.length} page(s) ·{" "}
                    {new Intl.DateTimeFormat("fr-FR", {
                      day: "2-digit",
                      month: "short",
                    }).format(new Date(notebook.updated_at))}
                  </small>
                </span>
              </button>
            ))}
            {filtered.length === 0 ? <p className="settings-note">Rien pour cette recherche.</p> : null}
          </div>

          {selected && page ? (
            <article className="card notebook-editor">
              {selected.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="notebook-cover" src={selected.cover} alt="" />
              ) : null}
              <input
                className="editor-title"
                value={selected.title}
                placeholder="Titre du carnet"
                aria-label="Titre du carnet"
                onChange={(event) => update({ ...selected, title: event.target.value })}
              />

              <div className="chip-row" aria-label="Couleur du carnet">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className="color-dot"
                    data-on={selected.color === color}
                    style={{ background: color }}
                    aria-label={`Couleur ${color}`}
                    onClick={() => update({ ...selected, color })}
                  />
                ))}
              </div>

              <div className="chip-row" aria-label="Pages du carnet">
                {selected.pages.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className="chip"
                    data-on={item.id === page.id}
                    onClick={() => setPageId(item.id)}
                  >
                    {item.title || `Page ${index + 1}`}
                  </button>
                ))}
                <button
                  type="button"
                  className="chip"
                  onClick={async () => {
                    const newPage = {
                      id: `page-${Date.now().toString(36)}`,
                      title: `Page ${selected.pages.length + 1}`,
                      body: "",
                    };
                    await update({ ...selected, pages: [...selected.pages, newPage] });
                    setPageId(newPage.id);
                  }}
                >
                  <Plus aria-hidden /> Page
                </button>
              </div>

              <input
                className="editor-title notebook-page-title"
                value={page.title}
                placeholder="Titre de la page"
                aria-label="Titre de la page"
                onChange={(event) =>
                  update({
                    ...selected,
                    pages: selected.pages.map((item) =>
                      item.id === page.id ? { ...item, title: event.target.value } : item,
                    ),
                  })
                }
              />
              <textarea
                className="editor-body notebook-page-body"
                value={page.body}
                placeholder="Écris ta page… Elle s’enregistre toute seule et se synchronise si Supabase est branché."
                aria-label="Contenu de la page"
                rows={14}
                onChange={(event) =>
                  update({
                    ...selected,
                    pages: selected.pages.map((item) =>
                      item.id === page.id ? { ...item, body: event.target.value } : item,
                    ),
                  })
                }
              />

              <div className="prompt-card__foot">
                <span className="mono">
                  {page.body.trim() ? page.body.trim().split(/\s+/).length : 0} mot(s)
                </span>
                <div className="button-row">
                  {selected.pages.length > 1 ? (
                    <button
                      type="button"
                      className="btn btn--small"
                      onClick={async () => {
                        const pages = selected.pages.filter((item) => item.id !== page.id);
                        await update({ ...selected, pages });
                        setPageId(pages[0]?.id ?? null);
                      }}
                    >
                      <Trash2 aria-hidden />
                      Supprimer la page
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn--small btn--danger"
                    onClick={async () => {
                      await deleteNotebook(selected.id);
                      await refresh();
                    }}
                  >
                    <Trash2 aria-hidden />
                    Supprimer le carnet
                  </button>
                </div>
              </div>
            </article>
          ) : null}
        </div>
      )}
    </>
  );
}

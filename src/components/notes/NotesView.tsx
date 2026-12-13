"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  createNote,
  deleteNote,
  ensureSeed,
  listNotes,
  saveNote,
  type NoteRecord,
} from "@/lib/local/store";

/** Notes rapides, stockées dans Lumen, synchronisées si Supabase est branché. */
export function NotesView() {
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [ready, setReady] = useState(false);

  async function refresh() {
    setNotes(
      (await listNotes()).sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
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

  async function add() {
    await createNote();
    await refresh();
  }

  async function edit(note: NoteRecord, patch: Partial<NoteRecord>) {
    const next = { ...note, ...patch, updated_at: new Date().toISOString() };
    setNotes((current) => current.map((n) => (n.id === note.id ? next : n)));
    await saveNote(next);
  }

  return (
    <>
      <div className="prompt-toolbar">
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 13.5 }}>
          Tes notes s'enregistrent toutes seules. Branche Supabase dans les
          Réglages pour les retrouver sur ton iPad et ton PC.
        </p>
        <button className="btn btn--primary" type="button" onClick={add}>
          <Plus aria-hidden />
          Nouvelle note
        </button>
      </div>

      {!ready ? null : notes.length === 0 ? (
        <div className="empty-state">
          <p>Aucune note pour l’instant. Crée la première, elle s’enregistre toute seule.</p>
        </div>
      ) : (
        <div className="prompt-grid">
          {notes.map((note) => (
            <article key={note.id} className="prompt-card">
              <input
                className="editor-title"
                value={note.title}
                placeholder="Titre de la note"
                aria-label="Titre de la note"
                onChange={(event) => edit(note, { title: event.target.value })}
              />
              <textarea
                className="editor-body"
                value={note.body}
                placeholder="Écris ta note…"
                aria-label="Contenu de la note"
                rows={6}
                onChange={(event) => edit(note, { body: event.target.value })}
              />
              <div className="prompt-card__foot">
                <span className="mono">
                  {new Intl.DateTimeFormat("fr-FR", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(new Date(note.updated_at))}
                </span>
                <button
                  type="button"
                  className="btn btn--small"
                  onClick={async () => {
                    await deleteNote(note.id);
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

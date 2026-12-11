"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Copy, Download, Save, Trash2 } from "lucide-react";
import { PROMPT_CATEGORIES, formatDateTime, type PromptRecord } from "@/lib/prompts";
import { deletePrompt, duplicatePrompt, listApps, savePrompt } from "@/lib/local/store";

type Props = {
  prompt: PromptRecord;
  onClose: () => void;
  onChanged: () => Promise<void> | void;
  onDeleted: () => Promise<void> | void;
};

type FormState = {
  title: string;
  description: string;
  body: string;
  category: string;
  tags: string;
};

function toForm(prompt: PromptRecord): FormState {
  return {
    title: prompt.title,
    description: prompt.description,
    body: prompt.body,
    category: prompt.category,
    tags: prompt.tags.join(", "),
  };
}

export function PromptEditor({ prompt, onClose, onChanged, onDeleted }: Props) {
  const [form, setForm] = useState<FormState>(() => toForm(prompt));
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [savedAt, setSavedAt] = useState<string | null>(prompt.updated_at);
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [apps, setApps] = useState<{ id: string; name: string }[]>([]);
  const [projectAppId, setProjectAppId] = useState<string | null>(prompt.project_app_id);
  const latest = useRef(form);
  latest.current = form;
  const first = useRef(true);

  useEffect(() => {
    listApps()
      .then((rows) => setApps(rows.map((app) => ({ id: app.id, name: app.name })).sort((a, b) => a.name.localeCompare(b.name, "fr"))))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }

    const timer = window.setTimeout(async () => {
      setStatus("saving");
      try {
        const saved = await savePrompt(prompt.id, {
          title: latest.current.title.trim() || "Sans titre",
          description: latest.current.description,
          body: latest.current.body,
          category: latest.current.category,
          tags: latest.current.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          project_app_id: projectAppId,
        });
        if (saved) setSavedAt(saved.updated_at);
        setStatus("saved");
        await onChanged();
      } catch {
        setStatus("error");
      }
    }, 600);

    return () => window.clearTimeout(timer);
  }, [form, projectAppId, prompt.id, onChanged]);

  const stamp = savedAt ? `Enregistré ${formatDateTime(savedAt)}` : "Brouillon";

  function download(kind: "md" | "txt") {
    const title = form.title.trim() || "sans-titre";
    const content =
      kind === "md"
        ? `# ${title}\n\n${form.description ? form.description + "\n\n" : ""}${form.body}\n`
        : `${title}\n\n${form.description ? form.description + "\n\n" : ""}${form.body}\n`;
    const blob = new Blob([content], { type: kind === "md" ? "text/markdown" : "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${kind === "md" ? "md" : "txt"}`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page page--editor">
      <div className="editor-top">
        <button className="back-link" type="button" onClick={onClose}>
          <ArrowLeft aria-hidden />
          Bibliothèque
        </button>
        <span className="editor-status" data-state={status}>
          <Save aria-hidden />
          {status === "saving" ? "Enregistrement…" : status === "error" ? "Échec" : stamp}
        </span>
      </div>

      <div className="editor-grid">
        <section className="editor-main">
          <input
            className="editor-title"
            value={form.title}
            placeholder="Sans titre"
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            aria-label="Titre du prompt"
          />
          <input
            className="editor-desc"
            value={form.description}
            placeholder="À quoi sert ce prompt, en une phrase."
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            aria-label="Description"
          />
          <textarea
            className="editor-body"
            value={form.body}
            placeholder="Le texte du prompt…"
            onChange={(event) => setForm({ ...form, body: event.target.value })}
            aria-label="Contenu du prompt"
            spellCheck={false}
          />
        </section>

        <aside className="editor-side">
          <div className="side-block">
            <span className="eyebrow">Classement</span>
            <label className="field">
              <span>Catégorie</span>
              <select
                className="input"
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                {PROMPT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Étiquettes</span>
              <input
                className="input"
                value={form.tags}
                placeholder="design, ipad"
                onChange={(event) => setForm({ ...form, tags: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Application liée</span>
              <select
                className="input"
                value={projectAppId ?? ""}
                onChange={(event) => setProjectAppId(event.target.value || null)}
              >
                <option value="">Aucune</option>
                {apps.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="side-block side-actions">
            <button
              className="btn"
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(form.body);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              }}
              disabled={!form.body}
            >
              <Copy aria-hidden />
              {copied ? "Copié" : "Copier le prompt"}
            </button>

            <div className="button-row">
              <button className="btn btn--small" type="button" onClick={() => download("md")}>
                <Download aria-hidden />
                .md
              </button>
              <button className="btn btn--small" type="button" onClick={() => download("txt")}>
                <Download aria-hidden />
                .txt
              </button>
            </div>

            <div className="button-row">
              <button
                className="btn btn--small"
                type="button"
                onClick={async () => {
                  const copy = await duplicatePrompt(prompt.id);
                  if (copy) {
                    await onChanged();
                    onClose();
                  }
                }}
              >
                Dupliquer
              </button>
              <button className="btn btn--small btn--danger" type="button" onClick={() => setConfirming(true)}>
                <Trash2 aria-hidden />
                Supprimer
              </button>
            </div>

            {confirming ? (
              <div className="confirm-box">
                <p>Supprimer ce prompt ? Cette action ne peut pas être annulée.</p>
                <div className="button-row">
                  <button
                    className="btn btn--small btn--danger"
                    type="button"
                    onClick={async () => {
                      await deletePrompt(prompt.id);
                      await onDeleted();
                    }}
                  >
                    Oui, supprimer
                  </button>
                  <button className="btn btn--small" type="button" onClick={() => setConfirming(false)}>
                    Annuler
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="side-block">
            <p className="side-empty">
              Les modifications sont enregistrées dans ce navigateur au fil de la frappe.
              L’export <strong>.md</strong> sert de sauvegarde si tu vides les données du site.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

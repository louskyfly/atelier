"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowLeft,
  Copy,
  Download,
  History,
  Save,
  Trash2,
} from "lucide-react";
import {
  deletePrompt,
  duplicatePrompt,
  restoreVersion,
  savePrompt,
  saveVersion,
} from "@/lib/actions/prompts";
import {
  PROMPT_CATEGORIES,
  formatDateTime,
  type PromptRecord,
  type PromptVersion,
} from "@/lib/prompts";

type Props = {
  prompt: PromptRecord;
  versions: PromptVersion[];
  apps: { id: string; name: string }[];
};

type FormState = {
  title: string;
  description: string;
  body: string;
  category: string;
  tags: string;
  projectAppId: string | null;
};

function toForm(prompt: PromptRecord): FormState {
  return {
    title: prompt.title,
    description: prompt.description,
    body: prompt.body,
    category: prompt.category,
    tags: prompt.tags.join(", "),
    projectAppId: prompt.project_app_id,
  };
}

export function PromptEditor({ prompt, versions, apps }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => toForm(prompt));
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const initial = useRef(true);
  const latest = useRef(form);
  latest.current = form;

  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }

    const timer = window.setTimeout(async () => {
      setStatus("saving");
      setError(null);
      try {
        const result = await savePrompt(prompt.id, {
          title: latest.current.title.trim() || "Sans titre",
          description: latest.current.description,
          body: latest.current.body,
          category: latest.current.category as (typeof PROMPT_CATEGORIES)[number],
          tags: latest.current.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          projectAppId: latest.current.projectAppId,
        });
        setStatus("saved");
        setSavedAt(result.savedAt);
      } catch (caught) {
        setStatus("error");
        setError((caught as Error).message);
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [form, prompt.id]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function copy() {
    await navigator.clipboard.writeText(form.body);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function download(extension: "md" | "txt") {
    const name = form.title.trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "prompt";
    const content =
      extension === "md"
        ? [`# ${form.title}`, form.description, "```text", form.body, "```"].filter(Boolean).join("\n\n")
        : `${form.title}\n\n${form.description}\n\n${form.body}`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name}.${extension}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  function remove() {
    startTransition(async () => {
      await deletePrompt(prompt.id);
      router.push("/prompts");
    });
  }

  function duplicate() {
    startTransition(async () => {
      const id = await duplicatePrompt(prompt.id);
      router.push(`/prompts/${id}`);
    });
  }

  function snapshot() {
    startTransition(async () => {
      await saveVersion(prompt.id, "");
      router.refresh();
    });
  }

  function restore(versionId: string, body: string) {
    startTransition(async () => {
      await restoreVersion(prompt.id, versionId);
      setForm((current) => ({ ...current, body }));
      router.refresh();
    });
  }

  return (
    <main className="page page--editor">
      <div className="editor-top">
        <Link className="back-link" href="/prompts">
          <ArrowLeft aria-hidden />
          Prompts
        </Link>
        <span className="editor-status" data-state={status}>
          {status === "saving"
            ? "Enregistrement…"
            : status === "saved" && savedAt
              ? `Enregistré à ${new Date(savedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`
              : status === "error"
                ? "Erreur d’enregistrement"
                : "Modifications enregistrées automatiquement"}
        </span>
      </div>

      <div className="editor-grid">
        <section className="editor-main">
          <input
            className="editor-title"
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="Titre du prompt"
            aria-label="Titre du prompt"
          />
          <input
            className="editor-desc"
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder="Une phrase pour te rappeler à quoi il sert"
            aria-label="Description"
          />

          <textarea
            className="editor-body"
            value={form.body}
            onChange={(event) => update("body", event.target.value)}
            placeholder="Colle ou écris ton prompt ici. Markdown, retours à la ligne et code sont conservés tels quels."
            aria-label="Contenu du prompt"
            spellCheck={false}
          />

          {error ? <p className="auth-error">{error}</p> : null}
        </section>

        <aside className="editor-side">
          <div className="side-block">
            <span className="eyebrow">Classement</span>
            <label className="field">
              <span>Catégorie</span>
              <select
                value={form.category}
                onChange={(event) => update("category", event.target.value)}
                className="input"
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
                value={form.tags}
                onChange={(event) => update("tags", event.target.value)}
                placeholder="iPad, OpenCode, design"
                className="input"
              />
            </label>

            <label className="field">
              <span>Projet associé</span>
              <select
                value={form.projectAppId ?? ""}
                onChange={(event) => update("projectAppId", event.target.value || null)}
                className="input"
              >
                <option value="">Aucun</option>
                {apps.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="side-block side-actions">
            <button className="btn" type="button" onClick={copy} disabled={!form.body}>
              <Copy aria-hidden />
              {copied ? "Copié" : "Copier le prompt"}
            </button>
            <div className="button-row">
              <button className="btn btn--small" type="button" onClick={() => download("md")}>
                <Download aria-hidden /> Markdown
              </button>
              <button className="btn btn--small" type="button" onClick={() => download("txt")}>
                <Download aria-hidden /> TXT
              </button>
            </div>
            <div className="button-row">
              <button className="btn btn--small" type="button" onClick={duplicate} disabled={pending}>
                Dupliquer
              </button>
              <button
                className="btn btn--small btn--danger"
                type="button"
                onClick={() => setConfirming(true)}
                disabled={pending}
              >
                <Trash2 aria-hidden /> Supprimer
              </button>
            </div>
            {confirming ? (
              <div className="confirm-box">
                <p>Supprimer ce prompt ? Il restera restaurable côté base.</p>
                <div className="button-row">
                  <button className="btn btn--small btn--danger" type="button" onClick={remove}>
                    Confirmer
                  </button>
                  <button className="btn btn--small" type="button" onClick={() => setConfirming(false)}>
                    Annuler
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="side-block">
            <div className="side-head">
              <span className="eyebrow">Versions</span>
              <button className="btn btn--small" type="button" onClick={snapshot} disabled={pending}>
                <Save aria-hidden /> Figer
              </button>
            </div>
            {versions.length === 0 ? (
              <p className="side-empty">Aucune version figée. Les sauvegardes automatiques créent un point toutes les cinq minutes.</p>
            ) : (
              <ul className="version-list">
                {versions.map((version) => (
                  <li key={version.id}>
                    <div>
                      <span className="mono">{formatDateTime(version.created_at)}</span>
                      <span className="version-label">{version.label ?? "Version"}</span>
                    </div>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => restore(version.id, version.body)}
                      disabled={pending}
                    >
                      <History aria-hidden /> Restaurer
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}

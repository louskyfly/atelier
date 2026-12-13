"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import {
  ensureSeed,
  exportAll,
  importAll,
  listApps,
  listPrompts,
  resetAll,
  storageUsage,
} from "@/lib/local/store";
import { SyncSettings } from "./SyncSettings";

function mo(value: number) {
  if (!value) return "0 Mo";
  return `${(value / 1024 / 1024).toFixed(value > 50 * 1024 * 1024 ? 0 : 1)} Mo`;
}

export function SettingsView() {
  const [apps, setApps] = useState(0);
  const [prompts, setPrompts] = useState(0);
  const [usage, setUsage] = useState<{ usage: number; quota: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  async function load() {
    await ensureSeed();
    const [appsRows, promptRows, estimate] = await Promise.all([
      listApps(),
      listPrompts(),
      storageUsage(),
    ]);
    setApps(appsRows.length);
    setPrompts(promptRows.length);
    setUsage(estimate);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function download() {
    const payload = await exportAll();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lumen-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Sauvegarde téléchargée.");
  }

  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    if (!chosen) return;
    try {
      const payload = JSON.parse(await chosen.text());
      await importAll(payload);
      await load();
      setMessage(`Importé : ${payload.apps?.length ?? 0} applications, ${payload.prompts?.length ?? 0} prompts.`);
    } catch (caught) {
      setMessage(`Import impossible : ${(caught as Error).message}`);
    } finally {
      if (file.current) file.current.value = "";
    }
  }

  return (
    <div className="settings">
      <div className="settings-row">
        <div>
          <h2>Données</h2>
        </div>
        <p>Applications, prompts et notes vivent dans ce navigateur, et se synchronisent entre tes appareils quand Supabase est branché ci-dessous.</p>
        <span className="badge">{apps} apps · {prompts} prompts</span>
      </div>

      <div className="settings-row">
        <div>
          <h2>Espace</h2>
        </div>
        <p>Ce qui est occupé, images comprises quand les carnets seront importés.</p>
        <span className="badge">{usage ? `${mo(usage.usage)} / ${mo(usage.quota)}` : "—"}</span>
      </div>

      <div className="settings-row">
        <div>
          <h2>Sauvegarde</h2>
        </div>
        <p>Un fichier JSON unique, à garder ailleurs. Il contient tout.</p>
        <div className="button-row">
          <button className="btn btn--small" type="button" onClick={download}>
            <Download aria-hidden />
            Exporter
          </button>
          <button className="btn btn--small" type="button" onClick={() => file.current?.click()}>
            <Upload aria-hidden />
            Importer
          </button>
          <input ref={file} type="file" accept="application/json" hidden onChange={upload} />
        </div>
      </div>

      <div className="settings-row">
        <div>
          <h2>Remise à zéro</h2>
        </div>
        <p>Efface applications, prompts et notes de ce navigateur. Irréversible.</p>
        {confirming ? (
          <div className="button-row">
            <button
              className="btn btn--small btn--danger"
              type="button"
              onClick={async () => {
                await resetAll();
                await load();
                setConfirming(false);
                setMessage("Données effacées. Le catalogue Nocturne sera réinstallé au prochain chargement.");
              }}
            >
              Confirmer
            </button>
            <button className="btn btn--small" type="button" onClick={() => setConfirming(false)}>
              Annuler
            </button>
          </div>
        ) : (
          <button className="btn btn--small btn--danger" type="button" onClick={() => setConfirming(true)}>
            <RotateCcw aria-hidden />
            Effacer
          </button>
        )}
      </div>

      <SyncSettings />

      {message ? <p className="settings-note">{message}</p> : null}
      <p className="settings-note">Lumen · version 1.1 · local + synchro Supabase</p>
    </div>
  );
}

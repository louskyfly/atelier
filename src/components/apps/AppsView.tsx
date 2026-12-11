"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { AppCatalog } from "@/components/apps/AppCatalog";
import { APPS, type CatalogApp } from "@/data/apps";
import { syncGitHub } from "@/lib/local/github";
import { ensureSeed, listApps } from "@/lib/local/store";

export function AppsView() {
  const [apps, setApps] = useState<CatalogApp[]>(APPS);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const rows = await listApps();
    if (rows.length) setApps(rows);
    setReady(true);
  }, []);

  useEffect(() => {
    let alive = true;

    (async () => {
      await ensureSeed();
      if (!alive) return;
      await load();
      try {
        const result = await syncGitHub();
        if (!alive) return;
        if (result.added || result.updated) await load();
      } catch {
        /* hors ligne : le catalogue local suffit */
      }
    })().catch(() => setReady(true));

    return () => {
      alive = false;
    };
  }, [load]);

  async function refresh() {
    setBusy(true);
    setMessage(null);
    try {
      const result = await syncGitHub();
      await load();
      setMessage(
        result.skipped
          ? "Catalogue déjà à jour (moins de dix minutes)."
          : `${result.added} ajout(s), ${result.updated} mise(s) à jour depuis GitHub.`,
      );
    } catch (caught) {
      setMessage((caught as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AppCatalog apps={apps} />

      <div className="catalog-foot">
        <button className="btn btn--small" type="button" onClick={refresh} disabled={busy || !ready}>
          <RefreshCw aria-hidden />
          {busy ? "Lecture de GitHub…" : "Actualiser depuis GitHub"}
        </button>
        <span className="mono catalog-foot__note">
          {message ?? "Les dépôts publics du compte louskyfly entrent seuls dans le catalogue."}
        </span>
      </div>
    </>
  );
}

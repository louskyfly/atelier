"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw, UserPlus } from "lucide-react";
import {
  clearSupabaseConfig,
  getSupabase,
  readSupabaseConfig,
  saveSupabaseConfig,
} from "@/lib/supabase/client";
import { lastSyncAt, syncNow } from "@/lib/supabase/sync";

/**
 * Synchronisation entre appareils, via Supabase (gratuit, sans carte).
 * Tu écris sur ton iPad, tu retrouves sur ton PC : connecte le même
 * compte Lumen sur chaque appareil, le reste est automatique.
 */
export function SyncSettings() {
  const [url, setUrl] = useState("");
  const [anonKey, setAnonKey] = useState("");
  const [configured, setConfigured] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  async function refresh() {
    const config = readSupabaseConfig();
    setConfigured(Boolean(config));
    if (config) {
      setUrl(config.url);
      setAnonKey(config.anonKey);
    } else {
      setUrl("");
      setAnonKey("");
    }
    const supabase = getSupabase();
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      setUserEmail(data.user?.email ?? null);
    } else {
      setUserEmail(null);
    }
    setLastSync(await lastSyncAt());
  }

  useEffect(() => {
    refresh().catch(() => {});
  }, []);

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setMessage(null);
    try {
      setMessage(await action());
    } catch (caught) {
      setMessage(`Oups : ${(caught as Error).message}`);
    } finally {
      setBusy(false);
      refresh().catch(() => {});
    }
  }

  const saveConfig = () =>
    run(async () => {
      if (!url.trim() || !anonKey.trim()) {
        return "Colle d'abord l'URL du projet Supabase et la clé « anon public ».";
      }
      saveSupabaseConfig({ url, anonKey });
      return "Supabase branché sur cet appareil. Crée ton compte ou connecte-toi juste en dessous.";
    });

  const signUp = () =>
    run(async () => {
      const supabase = getSupabase();
      if (!supabase) return "Branche d'abord Supabase (étape 1 ci-dessus).";
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) return `Création du compte impossible : ${error.message}`;
      if (data.session) {
        const result = await syncNow();
        return result.ok
          ? "Compte créé et connecté. Tes données sont synchronisées."
          : `Compte créé et connecté. Synchro : ${result.reason}`;
      }
      return "Compte créé. Si Supabase t'envoie un e-mail de confirmation, clique le lien, puis connecte-toi.";
    });

  const signIn = () =>
    run(async () => {
      const supabase = getSupabase();
      if (!supabase) return "Branche d'abord Supabase (étape 1 ci-dessus).";
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return `Connexion impossible : ${error.message}`;
      const result = await syncNow();
      return result.ok
        ? `Connecté. Synchro faite : ${result.pushed} élément(s) envoyé(s), ${result.pulled} récupéré(s).`
        : `Connecté. Synchro : ${result.reason}`;
    });

  const signOut = () =>
    run(async () => {
      const supabase = getSupabase();
      if (supabase) await supabase.auth.signOut();
      return "Déconnecté sur cet appareil. Tes données restent dans ce navigateur.";
    });

  const sync = () =>
    run(async () => {
      const result = await syncNow();
      return result.ok
        ? `Synchro faite : ${result.pushed} élément(s) envoyé(s), ${result.pulled} récupéré(s).`
        : result.reason;
    });

  return (
    <div className="settings-row">
      <div>
        <h2>Synchronisation</h2>
      </div>
      <div>
        <p>
          Pour retrouver tes prompts, notes et applis sur ton iPad <em>et</em> ton PC,
          comme Nocturne : branche Supabase (gratuit, sans carte bancaire), puis connecte
          le même compte sur chaque appareil. Le reste est automatique.
        </p>
        <p className="settings-note">
          {configured ? <Cloud aria-hidden size={14} /> : <CloudOff aria-hidden size={14} />}{" "}
          {configured
            ? userEmail
              ? `Connecté : ${userEmail}${lastSync ? ` · dernière synchro ${new Date(lastSync).toLocaleString("fr-FR")}` : ""}`
              : "Supabase branché, pas encore connecté."
            : "Supabase n'est pas encore branché : mode local, appareil par appareil."}
        </p>

        <label className="settings-field">
          <span>1. URL du projet Supabase</span>
          <input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://xxxxxxxx.supabase.co"
            autoComplete="off"
          />
        </label>
        <label className="settings-field">
          <span>Clé « anon public » (jamais la clé service_role)</span>
          <input
            value={anonKey}
            onChange={(event) => setAnonKey(event.target.value)}
            placeholder="eyJhbGciOi…"
            autoComplete="off"
          />
        </label>
        <div className="button-row">
          <button className="btn btn--small" type="button" onClick={saveConfig} disabled={busy}>
            Brancher Supabase
          </button>
          {configured ? (
            <button
              className="btn btn--small"
              type="button"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  clearSupabaseConfig();
                  return "Supabase débranché sur cet appareil. Tes données locales sont intactes.";
                })
              }
            >
              Débrancher
            </button>
          ) : null}
        </div>

        <label className="settings-field">
          <span>2. Ton e-mail</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="toi@exemple.fr"
            autoComplete="email"
          />
        </label>
        <label className="settings-field">
          <span>Mot de passe du compte Lumen</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
          />
        </label>
        <div className="button-row">
          {userEmail ? (
            <>
              <button className="btn btn--small btn--primary" type="button" onClick={sync} disabled={busy}>
                <RefreshCw aria-hidden /> Synchroniser maintenant
              </button>
              <button className="btn btn--small" type="button" onClick={signOut} disabled={busy}>
                <LogOut aria-hidden /> Se déconnecter
              </button>
            </>
          ) : (
            <>
              <button className="btn btn--small btn--primary" type="button" onClick={signIn} disabled={busy}>
                <LogIn aria-hidden /> Se connecter
              </button>
              <button className="btn btn--small" type="button" onClick={signUp} disabled={busy}>
                <UserPlus aria-hidden /> Créer mon compte
              </button>
            </>
          )}
        </div>
        {message ? <p className="settings-note">{message}</p> : null}
      </div>
      <span className="badge">{userEmail ? "Synchronisé" : configured ? "À connecter" : "Local"}</span>
    </div>
  );
}

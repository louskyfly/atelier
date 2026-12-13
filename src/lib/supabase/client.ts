"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Connexion Supabase de Lumen.
 *
 * Le site est statique (GitHub Pages) : la configuration peut donc être
 * collée directement dans les Réglages de Lumen, elle reste dans le
 * navigateur de l'appareil. Les variables NEXT_PUBLIC_* servent de repli
 * pour un build fait avec un fichier .env.local.
 * Seules l'URL du projet et la clé « anon public » sont utilisées :
 * elles sont publiques par conception, la sécurité repose sur les
 * politiques RLS (chaque compte ne voit que ses lignes).
 */

export type SupabaseConfig = { url: string; anonKey: string };

const CONFIG_KEY = "lumen-supabase-config";
const DISABLED_KEY = "lumen-supabase-disabled";

/**
 * Projet Supabase « lumen » de lou, branché par défaut pour que les
 * Réglages → Synchronisation arrivent pré-remplis sur chaque appareil.
 * La clé « anon public » est publique par conception (voir ci-dessus).
 */
const DEFAULT_CONFIG: SupabaseConfig = {
  url: "https://enoijmaglzqouvebunpv.supabase.co",
  anonKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVub2lqbWFnbHpxb3V2ZWJ1bnB2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxNTY5MzMsImV4cCI6MjExMjczMjkzM30.Z0yI7iagh0wyd2fLwwgYXuANCkQShJxCrtBGIEhKjXs",
};

export function readSupabaseConfig(): SupabaseConfig | null {
  if (typeof window !== "undefined") {
    try {
      // 1. Réglage manuel de l'appareil : il a toujours la priorité.
      const raw = window.localStorage.getItem(CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
        if (parsed.url && parsed.anonKey) {
          return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
        }
      }
      // 2. « Débrancher » a été cliqué sur cet appareil : on reste en local,
      //    même si une configuration par défaut existe.
      if (window.localStorage.getItem(DISABLED_KEY) === "1") return null;
    } catch {
      // configuration illisible : on retombe sur les replis ci-dessous
    }
  }
  // 3. Variables d'environnement d'un build .env.local, si présentes.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && anonKey) return { url, anonKey };
  // 4. Dernier repli : le projet « lumen » branché par défaut.
  return DEFAULT_CONFIG;
}

export function saveSupabaseConfig(config: SupabaseConfig) {
  window.localStorage.setItem(
    CONFIG_KEY,
    JSON.stringify({ url: config.url.trim(), anonKey: config.anonKey.trim() }),
  );
  window.localStorage.removeItem(DISABLED_KEY);
  cached = null;
}

export function clearSupabaseConfig() {
  window.localStorage.removeItem(CONFIG_KEY);
  // Marqueur « désactivé » : sans lui, la configuration par défaut
  // rebrancherait Supabase aussitôt après un clic sur « Débrancher ».
  window.localStorage.setItem(DISABLED_KEY, "1");
  cached = null;
}

let cached: { key: string; client: SupabaseClient } | null = null;

/** Client Supabase, ou null si Lumen n'est pas encore branché. */
export function getSupabase(): SupabaseClient | null {
  const config = readSupabaseConfig();
  if (!config) return null;
  const key = `${config.url}|${config.anonKey}`;
  if (!cached || cached.key !== key) {
    cached = {
      key,
      client: createClient(config.url, config.anonKey, {
        auth: { persistSession: true, autoRefreshToken: true },
      }),
    };
  }
  return cached.client;
}

export function isSupabaseConfigured() {
  return readSupabaseConfig() !== null;
}

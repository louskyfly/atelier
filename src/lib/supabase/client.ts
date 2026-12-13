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

export function readSupabaseConfig(): SupabaseConfig | null {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
        if (parsed.url && parsed.anonKey) {
          return { url: parsed.url.trim(), anonKey: parsed.anonKey.trim() };
        }
      }
    } catch {
      // configuration illisible : on retombe sur les variables d'environnement
    }
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && anonKey) return { url, anonKey };
  return null;
}

export function saveSupabaseConfig(config: SupabaseConfig) {
  window.localStorage.setItem(
    CONFIG_KEY,
    JSON.stringify({ url: config.url.trim(), anonKey: config.anonKey.trim() }),
  );
  cached = null;
}

export function clearSupabaseConfig() {
  window.localStorage.removeItem(CONFIG_KEY);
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

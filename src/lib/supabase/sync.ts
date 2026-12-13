"use client";

import { getAll, getMeta, putMany, remove, setMeta } from "@/lib/local/db";
import { getSupabase } from "./client";

/**
 * Synchronisation Lumen <-> Supabase.
 *
 * Principe simple, comme Nocturne : tout ce que tu écris part dans le
 * nuage Supabase, et chaque appareil récupère la version la plus récente.
 * Les enregistrements locaux (applis, prompts, notes) sont rangés tels
 * quels, en JSON, dans la table `lumen_sync` (voir
 * supabase/migrations/0004_lumen_sync.sql). En cas de conflit, la
 * modification la plus récente gagne. Les suppressions sont notées
 * (tombstones) pour ne pas faire réapparaître un élément effacé.
 *
 * Sans configuration Supabase ou sans compte connecté, rien ne part :
 * Lumen continue en mode local, comme avant.
 */

export type SyncKind = "apps" | "prompts" | "notes" | "notebooks" | "ideas";
const KINDS: SyncKind[] = ["apps", "prompts", "notes", "notebooks", "ideas"];

/**
 * La table lumen_sync créée en base n'accepte que apps/prompts/notes
 * (contrainte de la migration 0004). Les carnets et inspirations voyagent
 * donc sous le type « notes », avec un préfixe dans l'identifiant distant,
 * pour se synchroniser dès maintenant sans refaire la base.
 * La migration 0005 ouvrira les vrais types le jour où elle sera exécutée.
 */
function remoteKind(kind: SyncKind): string {
  return kind === "notebooks" || kind === "ideas" ? "notes" : kind;
}
function remoteId(kind: SyncKind, id: string): string {
  return kind === "notebooks" || kind === "ideas" ? `${kind}:${id}` : id;
}
function logicalKind(row: { kind: string; record_id: string }): SyncKind | null {
  if (row.record_id.startsWith("notebooks:")) return "notebooks";
  if (row.record_id.startsWith("ideas:")) return "ideas";
  return (KINDS as string[]).includes(row.kind) ? (row.kind as SyncKind) : null;
}
function logicalId(row: { record_id: string }): string {
  return row.record_id.replace(/^(notebooks|ideas):/, "");
}

type AnyRecord = { id: string; [key: string]: unknown };
type Tombstone = { kind: SyncKind; id: string; deleted_at: string };
type RemoteRow = {
  kind: string;
  record_id: string;
  data: AnyRecord | null;
  deleted_at: string | null;
  updated_at: string;
};

const TOMBSTONES_KEY = "sync-tombstones";
const LAST_SYNC_KEY = "sync-last-at";

function stampOf(record: AnyRecord): string {
  const value =
    record.updated_at ?? record.updatedAt ?? record.created_at ?? record.createdAt ?? "";
  return typeof value === "string" ? value : "";
}

/** Note une suppression locale pour la propager aux autres appareils. */
export async function recordDeletion(kind: SyncKind, id: string) {
  const current = await getMeta<Tombstone[]>(TOMBSTONES_KEY, []);
  const next = current.filter((t) => !(t.kind === kind && t.id === id));
  next.push({ kind, id, deleted_at: new Date().toISOString() });
  await setMeta(TOMBSTONES_KEY, next);
  scheduleSync();
}

export async function lastSyncAt(): Promise<string | null> {
  return getMeta<string | null>(LAST_SYNC_KEY, null);
}

export type SyncResult =
  | { ok: true; pushed: number; pulled: number; at: string }
  | { ok: false; reason: string };

let running: Promise<SyncResult> | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;

/** Lance une synchro en arrière-plan, quelques secondes après un changement. */
export function scheduleSync() {
  if (typeof window === "undefined") return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    void syncNow().catch(() => {});
  }, 2500);
}

export function syncNow(): Promise<SyncResult> {
  if (!running) {
    running = doSync().finally(() => {
      running = null;
    });
  }
  return running;
}

async function doSync(): Promise<SyncResult> {
  const supabase = getSupabase();
  if (!supabase) {
    return { ok: false, reason: "Supabase n'est pas encore branché (Réglages → Synchronisation)." };
  }
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { ok: false, reason: "Connecte-toi à ton compte Lumen dans les Réglages pour synchroniser." };
  }
  const userId = userData.user.id;

  const { data: remoteRows, error: pullError } = await supabase
    .from("lumen_sync")
    .select("kind, record_id, data, deleted_at, updated_at")
    .eq("user_id", userId);
  if (pullError) {
    return {
      ok: false,
      reason: `Lecture Supabase impossible : ${pullError.message}. La table lumen_sync existe-t-elle (migration 0004) ?`,
    };
  }

  const remote = new Map<string, RemoteRow>();
  for (const row of (remoteRows ?? []) as RemoteRow[]) {
    const kind = logicalKind(row);
    if (kind) remote.set(`${kind}:${logicalId(row)}`, row);
  }

  const tombstones = await getMeta<Tombstone[]>(TOMBSTONES_KEY, []);
  const tombstoneMap = new Map(tombstones.map((t) => [`${t.kind}:${t.id}`, t]));

  let pulled = 0;
  const toPush: RemoteRow[] = [];

  for (const kind of KINDS) {
    const local = await getAll<AnyRecord>(kind);
    const localMap = new Map(local.map((record) => [record.id, record]));
    const ids = new Set<string>([
      ...localMap.keys(),
      ...[...remote.values()]
        .filter((r) => logicalKind(r) === kind)
        .map((r) => logicalId(r)),
      ...tombstones.filter((t) => t.kind === kind).map((t) => t.id),
    ]);

    const merged: AnyRecord[] = [];
    for (const id of ids) {
      const key = `${kind}:${id}`;
      const localRecord = localMap.get(id);
      const remoteRow = remote.get(key);
      const tombstone = tombstoneMap.get(key);

      // Le plus récent des trois événements gagne.
      const localStamp = localRecord ? stampOf(localRecord) : "";
      const remoteStamp = remoteRow ? remoteRow.updated_at : "";
      const deleteStamp = tombstone?.deleted_at ?? remoteRow?.deleted_at ?? "";

      if (deleteStamp && deleteStamp >= localStamp && deleteStamp >= remoteStamp) {
        // Supprimé : on efface en local et on pousse la suppression si besoin.
        if (localRecord) {
          await remove(kind, id);
          pulled += 1;
        }
        if (!remoteRow?.deleted_at || remoteRow.deleted_at < deleteStamp) {
          toPush.push({
            kind: remoteKind(kind),
            record_id: remoteId(kind, id),
            data: null,
            deleted_at: deleteStamp,
            updated_at: deleteStamp,
          });
        }
        continue;
      }

      if (remoteRow?.data && remoteStamp > localStamp) {
        merged.push(remoteRow.data);
        pulled += 1;
      } else if (localRecord) {
        merged.push(localRecord);
        if (!remoteRow || remoteStamp < localStamp || remoteRow.deleted_at) {
          toPush.push({
            kind: remoteKind(kind),
            record_id: remoteId(kind, id),
            data: localRecord,
            deleted_at: null,
            updated_at: localStamp || new Date().toISOString(),
          });
        }
      }
    }
    if (merged.length) await putMany(kind, merged);
  }

  let pushed = 0;
  if (toPush.length) {
    const { error: pushError } = await supabase.from("lumen_sync").upsert(
      toPush.map((row) => ({ user_id: userId, ...row })),
      { onConflict: "user_id,kind,record_id" },
    );
    if (pushError) {
      return { ok: false, reason: `Envoi vers Supabase impossible : ${pushError.message}` };
    }
    pushed = toPush.length;
  }

  const at = new Date().toISOString();
  await setMeta(LAST_SYNC_KEY, at);
  return { ok: true, pushed, pulled, at };
}

/** Efface les traces de synchro locales (après une remise à zéro). */
export async function clearSyncState() {
  await setMeta(TOMBSTONES_KEY, []);
  await setMeta(LAST_SYNC_KEY, null);
}

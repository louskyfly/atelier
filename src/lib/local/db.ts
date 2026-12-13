"use client";

/**
 * Petite couche IndexedDB : la base vit dans le navigateur, rien ne part ailleurs.
 * Une seule base « atelier », magasins : applications, prompts, notes, carnets, inspirations, méta.
 */

const DB_NAME = "atelier";
const VERSION = 2;
const STORES = ["apps", "prompts", "notes", "notebooks", "ideas", "meta"] as const;

export type StoreName = (typeof STORES)[number];

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("IndexedDB indisponible dans ce navigateur."));
  }

  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const name of STORES) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, { keyPath: name === "meta" ? "key" : "id" });
          }
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  return dbPromise;
}

function run<T>(
  store: StoreName,
  mode: IDBTransactionMode,
  action: (objectStore: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(store, mode);
        const request = action(transaction.objectStore(store));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }),
  );
}

export function getAll<T>(store: StoreName): Promise<T[]> {
  return run<T[]>(store, "readonly", (objectStore) => objectStore.getAll() as IDBRequest<T[]>);
}

export function put<T>(store: StoreName, value: T): Promise<IDBValidKey> {
  return run(store, "readwrite", (objectStore) => objectStore.put(value));
}

export async function putMany<T>(store: StoreName, values: T[]): Promise<void> {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(store, "readwrite");
    const objectStore = transaction.objectStore(store);
    for (const value of values) objectStore.put(value);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export function remove(store: StoreName, id: string): Promise<undefined> {
  return run(store, "readwrite", (objectStore) => objectStore.delete(id));
}

export function clear(store: StoreName): Promise<undefined> {
  return run(store, "readwrite", (objectStore) => objectStore.clear());
}

type Meta = { key: string; value: unknown };

export async function getMeta<T>(key: string, fallback: T): Promise<T> {
  const db = await open();
  const row = await new Promise<Meta | undefined>((resolve, reject) => {
    const transaction = db.transaction("meta", "readonly");
    const request = transaction.objectStore("meta").get(key);
    request.onsuccess = () => resolve(request.result as Meta | undefined);
    request.onerror = () => reject(request.error);
  });
  return (row?.value as T | undefined) ?? fallback;
}

export function setMeta(key: string, value: unknown): Promise<IDBValidKey> {
  return put("meta", { key, value });
}

export function uid(prefix = "id") {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

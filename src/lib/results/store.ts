import type { OutputSettings } from "@/types/favicon";

export const RESULT_TTL_MS = 60 * 60 * 1000;
const DB_NAME = "favforge-results";
const STORE_NAME = "results";

export type FaviconResult = { id: string; blob: Blob; filename: string; createdAt: number; expiresAt: number; hasRegularSvg: boolean; hasDark: boolean; output: OutputSettings };

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveResult(result: Omit<FaviconResult, "id" | "createdAt" | "expiresAt">): Promise<string> {
  if (!globalThis.crypto?.randomUUID || !globalThis.indexedDB) throw new Error("Browser storage is unavailable");
  const id = crypto.randomUUID();
  const createdAt = Date.now();
  const record: FaviconResult = { ...result, id, createdAt, expiresAt: createdAt + RESULT_TTL_MS };
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => { const request = db.transaction(STORE_NAME, "readwrite").objectStore(STORE_NAME).put(record); request.onsuccess = () => resolve(); request.onerror = () => reject(request.error); });
  db.close();
  return id;
}

export async function getResult(id: string): Promise<FaviconResult | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id) || !globalThis.indexedDB) return null;
  const db = await openDatabase();
  const record = await new Promise<FaviconResult | undefined>((resolve, reject) => { const request = db.transaction(STORE_NAME).objectStore(STORE_NAME).get(id); request.onsuccess = () => resolve(request.result as FaviconResult | undefined); request.onerror = () => reject(request.error); });
  db.close();
  if (!record || record.expiresAt <= Date.now() || !(record.blob instanceof Blob) || !record.output) { if (record) await deleteResult(id); return null; }
  return record;
}

export async function deleteResult(id: string): Promise<void> { if (!globalThis.indexedDB) return; const db = await openDatabase(); await new Promise<void>((resolve, reject) => { const request = db.transaction(STORE_NAME, "readwrite").objectStore(STORE_NAME).delete(id); request.onsuccess = () => resolve(); request.onerror = () => reject(request.error); }); db.close(); }

export interface LocalWaSessionRecord {
  id: string;
  creds: Record<string, unknown>;
  keys: Record<string, unknown>;
  updated_at: string;
}

const DB_NAME = "chamdan_wa_gateway";
const DB_VERSION = 1;
const STORE_NAME = "sessions";

function openWaIndexedDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB tidak tersedia pada browser ini."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error("Gagal membuka IndexedDB WA."));
  });
}

export async function getLocalWaSession(
  deviceId: string
): Promise<LocalWaSessionRecord | null> {
  try {
    const db = await openWaIndexedDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(deviceId);
      req.onsuccess = () => resolve((req.result as LocalWaSessionRecord) ?? null);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return null;
  }
}

export async function saveLocalWaSession(
  record: LocalWaSessionRecord
): Promise<void> {
  try {
    const db = await openWaIndexedDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Non-fatal: Supabase wa_sessions remains the authoritative cloud mirror.
  }
}

export async function deleteLocalWaSession(deviceId: string): Promise<void> {
  try {
    const db = await openWaIndexedDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(deviceId);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Ignore cleanup errors when storage is unavailable.
  }
}

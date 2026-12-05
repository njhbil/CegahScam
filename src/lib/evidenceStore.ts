// Foto bukti laporan darurat, untuk dilampirkan di PDF.
// Disimpan di IndexedDB perangkat pengguna saja, tidak pernah di server.

const DB_NAME = "cegahscam-evidence";
const STORE = "evidence";
const MAX_PER_OWNER = 50;
const MAX_SIDE = 1400;
const QUALITY = 0.82;

export type Evidence = {
  id: string;
  owner: string;
  name: string;
  dataUrl: string;
  savedAt: number;
};

// Cadangan kalau IndexedDB tidak tersedia (mis. mode privat): bertahan sampai reload.
const memory = new Map<string, Evidence>();

const normalize = (owner: string | null) => (owner ?? "").trim().toLowerCase();

export function newEvidenceId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: "id" }).createIndex("owner", "owner");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      const request = work(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

const listByOwner = (owner: string) =>
  run<Evidence[]>("readonly", (store) => store.index("owner").getAll(owner));

const remove = (id: string) => run("readwrite", (store) => store.delete(id));

// Kecilkan gambar di browser supaya PDF tidak berat. Null bila gagal dibaca.
async function shrinkImage(file: File): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", QUALITY);
  } catch {
    return null;
  }
}

export async function saveEvidence(id: string, owner: string | null, file: File) {
  const dataUrl = await shrinkImage(file);
  if (!dataUrl) return null;

  const record: Evidence = { id, owner: normalize(owner), name: file.name, dataUrl, savedAt: Date.now() };
  memory.set(id, record);
  try {
    await run("readwrite", (store) => store.put(record));
    const all = await listByOwner(record.owner);
    const old = all.sort((a, b) => b.savedAt - a.savedAt).slice(MAX_PER_OWNER);
    await Promise.all(old.map((item) => remove(item.id)));
  } catch (error) {
    console.warn("Foto bukti tidak bisa disimpan di perangkat:", error);
  }
  return record;
}

export async function loadEvidence(id: string, owner: string | null): Promise<Evidence | null> {
  let record = memory.get(id);
  if (!record) {
    try {
      record = await run<Evidence | undefined>("readonly", (store) => store.get(id));
    } catch {
      return null;
    }
  }
  return record && record.owner === normalize(owner) ? record : null;
}

export async function clearEvidence(owner: string) {
  const key = normalize(owner);
  for (const [id, item] of memory) if (item.owner === key) memory.delete(id);
  try {
    const all = await listByOwner(key);
    await Promise.all(all.map((item) => remove(item.id)));
  } catch (error) {
    console.warn("Foto bukti tidak bisa dihapus:", error);
  }
}

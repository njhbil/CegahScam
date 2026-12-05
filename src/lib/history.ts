// Riwayat analisis & laporan tersimpan di akun (server), jadi sama di semua perangkat.
// localStorage hanya menampung riwayat lama dan catatan yang belum berhasil terkirim.

import { apiUrl } from "./api";
import { readApiResponse } from "./apiResponse";
import type { AnalysisHistoryItem, EmergencyHistoryItem } from "./historyDummy";

export type NewAnalysisEntry = Omit<AnalysisHistoryItem, "id" | "date">;
export type NewEmergencyEntry = Omit<EmergencyHistoryItem, "id" | "date">;
export type NewHistoryEntry =
  | { type: "analysis"; item: NewAnalysisEntry }
  | { type: "emergency"; item: NewEmergencyEntry };

export type History = {
  analysis: AnalysisHistoryItem[];
  emergency: EmergencyHistoryItem[];
};

const MAX_ITEMS = 50;
const BATCH = 10;

function historyKey(username: string) {
  return `cegahscam:history:${username.trim().toLowerCase()}`;
}

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function readLocal(username: string): History {
  const empty: History = { analysis: [], emergency: [] };
  try {
    const raw = localStorage.getItem(historyKey(username));
    return raw ? { ...empty, ...(JSON.parse(raw) as Partial<History>) } : empty;
  } catch {
    return empty;
  }
}

function keepLocal(username: string, entry: NewHistoryEntry) {
  const history = readLocal(username);
  const base = { id: `${entry.type}-${Date.now()}`, date: today() };
  if (entry.type === "analysis") {
    history.analysis = [{ ...base, ...entry.item }, ...history.analysis].slice(0, MAX_ITEMS);
  } else {
    history.emergency = [{ ...base, ...entry.item }, ...history.emergency].slice(0, MAX_ITEMS);
  }
  try {
    localStorage.setItem(historyKey(username), JSON.stringify(history));
  } catch {
    return;
  }
}

async function post(path: string, body: unknown) {
  const res = await fetch(apiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return readApiResponse(res);
}

const running = new Map<string, Promise<void>>();

async function upload(username: string) {
  const local = readLocal(username);
  const total = Math.max(local.analysis.length, local.emergency.length);
  if (total === 0) return;
  for (let start = 0; start < total; start += BATCH) {
    await post("/api/account/history/import", {
      analysis: local.analysis.slice(start, start + BATCH),
      emergency: local.emergency.slice(start, start + BATCH),
    });
  }
  clearHistory(username);
}

// Salinan di perangkat baru dihapus setelah server menerimanya.
export function syncLocalHistory(username: string): Promise<void> {
  let job = running.get(username);
  if (!job) {
    job = upload(username)
      .catch((error) => console.error("Riwayat belum bisa dipindahkan ke akun:", error))
      .finally(() => running.delete(username));
    running.set(username, job);
  }
  return job;
}

// offline: server tidak terjangkau, yang dikembalikan hanya isi perangkat ini.
export async function fetchHistory(username: string): Promise<History & { offline: boolean }> {
  await syncLocalHistory(username);
  try {
    const data = await readApiResponse<History>(await fetch(apiUrl("/api/account/history")));
    return { ...data, offline: false };
  } catch {
    return { ...readLocal(username), offline: true };
  }
}

export async function addHistory(username: string | null, entry: NewHistoryEntry): Promise<void> {
  if (!username) return;
  try {
    await post("/api/account/history", entry);
  } catch {
    keepLocal(username, entry);
  }
}

export function clearHistory(username: string): void {
  try {
    localStorage.removeItem(historyKey(username));
  } catch {
    return;
  }
}

export function shorten(text: string, max = 90) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

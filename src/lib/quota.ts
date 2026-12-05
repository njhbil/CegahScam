// Kuota gratis per akun per bulan, dihitung di perangkat.
// TODO: pindahkan hitungan ke backend supaya tidak bisa diakali dengan menghapus data browser.

import { isDemoAccount } from "./accounts";

export type QuotaKind = "analysis" | "emergency";

export const FREE_LIMITS: Record<QuotaKind, number> = {
  analysis: 3,
  emergency: 1,
};

export const QUOTA_LABEL: Record<QuotaKind, string> = {
  analysis: "cek analisis",
  emergency: "laporan darurat",
};

export const QUOTA_EVENT = "cegahscam:quota-change";

type Usage = Record<QuotaKind, number>;

function monthStamp(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function quotaKey(username: string) {
  return `cegahscam:quota:${username.trim().toLowerCase()}:${monthStamp()}`;
}

// Akun demo tidak dibatasi supaya presentasi tetap aman.
export function isUnlimited(username: string | null) {
  return isDemoAccount(username);
}

export function readUsage(username: string | null): Usage {
  const empty: Usage = { analysis: 0, emergency: 0 };
  if (!username) return empty;
  try {
    const raw = localStorage.getItem(quotaKey(username));
    return raw ? { ...empty, ...(JSON.parse(raw) as Partial<Usage>) } : empty;
  } catch {
    return empty;
  }
}

export function remaining(kind: QuotaKind, username: string | null): number {
  return Math.max(0, FREE_LIMITS[kind] - readUsage(username)[kind]);
}

export function canUse(kind: QuotaKind, username: string | null): boolean {
  return isUnlimited(username) || remaining(kind, username) > 0;
}

// Dipanggil hanya setelah analisis/laporan berhasil diproses.
export function recordUse(kind: QuotaKind, username: string | null): void {
  if (!username || isUnlimited(username)) return;
  const usage = readUsage(username);
  usage[kind] += 1;
  try {
    localStorage.setItem(quotaKey(username), JSON.stringify(usage));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(QUOTA_EVENT));
}

export function resetDateLabel(date = new Date()) {
  const next = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" }).format(next);
}

export function clearQuota(username: string): void {
  const prefix = `cegahscam:quota:${username.trim().toLowerCase()}:`;
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    return;
  }
}

// Memperbaiki laporan yang sudah dibuat tidak memakai kuota baru.
const revisionKey = (form: string) => `cegahscam:revision:${form}`;

export function markRevision(form: string): void {
  try {
    sessionStorage.setItem(revisionKey(form), "1");
  } catch {
    return;
  }
}

export function isRevision(form: string): boolean {
  try {
    return sessionStorage.getItem(revisionKey(form)) === "1";
  } catch {
    return false;
  }
}

export function clearRevision(form: string): void {
  try {
    sessionStorage.removeItem(revisionKey(form));
  } catch {
    return;
  }
}

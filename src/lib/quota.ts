// Kuota gratis per akun per bulan. Hitungannya ada di server, jadi sama di semua perangkat.

import { isDemoAccount } from "./accounts";
import { apiUrl } from "./api";
import { readApiResponse } from "./apiResponse";
import { syncLocalHistory } from "./history";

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

export type Quota = {
  unlimited: boolean;
  admin?: boolean;
  used: Record<QuotaKind, number>;
};

// Siapa yang tanpa batas ditentukan server (quota.unlimited).
export function unlimitedLabel(username: string | null) {
  return isDemoAccount(username) ? "Akun demo" : "Akun tim";
}

export async function fetchQuota(username: string): Promise<Quota | null> {
  await syncLocalHistory(username);
  try {
    return await readApiResponse<Quota>(await fetch(apiUrl("/api/account/quota")));
  } catch {
    return null;
  }
}

export function remaining(quota: Quota, kind: QuotaKind): number {
  if (quota.unlimited) return FREE_LIMITS[kind];
  return Math.max(0, FREE_LIMITS[kind] - quota.used[kind]);
}

export function notifyQuota(): void {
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

// Akun disimpan di server. Sesi memakai cookie httpOnly, jadi tidak ada token di JavaScript.

import { apiUrl } from "./api";
import { readApiResponse } from "./apiResponse";
import { DEMO_USERNAME } from "./historyDummy";

async function send<T>(path: string, method: string, body?: unknown) {
  const res = await fetch(apiUrl(path), {
    method,
    ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
  });
  return readApiResponse<T>(res);
}

// Akun demo hanya dikenal saat development; di build produksi selalu false.
export function isDemoAccount(username: string | null) {
  return import.meta.env.DEV && username?.trim().toLowerCase() === DEMO_USERNAME;
}

export async function registerAccount(username: string, password: string) {
  return send<{ username: string }>("/api/auth/register", "POST", { username, password });
}

export async function loginAccount(username: string, password: string) {
  return send<{ username: string }>("/api/auth/login", "POST", { username, password });
}

export type GoogleResult =
  | { needConsent: true; needPassword?: undefined }
  | { needPassword: true; needConsent?: undefined; username: string }
  | { needConsent?: undefined; needPassword?: undefined; username: string; name: string; created: boolean };

export async function loginWithGoogle(
  credential: string,
  extra: { consent?: boolean; password?: string } = {},
) {
  return send<GoogleResult>("/api/auth/google", "POST", { credential, ...extra });
}

// Akun yang dibuat lewat Google belum punya kata sandi. Kalau server tidak terjangkau, anggap punya.
export async function accountHasPassword() {
  try {
    const res = await fetch(apiUrl("/api/auth/me"));
    if (!res.ok) return true;
    return ((await res.json()) as { hasPassword?: boolean }).hasPassword !== false;
  } catch {
    return true;
  }
}

export async function logoutAccount() {
  await send("/api/auth/logout", "POST");
}

// credential: token Google baru, dipakai akun yang belum punya kata sandi.
export async function changePassword(currentPassword: string, newPassword: string, credential = "") {
  await send("/api/auth/password", "POST", { currentPassword, newPassword, credential });
}

export async function deleteAccount() {
  await send("/api/auth/account", "DELETE");
}

// null = server memastikan sesi tidak ada. undefined = server tidak bisa dihubungi.
export async function fetchSessionUser(): Promise<string | null | undefined> {
  try {
    const res = await fetch(apiUrl("/api/auth/me"));
    if (res.status === 401) return null;
    if (!res.ok) return undefined;
    return ((await res.json()) as { username: string }).username;
  } catch {
    return undefined;
  }
}

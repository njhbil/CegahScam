// Pesan error yang ramah untuk semua form yang memanggil server.

const NETWORK =
  "Server tidak dapat dihubungi. Periksa koneksi internetmu, lalu coba lagi.";
const SERVICE_DOWN =
  "Layanan sedang bermasalah. Coba lagi beberapa saat lagi, isianmu tetap tersimpan.";
const GENERIC = "Terjadi kesalahan. Coba lagi beberapa saat lagi.";

export const SESSION_EXPIRED_EVENT = "cegahscam:session-expired";

class ApiError extends Error {}

export async function readApiResponse<T = unknown>(res: Response): Promise<T> {
  // Sesi habis di server: AuthContext mengarahkan pengguna ke halaman Masuk.
  if (res.status === 401) window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));

  let data: { message?: string } | null;
  try {
    data = await res.json();
  } catch {
    throw new ApiError(res.status >= 500 || !res.ok ? SERVICE_DOWN : GENERIC);
  }
  if (!res.ok) {
    throw new ApiError(data?.message || (res.status >= 500 ? SERVICE_DOWN : GENERIC));
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  // fetch melempar TypeError saat jaringan/server tidak terjangkau.
  if (error instanceof TypeError) return NETWORK;
  return GENERIC;
}

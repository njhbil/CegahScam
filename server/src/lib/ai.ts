import type { Response } from "express";

// Teruskan pesan AI hanya kalau berupa teks dan aman dilihat pengguna.
export const sendAiError = (
  res: Response,
  status: number,
  data: unknown,
  fallback: string
) => {
  const detail = (data as { detail?: unknown } | null)?.detail;
  const internal = status === 401 || status >= 500;
  const message = !internal && typeof detail === "string" ? detail : fallback;

  // 401 dan 500 dari AI adalah salah konfigurasi server, bukan salah pengguna.
  const outStatus = status === 401 || status === 500 ? 502 : status;

  return res.status(outStatus).json({ message });
};

// Mengembalikan pesan untuk isian pertama yang terlalu panjang, atau null.
export const findTooLong = (fields: [label: string, value: unknown, max: number][]) => {
  for (const [label, value, max] of fields) {
    if (String(value ?? "").length > max) {
      return `${label} maksimal ${max} karakter.`;
    }
  }
  return null;
};

// '["Nama","Email"]' menjadi "Nama, Email". Teks biasa dibiarkan.
export const toPlainList = (value: unknown) => {
  const text = String(value ?? "");
  try {
    const parsed: unknown = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed.join(", ");
  } catch {
    return text;
  }
  return text;
};

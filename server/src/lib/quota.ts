import { findUser } from "./auth";
import type { User } from "./auth";
import { db } from "./db";

export type QuotaKind = "analysis" | "emergency";
type Bucket = QuotaKind | "revision";

export const FREE_LIMITS: Record<QuotaKind, number> = { analysis: 3, emergency: 1 };
// Perbaikan laporan darurat tidak memakai kuota, tapi tetap dibatasi.
export const REVISION_LIMIT = 3;

// Pergantian bulan mengikuti WIB, bukan zona waktu server.
export const today = (now = Date.now()) => new Date(now + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
export const currentMonth = () => today().slice(0, 7);

const isDemo = (username: string) =>
  process.env.SEED_DEMO === "true" && process.env.NODE_ENV !== "production" && username === "admin@123";

const teamEmails = () =>
  (process.env.UNLIMITED_EMAILS || "cegahscam@gmail.com").split(",").map((email) => email.trim().toLowerCase());

// Pendaftaran dengan kata sandi tidak membuktikan kepemilikan email, jadi akun tim
// baru tanpa batas setelah tersambung ke Google.
const isTeam = (username: string) => teamEmails().includes(username) && Boolean(findUser(username)?.googleSub);

export const isUnlimited = ({ username }: User) => isDemo(username) || isTeam(username);

export const usedCount = (userId: number, bucket: Bucket, month = currentMonth()) => {
  const row = db.prepare("SELECT count FROM usage WHERE user_id = ? AND month = ? AND kind = ?").get(userId, month, bucket);
  return row ? Number(row.count) : 0;
};

export const setUsed = (userId: number, bucket: Bucket, count: number, month = currentMonth()) => {
  db.prepare(
    `INSERT INTO usage (user_id, month, kind, count) VALUES (?, ?, ?, ?)
     ON CONFLICT (user_id, month, kind) DO UPDATE SET count = excluded.count`
  ).run(userId, month, bucket, Math.max(0, count));
};

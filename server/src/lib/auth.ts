import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import { db } from "./db";

const COOKIE = "cs_session";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const KEY_LENGTH = 64;

export type User = { id: number; username: string };

export const normalizeUsername = (value: unknown) => String(value ?? "").trim().toLowerCase();

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key)));
  });

export const hashPassword = async (password: string) => {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
};

export const checkPassword = async (password: string, stored: string) => {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const actual = await derive(password, Buffer.from(salt, "hex"));
  const expected = Buffer.from(key, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

// Yang disimpan di database hanya hash token, jadi kebocoran file db tidak membuka sesi.
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

const readToken = (req: Request) => {
  const match = req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]+)`));
  return match?.[1] ?? null;
};

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
  path: "/",
});

export const startSession = (res: Response, userId: number) => {
  const token = randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    hashToken(token),
    userId,
    Date.now() + SESSION_MS
  );
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: SESSION_MS });
};

export const endSession = (req: Request, res: Response) => {
  const token = readToken(req);
  if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  res.clearCookie(COOKIE, cookieOptions());
};

// Setelah ganti kata sandi, sesi lain milik akun itu ikut diputus.
export const endAllSessions = (userId: number) => {
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
};

export const currentUser = (req: Request): User | null => {
  const token = readToken(req);
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT users.id, users.username FROM sessions
       JOIN users ON users.id = sessions.user_id
       WHERE sessions.token_hash = ? AND sessions.expires_at > ?`
    )
    .get(hashToken(token), Date.now());
  return row ? { id: Number(row.id), username: String(row.username) } : null;
};

export const findUser = (username: string) => {
  const row = db.prepare("SELECT id, password_hash, google_sub FROM users WHERE username = ?").get(username);
  if (!row) return null;
  return {
    id: Number(row.id),
    passwordHash: String(row.password_hash),
    googleSub: row.google_sub ? String(row.google_sub) : null,
  };
};

export const linkGoogle = (userId: number, googleSub: string) => {
  db.prepare("UPDATE users SET google_sub = ? WHERE id = ?").run(googleSub, userId);
};

export const removeWeakDemoUser = async (username: string, password: string) => {
  const user = findUser(username);
  if (user && (await checkPassword(password, user.passwordHash))) {
    db.prepare("DELETE FROM users WHERE id = ?").run(user.id);
  }
};

export const findGoogleUser = (googleSub: string) => {
  const row = db.prepare("SELECT id, username FROM users WHERE google_sub = ?").get(googleSub);
  return row ? { id: Number(row.id), username: String(row.username) } : null;
};

// Akun Google disimpan dengan passwordHash kosong, jadi tidak bisa dimasuki lewat kata sandi.
export const createUser = (username: string, passwordHash: string, googleSub: string | null = null) => {
  const result = db
    .prepare("INSERT OR IGNORE INTO users (username, password_hash, google_sub, created_at) VALUES (?, ?, ?, ?)")
    .run(username, passwordHash, googleSub, Date.now());
  return result.changes ? Number(result.lastInsertRowid) : null;
};

import type { Request, Response } from "express";
import {
  checkPassword,
  createUser,
  currentUser,
  endAllSessions,
  endSession,
  findGoogleUser,
  findUser,
  hashPassword,
  linkGoogle,
  normalizeUsername,
  startSession,
} from "../lib/auth";
import type { User } from "../lib/auth";
import { db } from "../lib/db";
import { verifyGoogleToken } from "../lib/google";

const MIN_PASSWORD = 8;
const MAX_PASSWORD = 128;
const WRONG_LOGIN = "Username atau kata sandi salah. Periksa kembali lalu coba lagi.";

// Bukti bahwa pemilik akun Google ada di depan layar sekarang, bukan sekadar memegang sesi.
const GOOGLE_PROOF_MS = 10 * 60 * 1000;

const isFreshOwner = async (idToken: string, googleSub: string | null) => {
  if (!idToken || !googleSub) return false;
  try {
    const profile = await verifyGoogleToken(idToken);
    return profile?.sub === googleSub && Date.now() - profile.issuedAt < GOOGLE_PROOF_MS;
  } catch {
    return false;
  }
};

const passwordProblem = (password: string) => {
  if (password.length < MIN_PASSWORD) return `Kata sandi minimal ${MIN_PASSWORD} karakter.`;
  if (password.length > MAX_PASSWORD) return `Kata sandi maksimal ${MAX_PASSWORD} karakter.`;
  return null;
};

export const register = async (req: Request, res: Response) => {
  const username = normalizeUsername(req.body?.username);
  const password = String(req.body?.password ?? "");

  if (username.length < 3 || username.length > 100 || /\s/.test(username)) {
    return res.status(400).json({ message: "Username atau email harus 3 sampai 100 karakter tanpa spasi." });
  }
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ message: problem });

  const id = createUser(username, await hashPassword(password));
  if (!id) {
    return res.status(409).json({ message: "Username atau email ini sudah terdaftar. Silakan masuk atau gunakan yang lain." });
  }

  startSession(res, id);
  return res.status(201).json({ username });
};

export const login = async (req: Request, res: Response) => {
  const username = normalizeUsername(req.body?.username);
  const password = String(req.body?.password ?? "");
  if (!username || !password || password.length > MAX_PASSWORD) {
    return res.status(400).json({ message: "Username dan kata sandi wajib diisi." });
  }

  const user = findUser(username);
  // Hash tetap dihitung untuk akun yang tidak ada, supaya waktu respons tidak membocorkannya.
  const valid = user
    ? await checkPassword(password, user.passwordHash)
    : (await hashPassword(password), false);
  if (!user || !valid) return res.status(400).json({ message: WRONG_LOGIN });

  startSession(res, user.id);
  return res.status(200).json({ username });
};

export const google = async (req: Request, res: Response) => {
  const idToken = String(req.body?.credential ?? "");
  if (!idToken) return res.status(400).json({ message: "Token Google tidak ada." });

  let profile;
  try {
    profile = await verifyGoogleToken(idToken);
  } catch (error) {
    console.error("Verifikasi Google gagal:", error instanceof Error ? error.message.slice(0, 200) : error);
    profile = null;
  }
  if (!profile) return res.status(400).json({ message: "Login Google gagal diverifikasi. Coba lagi." });

  const existing = findGoogleUser(profile.sub);
  if (existing) {
    startSession(res, existing.id);
    return res.status(200).json({ username: existing.username, name: profile.name, created: false });
  }

  const username = normalizeUsername(profile.email);
  // Akun berkata sandi tidak digabung otomatis: pembuatnya belum tentu pemilik email itu.
  // Penggabungan butuh kata sandi akun tersebut, sekali saja.
  const owner = findUser(username);
  if (owner) {
    if (owner.googleSub || !owner.passwordHash) {
      return res.status(409).json({ message: "Email ini sudah terhubung ke akun Google lain." });
    }
    const password = String(req.body?.password ?? "");
    if (!password) return res.status(200).json({ needPassword: true, username });
    if (password.length > MAX_PASSWORD || !(await checkPassword(password, owner.passwordHash))) {
      return res.status(400).json({ message: "Kata sandi salah. Periksa kembali lalu coba lagi." });
    }
    linkGoogle(owner.id, profile.sub);
    startSession(res, owner.id);
    return res.status(200).json({ username, name: profile.name, created: false });
  }
  // Akun baru hanya dibuat setelah pengguna menyetujui Syarat & Privasi.
  if (req.body?.consent !== true) return res.status(200).json({ needConsent: true });

  const id = createUser(username, "", profile.sub);
  if (!id) return res.status(409).json({ message: "Akun belum bisa dibuat. Coba lagi." });
  startSession(res, id);
  return res.status(201).json({ username, name: profile.name, created: true });
};

export const logout = (req: Request, res: Response) => {
  endSession(req, res);
  return res.status(200).json({ ok: true });
};

export const me = (req: Request, res: Response) => {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ message: "Belum masuk." });
  const hasPassword = Boolean(findUser(user.username)?.passwordHash);
  return res.status(200).json({ username: user.username, hasPassword });
};

export const changePassword = async (req: Request, res: Response) => {
  const user = res.locals.user as User;
  const current = String(req.body?.currentPassword ?? "");
  const next = String(req.body?.newPassword ?? "");

  const problem = passwordProblem(next);
  if (problem) return res.status(400).json({ message: problem });

  const stored = findUser(user.username);
  if (!stored) return res.status(400).json({ message: "Akun tidak ditemukan." });

  if (stored.passwordHash) {
    if (!(await checkPassword(current, stored.passwordHash))) {
      return res.status(400).json({ message: "Kata sandi lama salah." });
    }
  } else if (!(await isFreshOwner(String(req.body?.credential ?? ""), stored.googleSub))) {
    // Belum ada kata sandi lama, jadi identitas dibuktikan ulang lewat Google.
    return res.status(400).json({ message: "Verifikasi Google belum sah. Klik tombol Google sekali lagi." });
  }

  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(await hashPassword(next), user.id);
  endAllSessions(user.id);
  startSession(res, user.id);
  return res.status(200).json({ ok: true });
};

export const deleteAccount = (req: Request, res: Response) => {
  const user = res.locals.user as User;
  db.prepare("DELETE FROM users WHERE id = ?").run(user.id);
  endSession(req, res);
  return res.status(200).json({ ok: true });
};

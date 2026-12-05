import type { Request, Response } from "express";
import {
  checkPassword,
  createUser,
  currentUser,
  endAllSessions,
  endSession,
  findUser,
  hashPassword,
  normalizeUsername,
  startSession,
} from "../lib/auth";
import type { User } from "../lib/auth";
import { db } from "../lib/db";

const MIN_PASSWORD = 8;
const MAX_PASSWORD = 128;
const WRONG_LOGIN = "Username atau kata sandi salah. Periksa kembali lalu coba lagi.";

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

export const logout = (req: Request, res: Response) => {
  endSession(req, res);
  return res.status(200).json({ ok: true });
};

export const me = (req: Request, res: Response) => {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ message: "Belum masuk." });
  return res.status(200).json({ username: user.username });
};

export const changePassword = async (req: Request, res: Response) => {
  const user = res.locals.user as User;
  const current = String(req.body?.currentPassword ?? "");
  const next = String(req.body?.newPassword ?? "");

  const problem = passwordProblem(next);
  if (problem) return res.status(400).json({ message: problem });

  const stored = findUser(user.username);
  if (!stored || !(await checkPassword(current, stored.passwordHash))) {
    return res.status(400).json({ message: "Kata sandi lama salah." });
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

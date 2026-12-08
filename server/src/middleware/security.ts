import { createHash } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { currentUser } from "../lib/auth";

export const securityHeaders = (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
};

// Tolak permintaan pengubah data yang datang dari situs lain (CSRF).
export const sameSiteOnly = (req: Request, res: Response, next: NextFunction) => {
  const allowed = process.env.CORS_ORIGIN;
  if (
    req.method !== "GET" &&
    req.headers["sec-fetch-site"] === "cross-site" &&
    req.headers.origin !== allowed
  ) {
    return res.status(403).json({ message: "Permintaan dari situs lain ditolak." });
  }
  next();
};

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const user = currentUser(req);
  if (!user) {
    return res.status(401).json({ message: "Sesi kamu sudah berakhir. Silakan masuk lagi." });
  }
  res.locals.user = user;
  next();
};

// Batas jumlah kunci, supaya banjir kunci palsu tidak menghabiskan memori.
const MAX_KEYS = 20_000;

// Pembatas sederhana di memori. Cukup untuk satu proses server; hitungan reset saat restart.
export const rateLimit = (options: {
  windowMs: number;
  max: number;
  message: string;
  key: (req: Request, res: Response) => string;
}) => {
  const hits = new Map<string, { count: number; resetAt: number }>();

  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }, options.windowMs).unref();

  return (req: Request, res: Response, next: NextFunction) => {
    // Kunci bisa berasal dari isian pengguna, jadi disimpan sebagai hash berukuran tetap.
    const key = createHash("sha256").update(options.key(req, res)).digest("base64");
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + options.windowMs };
      hits.delete(key);
      if (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value as string);
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > options.max) {
      res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
      return res.status(429).json({ message: options.message });
    }
    next();
  };
};

// Unggahan ditampung di memori, jadi jumlah proses berat yang berjalan bersamaan dibatasi.
export const concurrencyLimit = (max: number, message: string) => {
  let active = 0;
  return (_req: Request, res: Response, next: NextFunction) => {
    if (active >= max) {
      res.setHeader("Retry-After", "30");
      return res.status(503).json({ message });
    }
    active += 1;
    res.once("close", () => {
      active -= 1;
    });
    next();
  };
};

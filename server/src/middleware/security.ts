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
    const key = options.key(req, res);
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + options.windowMs };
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

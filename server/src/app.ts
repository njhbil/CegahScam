import { existsSync } from "node:fs";
import path from "node:path";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import cors from "cors";
import multer from "multer";
import accountRouter from "./routes/account.routes";
import adminRouter from "./routes/admin.routes";
import analysisRouter from "./routes/analysis.routes";
import authRouter from "./routes/auth.routes";
import emergencyRouter from "./routes/emergency.router";
import supportRouter from "./routes/support.routes";
import visitRouter from "./routes/visit.routes";
import type { User } from "./lib/auth";
import { isUnlimited } from "./lib/quota";
import { quotaGuard } from "./middleware/quota";
import {
  concurrencyLimit,
  rateLimit,
  requireAuth,
  sameSiteOnly,
  securityHeaders,
} from "./middleware/security";

const app = express();

// Di produksi server berada di belakang reverse proxy; IP asli ada di X-Forwarded-For.
app.set("trust proxy", Number(process.env.TRUST_PROXY ?? (process.env.NODE_ENV === "production" ? 1 : 0)));
app.disable("x-powered-by");

// Middleware
app.use(securityHeaders);
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(sameSiteOnly);
// Pagar umum terhadap banjir permintaan dari satu alamat.
app.use(
  "/api",
  rateLimit({
    windowMs: 60_000,
    max: Number(process.env.API_MINUTE_LIMIT || 300),
    message: "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.",
    key: (req) => req.ip ?? "",
  })
);
// Riwayat memuat hasil analisis, jadi batas ukurannya lebih besar dan hanya untuk akun yang sudah masuk.
app.use("/api/account", requireAuth, express.json({ limit: "2mb" }), accountRouter);
app.use(express.json({ limit: "64kb" }));

// Setiap analisis memanggil LLM berbayar: wajib masuk dan dibatasi per akun.
const aiKey = (_req: Request, res: Response) => String((res.locals.user as User).id);
const aiPerMinute = rateLimit({
  windowMs: 60_000,
  max: Number(process.env.AI_MINUTE_LIMIT || 5),
  message: "Terlalu cepat. Tunggu sebentar lalu coba lagi.",
  key: aiKey,
});
const aiPerDay = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: Number(process.env.AI_DAILY_LIMIT || 30),
  message: "Batas pemakaian harian akunmu sudah habis. Coba lagi besok.",
  key: aiKey,
});
// Akun tim tidak kena batas harian. Batas per menit tetap berlaku untuk menjaga AI service.
const aiDaily = (req: Request, res: Response, next: NextFunction) =>
  isUnlimited(res.locals.user as User) ? next() : aiPerDay(req, res, next);
const aiBusy = concurrencyLimit(
  Number(process.env.AI_CONCURRENT_LIMIT || 6),
  "Server sedang ramai. Coba lagi sebentar lagi."
);
const aiGuard = [requireAuth, aiBusy, aiPerMinute, aiDaily];

// Routes
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRouter);
app.use("/api/admin", requireAuth, adminRouter);
app.use("/api/analysis", aiGuard, quotaGuard("analysis"), analysisRouter);
app.use("/api/emergency", aiGuard, quotaGuard("emergency"), emergencyRouter);
app.use("/api/support", supportRouter);
app.use("/api/visit", visitRouter);

// Hasil `npm run build` frontend disajikan dari server yang sama (satu domain).
const frontendDir = path.resolve(process.env.FRONTEND_DIR || "../dist");
const serveFrontend = process.env.NODE_ENV === "production" && existsSync(path.join(frontendDir, "index.html"));

if (serveFrontend) {
  app.use(express.static(frontendDir, { index: false }));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next();
    res.sendFile(path.join(frontendDir, "index.html"));
  });
} else {
  app.get("/", (_, res) => {
    res.send("CegahScam API is running.");
  });
}

app.use((_req, res) => {
  res.status(404).json({ message: "Endpoint not found." });
});

// Express mengenali penangan error dari empat parameternya.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ message: "Ukuran file maksimal 15 MB." });
    }
    return res.status(400).json({ message: "Upload file tidak valid." });
  }

  if (err.message.startsWith("Format file")) {
    return res.status(400).json({ message: err.message });
  }

  console.error(err);
  return res.status(err.status ?? 500).json({ message: "Terjadi kesalahan pada server." });
});

export default app;

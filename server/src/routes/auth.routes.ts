import { Router } from "express";
import {
  changePassword,
  deleteAccount,
  google,
  login,
  logout,
  me,
  register,
} from "../controllers/auth.controller";
import { normalizeUsername } from "../lib/auth";
import { rateLimit, requireAuth } from "../middleware/security";

const router = Router();
const FIFTEEN_MINUTES = 15 * 60 * 1000;
const TOO_MANY = "Terlalu banyak percobaan. Coba lagi dalam 15 menit.";

const perIp = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 30,
  message: TOO_MANY,
  key: (req) => req.ip ?? "",
});

const perAccount = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 10,
  message: TOO_MANY,
  key: (req) => `${req.ip}:${normalizeUsername(req.body?.username)}`,
});

// Batas per akun tanpa melihat IP, karena alamat IP dari header proxy bisa dipalsukan.
const perUsername = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  max: 30,
  message: TOO_MANY,
  key: (req) => normalizeUsername(req.body?.username),
});

router.post("/register", perIp, register);
router.post("/login", perIp, perAccount, perUsername, login);
router.post("/google", perIp, google);
router.post("/logout", logout);
router.get("/me", me);
router.post("/password", perIp, requireAuth, changePassword);
router.delete("/account", requireAuth, deleteAccount);

export default router;

import { Router } from "express";
import { isAdmin } from "../lib/admin";
import type { User } from "../lib/auth";
import { addHistory, importHistory, listHistory } from "../lib/history";
import { FREE_LIMITS, isUnlimited, usedCount } from "../lib/quota";

// Semua rute di sini dipasang setelah requireAuth, jadi data selalu milik akun yang sedang masuk.
const router = Router();

router.get("/quota", (_req, res) => {
  const user = res.locals.user as User;
  res.json({
    unlimited: isUnlimited(user),
    admin: isAdmin(user),
    limits: FREE_LIMITS,
    used: { analysis: usedCount(user.id, "analysis"), emergency: usedCount(user.id, "emergency") },
  });
});

router.get("/history", (_req, res) => {
  res.json(listHistory((res.locals.user as User).id));
});

router.post("/history", (req, res) => {
  const saved = addHistory((res.locals.user as User).id, req.body?.type, req.body?.item);
  if (!saved) return res.status(400).json({ message: "Data riwayat tidak valid." });
  res.status(201).json({ ok: true });
});

router.post("/history/import", (req, res) => {
  res.json({ imported: importHistory((res.locals.user as User).id, req.body) });
});

export default router;

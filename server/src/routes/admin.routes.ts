import { Router } from "express";
import { adminStats, deleteUserHistory, isAdmin, userActivity } from "../lib/admin";
import type { User } from "../lib/auth";

const router = Router();

// Dipasang setelah requireAuth. Akun lain mendapat 404, seolah halamannya tidak ada.
router.use((_req, res, next) => {
  if (!isAdmin(res.locals.user as User)) return res.status(404).json({ message: "Endpoint not found." });
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/stats", (_req, res) => {
  res.json(adminStats());
});

router.get("/users/:id/activity", (req, res) => {
  res.json(userActivity(Number(req.params.id) || 0));
});

router.delete("/users/:id/history", (req, res) => {
  res.json({ deleted: deleteUserHistory(Number(req.params.id) || 0) });
});

export default router;

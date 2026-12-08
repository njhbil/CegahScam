import { Router } from "express";
import { recordVisit } from "../lib/visits";
import { rateLimit } from "../middleware/security";

const router = Router();

const perIp = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 120,
  message: "Terlalu banyak permintaan.",
  key: (req) => req.ip ?? "",
});

router.post("/", perIp, (req, res) => {
  const visitor = String(req.body?.visitor ?? "");
  if (!/^[a-f0-9-]{36}$/.test(visitor)) return res.status(400).json({ message: "Data kunjungan tidak valid." });
  recordVisit(visitor, req.body?.analysis === true);
  res.json({ ok: true });
});

export default router;

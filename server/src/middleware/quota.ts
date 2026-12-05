import type { NextFunction, Request, Response } from "express";
import type { User } from "../lib/auth";
import { FREE_LIMITS, REVISION_LIMIT, currentMonth, isUnlimited, setUsed, usedCount } from "../lib/quota";
import type { QuotaKind } from "../lib/quota";

const LABEL: Record<QuotaKind, string> = { analysis: "cek analisis", emergency: "laporan darurat" };

// Jatah dipesan sebelum memanggil AI, supaya dua permintaan bersamaan tidak sama-sama lolos.
// Kalau prosesnya gagal, jatah dikembalikan.
export const quotaGuard = (kind: QuotaKind) => (req: Request, res: Response, next: NextFunction) => {
  const user = res.locals.user as User;
  if (isUnlimited(user.username)) return next();

  const month = currentMonth();
  const isRevision =
    kind === "emergency" &&
    req.get("x-revisi") === "1" &&
    usedCount(user.id, "emergency", month) > 0 &&
    usedCount(user.id, "revision", month) < REVISION_LIMIT;
  const bucket = isRevision ? "revision" : kind;

  const used = usedCount(user.id, bucket, month);
  if (!isRevision && used >= FREE_LIMITS[kind]) {
    return res.status(403).json({ message: `Kuota gratis ${LABEL[kind]} bulan ini sudah habis.` });
  }
  setUsed(user.id, bucket, used + 1, month);

  let refunded = false;
  const refund = () => {
    if (refunded) return;
    refunded = true;
    setUsed(user.id, bucket, usedCount(user.id, bucket, month) - 1, month);
  };

  // Yang menentukan adalah hasil prosesnya. Memutus koneksi saat AI sedang bekerja
  // tidak mengembalikan jatah, karena biaya AI-nya sudah keluar.
  const end = res.end.bind(res);
  res.end = ((...args: Parameters<typeof end>) => {
    if (res.statusCode >= 400) refund();
    return end(...args);
  }) as typeof res.end;

  // Unggahan yang terputus di tengah jalan belum sampai memanggil AI.
  res.once("close", () => {
    if (!req.complete) refund();
  });
  next();
};

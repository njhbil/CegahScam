import { db } from "./db";
import { today } from "./quota";

// Batas baris per hari, supaya kiriman palsu tidak bisa memenuhi disk.
const DAILY_LIMIT = 20_000;

export const recordVisit = (visitor: string, analysis: boolean) => {
  const date = today();
  const seen = db.prepare("SELECT 1 FROM visits WHERE date = ? AND visitor = ?").get(date, visitor);
  if (!seen) {
    const row = db.prepare("SELECT COUNT(*) AS total FROM visits WHERE date = ?").get(date);
    if (Number(row?.total) >= DAILY_LIMIT) return;
  }
  db.prepare(
    `INSERT INTO visits (date, visitor, analysis) VALUES (?, ?, ?)
     ON CONFLICT (date, visitor) DO UPDATE SET analysis = MAX(analysis, excluded.analysis)`
  ).run(date, visitor, Number(analysis));
};

// Per tanggal: yang membuka web, yang membuka halaman Analisis, dan akun yang benar-benar menganalisis.
export const visitStats = (dates: string[]) => {
  const since = dates[0] ?? today();
  const visits = new Map(
    db
      .prepare("SELECT date, COUNT(*) AS visitors, SUM(analysis) AS opened FROM visits WHERE date >= ? GROUP BY date")
      .all(since)
      .map((row) => [String(row.date), { visitors: Number(row.visitors), opened: Number(row.opened) }])
  );
  const analysed = new Map(
    db
      .prepare(
        "SELECT date, COUNT(DISTINCT user_id) AS total FROM history WHERE type = 'analysis' AND date >= ? GROUP BY date"
      )
      .all(since)
      .map((row) => [String(row.date), Number(row.total)])
  );
  return dates.map((date) => ({ date, visitors: 0, opened: 0, ...visits.get(date), analysed: analysed.get(date) ?? 0 }));
};

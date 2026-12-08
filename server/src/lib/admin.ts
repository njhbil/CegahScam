import { findUser } from "./auth";
import type { User } from "./auth";
import { db } from "./db";
import { today } from "./quota";

const DAY_MS = 24 * 60 * 60 * 1000;
const TREND_DAYS = 14;
const USER_LIMIT = 500;

const adminEmails = () =>
  (process.env.ADMIN_EMAILS || "cegahscam@gmail.com").split(",").map((email) => email.trim().toLowerCase());

// Sama seperti akun tim: email saja tidak cukup, akunnya harus sudah tersambung ke Google.
export const isAdmin = ({ username }: User) =>
  adminEmails().includes(username) && Boolean(findUser(username)?.googleSub);

const grouped = (sql: string) =>
  db
    .prepare(sql)
    .all()
    .map((row) => ({ label: String(row.label ?? "Lainnya"), total: Number(row.total) }));

// Hanya angka dan data akun. Isi pesan dan laporan pengguna tidak pernah dikirim ke sini.
export const adminStats = () => {
  const users = db
    .prepare(
      `SELECT users.username, users.created_at, users.google_sub IS NOT NULL AS google,
              COALESCE(SUM(history.type = 'analysis'), 0) AS analysis,
              COALESCE(SUM(history.type = 'emergency'), 0) AS emergency,
              MAX(history.date) AS last_active
       FROM users LEFT JOIN history ON history.user_id = users.id
       GROUP BY users.id ORDER BY users.created_at DESC`
    )
    .all()
    .map((row) => ({
      username: String(row.username),
      joined: today(Number(row.created_at)),
      google: Boolean(row.google),
      analysis: Number(row.analysis),
      emergency: Number(row.emergency),
      lastActive: row.last_active ? String(row.last_active) : null,
    }));

  const byDay = new Map(
    db
      .prepare(
        `SELECT date, SUM(type = 'analysis') AS analysis, SUM(type = 'emergency') AS emergency
         FROM history WHERE date >= ? GROUP BY date`
      )
      .all(today(Date.now() - (TREND_DAYS - 1) * DAY_MS))
      .map((row) => [String(row.date), { analysis: Number(row.analysis), emergency: Number(row.emergency) }])
  );
  const trend = Array.from({ length: TREND_DAYS }, (_, index) => {
    const date = today(Date.now() - (TREND_DAYS - 1 - index) * DAY_MS);
    return { date, analysis: 0, emergency: 0, ...byDay.get(date) };
  });

  const weekStart = today(Date.now() - 6 * DAY_MS);
  const sum = (key: "analysis" | "emergency") => users.reduce((total, user) => total + user[key], 0);

  return {
    totals: {
      users: users.length,
      newUsers: users.filter((user) => user.joined >= weekStart).length,
      googleUsers: users.filter((user) => user.google).length,
      analysis: sum("analysis"),
      emergency: sum("emergency"),
    },
    trend,
    analysisTypes: grouped(
      `SELECT json_extract(item, '$.typeLabel') AS label, COUNT(*) AS total
       FROM history WHERE type = 'analysis' GROUP BY label ORDER BY total DESC`
    ),
    risks: grouped(
      `SELECT json_extract(item, '$.riskCategory') AS label, COUNT(*) AS total
       FROM history WHERE type = 'analysis' GROUP BY label`
    ),
    emergencyKinds: grouped(
      `SELECT json_extract(item, '$.kind') AS label, COUNT(*) AS total
       FROM history WHERE type = 'emergency' GROUP BY label ORDER BY total DESC`
    ),
    users: users.slice(0, USER_LIMIT),
  };
};

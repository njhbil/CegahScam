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

// Ringkasan: hanya angka dan data akun.
export const adminStats = () => {
  const users = db
    .prepare(
      `SELECT users.id, users.username, users.created_at, users.google_sub IS NOT NULL AS google,
              COALESCE(SUM(history.type = 'analysis'), 0) AS analysis,
              COALESCE(SUM(history.type = 'emergency'), 0) AS emergency,
              MAX(history.date) AS last_active, MAX(history.created_at) AS last_active_at
       FROM users LEFT JOIN history ON history.user_id = users.id
       GROUP BY users.id ORDER BY users.created_at DESC`
    )
    .all()
    .map((row) => ({
      id: Number(row.id),
      username: String(row.username),
      joined: today(Number(row.created_at)),
      joinedAt: Number(row.created_at),
      google: Boolean(row.google),
      analysis: Number(row.analysis),
      emergency: Number(row.emergency),
      lastActive: row.last_active ? String(row.last_active) : null,
      lastActiveAt: row.last_active_at ? Number(row.last_active_at) : null,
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

// Nomor rekening, NIK, kartu, dan telepon disamarkan sebelum keluar dari server.
const mask = (text: string) =>
  text.replace(/\+?\d(?:[ -]?\d){7,}/g, (match) => `${match.slice(0, 4)}****${match.slice(-3)}`);

type Json = Record<string, unknown>;
const asObject = (value: unknown): Json => (value && typeof value === "object" ? (value as Json) : {});
const asText = (value: unknown) =>
  (Array.isArray(value) ? value.filter((entry) => typeof entry === "string").join("\n") : String(value ?? "")).trim();

const details = (type: string, item: Json) => {
  const state = asObject(item.state);
  const result = asObject(state.result);
  const form = asObject(state.form);
  const fields: [string, unknown][] =
    type === "analysis"
      ? [
          ["Yang diperiksa", state.subject || item.input],
          ["Jenis penipuan", result.scam_type],
          ["Alasan", result.reasons],
          ["Saran", result.recommendations],
        ]
      : [
          ["Ringkasan", item.input],
          ["Kanal", form.kanalMedia],
          ["Bank atau dompet", form.jenisBank],
          ["Rekening tujuan", form.nomorRekening],
          ["Pemilik rekening", form.namaPemilikRekening],
          ["Data yang bocor", form.jenisData],
          ["Tindakan pelaku", form.tindakanPelaku],
          ["Status akses", form.statusAkses],
          ["Kronologi", form.detailKronologi || result.ai_kronologi || item.chronology],
        ];
  const rows = fields.map(([label, value]) => ({ label, value: mask(asText(value)) }));
  // Tanggal ditambahkan setelah penyamaran supaya tidak ikut dianggap nomor.
  if (asText(form.tanggalKejadian)) rows.push({ label: "Tanggal kejadian", value: asText(form.tanggalKejadian) });
  return rows.filter((row) => row.value);
};

export const userActivity = (userId: number) =>
  db
    .prepare("SELECT id, type, item, created_at FROM history WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId)
    .map((row) => {
      const item = JSON.parse(String(row.item)) as Json;
      const type = String(row.type);
      return {
        id: String(row.id),
        type,
        at: Number(row.created_at),
        title: asText(type === "analysis" ? item.typeLabel : item.caseLabel) || "Lainnya",
        risk: type === "analysis" ? asText(item.riskCategory) : "",
        details: details(type, item),
      };
    });

// Yang dihapus hanya riwayat. Akun dan hitungan kuota bulan ini tetap.
export const deleteUserHistory = (userId: number) =>
  Number(db.prepare("DELETE FROM history WHERE user_id = ?").run(userId).changes);

import { randomBytes } from "node:crypto";
import { db } from "./db";
import { FREE_LIMITS, currentMonth, setUsed, today, usedCount } from "./quota";
import type { QuotaKind } from "./quota";

const TYPES: QuotaKind[] = ["analysis", "emergency"];
const MAX_ITEMS = 50;
const MAX_ITEM_LENGTH = 64_000;

type Item = Record<string, unknown>;

const isType = (value: unknown): value is QuotaKind => TYPES.includes(value as QuotaKind);

// Isian ini nanti dipakai halaman Riwayat untuk membuat tautan, jadi tujuannya dibatasi.
const validItem = (type: QuotaKind, item: unknown): item is Item => {
  if (!item || typeof item !== "object" || Array.isArray(item)) return false;
  const value = item as Item;
  if (type === "analysis" && !/^\/analysis\/result[a-z]+$/.test(String(value.route))) return false;
  if (type === "emergency" && value.kind !== "data" && value.kind !== "financial") return false;
  return JSON.stringify(value).length <= MAX_ITEM_LENGTH;
};

const insert = (userId: number, type: QuotaKind, id: string, date: string, item: Item, createdAt: number) => {
  const data: Item = { ...item };
  delete data.id;
  delete data.date;
  db.prepare(
    "INSERT OR IGNORE INTO history (user_id, id, type, date, item, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(userId, id, type, date, JSON.stringify(data), createdAt);
};

const trim = (userId: number, type: QuotaKind) => {
  db.prepare(
    `DELETE FROM history WHERE user_id = ? AND type = ? AND id NOT IN (
       SELECT id FROM history WHERE user_id = ? AND type = ? ORDER BY created_at DESC LIMIT ?
     )`
  ).run(userId, type, userId, type, MAX_ITEMS);
};

export const listHistory = (userId: number) => {
  const read = (type: QuotaKind) =>
    db
      .prepare("SELECT id, date, item FROM history WHERE user_id = ? AND type = ? ORDER BY created_at DESC")
      .all(userId, type)
      .map((row) => ({ ...(JSON.parse(String(row.item)) as Item), id: String(row.id), date: String(row.date) }));
  return { analysis: read("analysis"), emergency: read("emergency") };
};

export const addHistory = (userId: number, type: unknown, item: unknown) => {
  if (!isType(type) || !validItem(type, item)) return false;
  insert(userId, type, `${type}-${Date.now()}-${randomBytes(4).toString("hex")}`, today(), item, Date.now());
  trim(userId, type);
  return true;
};

// Riwayat lama yang masih tersimpan di perangkat dipindahkan ke akun.
export const importHistory = (userId: number, source: unknown) => {
  let imported = 0;
  for (const type of TYPES) {
    const entries = (source as Record<string, unknown> | null)?.[type];
    if (!Array.isArray(entries)) continue;
    for (const entry of entries.slice(0, MAX_ITEMS)) {
      const { id, date } = (entry ?? {}) as { id?: unknown; date?: unknown };
      if (!/^[\w-]{1,60}$/.test(String(id)) || !/^\d{4}-\d{2}-\d{2}$/.test(String(date))) continue;
      if (!validItem(type, entry)) continue;
      const stamp = Number(String(id).split("-")[1]);
      const createdAt = stamp > 0 && stamp <= Date.now() ? stamp : Date.parse(String(date)) || Date.now();
      insert(userId, type, String(id), String(date), entry, createdAt);
      imported += 1;
    }
    trim(userId, type);

    // Pemakaian bulan ini dari perangkat lain ikut dihitung. Angkanya hanya bisa naik.
    const row = db
      .prepare("SELECT COUNT(*) AS total FROM history WHERE user_id = ? AND type = ? AND date LIKE ?")
      .get(userId, type, `${currentMonth()}-%`);
    const seen = Math.min(Number(row?.total ?? 0), FREE_LIMITS[type]);
    if (seen > usedCount(userId, type)) setUsed(userId, type, seen);
  }
  return imported;
};

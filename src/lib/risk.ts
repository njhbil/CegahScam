// Kategori risiko berasal dari model AI, jadi tulisannya tidak selalu sesuai daftar
// (misalnya "Aman"). Kalau tidak dikenal, tingkatnya ditentukan dari skor.

import type { RiskCategory } from "./historyDummy";

export type RiskLevel = "low" | "medium" | "high";

const CATEGORIES: Record<string, RiskCategory> = {
  "tidak ada indikasi": "Tidak Ada Indikasi",
  aman: "Tidak Ada Indikasi",
  rendah: "Rendah",
  sedang: "Sedang",
  tinggi: "Tinggi",
  "sangat tinggi": "Sangat Tinggi",
};

// Batas skor mengikuti pedoman di prompt layanan AI.
function fromScore(score: number): RiskCategory {
  if (score >= 80) return "Sangat Tinggi";
  if (score >= 60) return "Tinggi";
  if (score >= 40) return "Sedang";
  if (score >= 20) return "Rendah";
  return "Tidak Ada Indikasi";
}

export function riskCategory(category: unknown, score: unknown): RiskCategory {
  const known = typeof category === "string" ? CATEGORIES[category.trim().toLowerCase()] : undefined;
  return known ?? fromScore(Number(score) || 0);
}

export function riskLevel(category: unknown, score: unknown): RiskLevel {
  const name = riskCategory(category, score);
  if (name === "Tinggi" || name === "Sangat Tinggi") return "high";
  return name === "Sedang" ? "medium" : "low";
}

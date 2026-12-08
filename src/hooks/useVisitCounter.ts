import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { apiUrl } from "../lib/api";

const KEY = "cegahscam:visit";

type Visit = { date: string; visitor: string; web: boolean; analysis: boolean };

// Nomor acaknya berganti tiap hari (WIB), jadi pengunjung tidak bisa dilacak antar hari.
function todayVisit(): Visit {
  const date = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Visit | null;
  return saved?.date === date ? saved : { date, visitor: crypto.randomUUID(), web: false, analysis: false };
}

// Dikirim paling banyak dua kali sehari: saat pertama membuka web dan saat pertama membuka Analisis.
export default function useVisitCounter() {
  const { pathname } = useLocation();

  useEffect(() => {
    const analysis = pathname.startsWith("/analysis");
    try {
      const visit = todayVisit();
      if (visit.web && (visit.analysis || !analysis)) return;
      localStorage.setItem(KEY, JSON.stringify({ ...visit, web: true, analysis: visit.analysis || analysis }));
      void fetch(apiUrl("/api/visit"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitor: visit.visitor, analysis }),
      }).catch(() => undefined);
    } catch {
      // Penyimpanan browser diblokir: kunjungan tidak dihitung.
    }
  }, [pathname]);
}

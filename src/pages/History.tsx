import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/auth";
import BackLink from "../components/BackLink";
import robotTidur from "../assets/Robots/robot-tidur.webp";
import {
  dummyAnalysisHistory,
  dummyEmergencyHistory,
} from "../lib/historyDummy";
import type { RiskCategory } from "../lib/historyDummy";
import { fetchHistory } from "../lib/history";
import type { History as HistoryData } from "../lib/history";
import { isDemoAccount } from "../lib/accounts";
import { riskCategory } from "../lib/risk";

type TabKey = "emergency" | "analytic";

type Row = {
  id: string;
  date: string;
  title: string;
  input: string;
  detail: ReactNode;
  action: ReactNode;
};

type Column = { label: string; width: string };

const tabs: {
  key: TabKey;
  label: string;
  columns: [date: Column, title: Column, input: Column, detail: Column, action: Column];
  emptyTitle: string;
  emptyText: string;
  cta: { to: string; label: string };
}[] = [
  {
    key: "emergency",
    label: "Darurat",
    columns: [
      { label: "Tanggal", width: "13%" },
      { label: "Kasus", width: "17%" },
      { label: "Data masukan", width: "23%" },
      { label: "Kronologi", width: "35%" },
      { label: "Laporan", width: "12%" },
    ],
    emptyTitle: "Belum ada laporan darurat",
    emptyText: "Laporan yang kamu buat akan tersimpan dan muncul di sini.",
    cta: { to: "/emergency", label: "Buat laporan" },
  },
  {
    key: "analytic",
    label: "Analisis",
    columns: [
      { label: "Tanggal", width: "13%" },
      { label: "Tipe analisis", width: "17%" },
      { label: "Data masukan", width: "36%" },
      { label: "Hasil", width: "22%" },
      { label: "Detail", width: "12%" },
    ],
    emptyTitle: "Belum ada riwayat analisis",
    emptyText: "Hasil analisis chat, nomor, atau tangkapan layar akan muncul di sini.",
    cta: { to: "/analysis", label: "Mulai analisis" },
  },
];

const RISK_STYLE: Record<RiskCategory, string> = {
  "Tidak Ada Indikasi": "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  Rendah: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  Sedang: "bg-amber-50 text-amber-800 ring-amber-600/25",
  Tinggi: "bg-red-50 text-red-700 ring-red-600/20",
  "Sangat Tinggi": "bg-red-50 text-red-700 ring-red-600/20",
};

function RiskResult({ category, score }: { category: string; score: number }) {
  const name = riskCategory(category, score);
  return (
    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${RISK_STYLE[name]}`}>
        {name}
      </span>
      <span className="whitespace-nowrap text-xs tabular-nums text-[#5B6B7C]">Skor {score}/100</span>
    </span>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(
    new Date(year, month - 1, day),
  );
}

const clampText = "line-clamp-2 break-words leading-relaxed";

function ViewLink({ to, state, label }: { to: string; state: unknown; label: string }) {
  return (
    <Link
      to={to}
      state={state}
      aria-label={label}
      className="inline-block rounded-lg border border-[#B9C8DA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F6FA8] transition-colors hover:border-[#2b86c4] hover:bg-[#2b86c4] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/25"
    >
      Lihat
    </Link>
  );
}

function buildRows(tab: TabKey, data: HistoryData): Row[] {
  if (tab === "emergency") {
    return data.emergency.map((item) => ({
      id: item.id,
      date: item.date,
      title: item.caseLabel,
      input: item.input,
      detail: <span className={clampText}>{item.chronology}</span>,
      action: (
        <ViewLink
          to={`/report/${item.kind}`}
          state={item.state}
          label={`Lihat laporan ${item.caseLabel} tanggal ${formatDate(item.date)}`}
        />
      ),
    }));
  }

  return data.analysis.map((item) => ({
    id: item.id,
    date: item.date,
    title: item.typeLabel,
    input: item.input,
    detail: <RiskResult category={item.riskCategory} score={item.riskScore} />,
    action: (
      <ViewLink
        to={item.route}
        state={item.state}
        label={`Lihat hasil analisis ${item.typeLabel} tanggal ${formatDate(item.date)}`}
      />
    ),
  }));
}

export default function History() {
  const [activeTab, setActiveTab] = useState<TabKey>("emergency");
  const { username } = useAuth();
  const current = tabs.find((tab) => tab.key === activeTab) ?? tabs[0];
  const isDemo = isDemoAccount(username);
  const [loaded, setLoaded] = useState<(HistoryData & { offline: boolean }) | null>(null);

  useEffect(() => {
    if (!username) return;
    let active = true;
    void fetchHistory(username).then((next) => {
      if (active) setLoaded(next);
    });
    return () => {
      active = false;
    };
  }, [username]);

  const own = loaded ?? { analysis: [], emergency: [], offline: false };
  const data: HistoryData = {
    analysis: isDemo ? [...own.analysis, ...dummyAnalysisHistory] : own.analysis,
    emergency: isDemo ? [...own.emergency, ...dummyEmergencyHistory] : own.emergency,
  };
  const rows = buildRows(current.key, data);
  const [dateColumn, titleColumn, inputColumn, detailColumn, actionColumn] = current.columns;

  return (
    <main className="flex w-full flex-1 justify-center px-4 pb-16 pt-24 sm:pt-28">
      <div className="relative w-full max-w-[1160px]">
        <div className="mb-4 sm:absolute sm:left-0 sm:top-0 sm:mb-0">
          <BackLink to="/" label="Beranda" />
        </div>
        <h1 className="text-center text-[26px] font-bold leading-tight text-[#446685] sm:text-[32px] lg:text-[40px]">
          Riwayat
        </h1>
        <p className="mt-2 text-center text-sm text-[#3F4E5E] sm:text-[15px]">
          {username
            ? `Semua laporan dan analisis dari ${username}`
            : "Semua laporan dan analisis yang pernah kamu buat"}
        </p>

        {/* Tab */}
        <div
          role="tablist"
          aria-label="Jenis riwayat"
          className="mx-auto mt-8 flex w-full max-w-[420px] gap-1.5 rounded-2xl bg-white/60 p-1.5 shadow-md"
        >
          {tabs.map((tab) => {
            const isActive = tab.key === activeTab;
            const count = tab.key === "emergency" ? data.emergency.length : data.analysis.length;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                id={`tab-${tab.key}`}
                aria-selected={isActive}
                aria-controls="history-panel"
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/25 ${
                  isActive
                    ? "bg-[#47a8e4] text-white shadow-lg"
                    : "text-[#446685] hover:bg-white/80"
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span className={`ml-1.5 text-xs ${isActive ? "text-white/80" : "text-[#5E83A5]"}`}>
                    ({count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {isDemo && (
          <p className="mt-4 text-center text-xs text-[#5E83A5]">
            Akun demo: sebagian isi tabel di bawah adalah data contoh.
          </p>
        )}

        {own.offline && (
          <p role="status" className="mt-4 text-center text-sm text-amber-800">
            Riwayat akunmu belum bisa dimuat. Yang tampil hanya yang tersimpan di perangkat ini.
          </p>
        )}

        {/* Panel */}
        <section
          id="history-panel"
          role="tabpanel"
          aria-labelledby={`tab-${current.key}`}
          className="mt-4 overflow-hidden rounded-2xl border border-[#D5DEEA] bg-white shadow-sm"
        >
          {rows.length > 0 && (
            <ul aria-label={`Riwayat ${current.label}`} className="divide-y divide-[#E3E9F1] md:hidden">
              {rows.map((row) => (
                <li key={row.id} className="flex flex-col gap-3 px-5 py-4 text-sm text-[#3F4E5E]">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-semibold text-[#26384A]">{row.title}</span>
                    <span className="shrink-0 text-xs tabular-nums text-[#5B6B7C]">{formatDate(row.date)}</span>
                  </div>
                  <span className={clampText}>{row.input}</span>
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">{row.detail}</div>
                    <div className="shrink-0">{row.action}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {rows.length > 0 && (
            <table className="hidden w-full table-fixed border-collapse text-left text-sm text-[#3F4E5E] md:table">
              <caption className="sr-only">Riwayat {current.label}</caption>
              <colgroup>
                {current.columns.map((column) => (
                  <col key={column.label} style={{ width: column.width }} />
                ))}
              </colgroup>
              <thead className="border-b border-[#D5DEEA] bg-[#F4F7FB] text-[13px] text-[#4A5C70]">
                <tr>
                  {[dateColumn, titleColumn, inputColumn, detailColumn].map((column) => (
                    <th key={column.label} scope="col" className="px-4 py-3 font-semibold first:pl-6">
                      {column.label}
                    </th>
                  ))}
                  <th scope="col" className="py-3 pl-4 pr-6 text-right font-semibold">
                    {actionColumn.label}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E9F1]">
                {rows.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-[#F8FAFD]">
                    <td className="py-4 pl-6 pr-4 tabular-nums text-[#5B6B7C]">{formatDate(row.date)}</td>
                    <td className="px-4 py-4 font-semibold text-[#26384A]">{row.title}</td>
                    <td className="px-4 py-4">
                      <span className={clampText}>{row.input}</span>
                    </td>
                    <td className="px-4 py-4">{row.detail}</td>
                    <td className="py-4 pl-4 pr-6 text-right">{row.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!loaded && (
            <p role="status" className="px-6 py-16 text-center text-sm text-[#3F4E5E]">
              Memuat riwayat...
            </p>
          )}

          {loaded && rows.length === 0 && (
            <div className="flex flex-col items-center px-6 pb-14 pt-10 text-center sm:pb-20 sm:pt-12">
              <img
                src={robotTidur}
                alt=""
                aria-hidden="true"
                className="mb-4 h-32 w-auto object-contain sm:h-36"
              />
              <p className="text-lg font-bold text-[#446685]">{current.emptyTitle}</p>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#3F4E5E]">
                {current.emptyText}
              </p>
              <Link
                to={current.cta.to}
                className="mt-6 rounded-2xl bg-[#2b86c4] px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-[#47a8e4] hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/25"
              >
                {current.cta.label}
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

import { Fragment, useEffect, useState } from "react";
import robotLaptop from "../assets/Robots/robot-laptop.webp";
import AdminActivity from "../components/AdminActivity";
import BackLink from "../components/BackLink";
import Robot from "../components/Robot";
import usePageTitle from "../hooks/usePageTitle";
import { apiUrl } from "../lib/api";
import { errorMessage, readApiResponse } from "../lib/apiResponse";
import NotFound from "./NotFound";

type Group = { label: string; total: number };
type Day = { date: string; analysis: number; emergency: number };
type Visit = { date: string; visitors: number; opened: number; analysed: number };
type Account = {
  id?: number;
  username: string;
  joined: string;
  joinedAt?: number;
  google: boolean;
  analysis: number;
  emergency: number;
  lastActive: string | null;
  lastActiveAt?: number | null;
};
type Stats = {
  totals: { users: number; newUsers: number; googleUsers: number; analysis: number; emergency: number };
  trend: Day[];
  visits?: Visit[];
  analysisTypes: Group[];
  risks: Group[];
  emergencyKinds: Group[];
  users: Account[];
};

const RISK_ORDER = ["Sangat Tinggi", "Tinggi", "Sedang", "Rendah", "Tidak Ada Indikasi"];
const KIND_LABEL: Record<string, string> = { data: "Kebocoran data", financial: "Kerugian uang" };
const CARD = "rounded-[28px] bg-white/70 p-5 shadow-md sm:p-7";

const formatDate = (value: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  new Intl.DateTimeFormat("id-ID", options).format(new Date(`${value}T00:00:00`));

const clock = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

function Moment({ date, at }: { date: string; at?: number | null }) {
  return (
    <>
      <span className="block">{formatDate(date)}</span>
      {at && <span className="text-xs text-[#5B6B7B]">{clock.format(at)} WIB</span>}
    </>
  );
}

function Total({ label, value, note }: { label: string; value: number; note: string }) {
  return (
    <div className="px-2 py-4 sm:px-7 sm:py-1">
      <dt className="text-sm font-semibold text-[#446685]">{label}</dt>
      <dd className="mt-1 text-[34px] font-bold leading-none tabular-nums text-[#26384A]">
        {value.toLocaleString("id-ID")}
      </dd>
      <dd className="mt-2 text-[13px] text-[#5B6B7B]">{note}</dd>
    </div>
  );
}

type Series = { label: string; color: string; values: number[] };

function BarChart({ title, dates, series }: { title: string; dates: string[]; series: Series[] }) {
  const peak = Math.max(1, ...series.flatMap((item) => item.values));
  const height = (value: number) => ({ height: value ? `${Math.max(4, (value / peak) * 100)}%` : "0" });

  return (
    <section className={CARD}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#26384A]">{title}</h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[#3F4E5E]">
          {series.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${item.color}`} />
              {item.label}
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-1 text-[13px] text-[#5B6B7B]">Tertinggi {peak.toLocaleString("id-ID")} per hari.</p>
      <ol className="mt-5 flex h-40 items-end gap-1 border-b border-[#D5DEEA] sm:gap-2.5">
        {dates.map((date, day) => {
          const text = `${formatDate(date, { day: "numeric", month: "long" })}: ${series
            .map((item) => `${item.values[day]} ${item.label.toLowerCase()}`)
            .join(", ")}`;
          return (
            <li key={date} title={text} className="flex h-full flex-1 items-end justify-center gap-px sm:gap-0.5">
              <span className="sr-only">{text}</span>
              {series.map((item) => (
                <span
                  key={item.label}
                  aria-hidden="true"
                  style={height(item.values[day])}
                  className={`flex-1 rounded-t-sm sm:max-w-4 ${item.color}`}
                />
              ))}
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className="mt-2 flex justify-between text-xs tabular-nums text-[#5B6B7B]">
        <span>{formatDate(dates[0], { day: "numeric", month: "short" })}</span>
        <span>Hari ini</span>
      </div>
    </section>
  );
}

function Visitors({ days }: { days: Visit[] }) {
  const now = days[days.length - 1];
  return (
    <>
      <dl className={`${CARD} grid divide-y divide-[#D5DEEA] sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-0`}>
        <Total label="Pengunjung hari ini" value={now.visitors} note="Termasuk yang belum masuk" />
        <Total label="Membuka Analisis" value={now.opened} note="Pengunjung hari ini yang ke halaman Analisis" />
        <Total label="Melakukan analisis" value={now.analysed} note="Akun yang menganalisis hari ini" />
      </dl>
      <BarChart
        title="Pengunjung 14 hari terakhir"
        dates={days.map((day) => day.date)}
        series={[
          { label: "Pengunjung", color: "bg-[#ADCEFF]", values: days.map((day) => day.visitors) },
          { label: "Buka Analisis", color: "bg-[#2b86c4]", values: days.map((day) => day.opened) },
          { label: "Menganalisis", color: "bg-[#26384A]", values: days.map((day) => day.analysed) },
        ]}
      />
    </>
  );
}

function Breakdown({ title, items }: { title: string; items: Group[] }) {
  const total = items.reduce((sum, item) => sum + item.total, 0);
  return (
    <section className={CARD}>
      <h2 className="text-lg font-bold text-[#26384A]">{title}</h2>
      {total === 0 && <p className="mt-3 text-sm text-[#3F4E5E]">Belum ada data.</p>}
      <ul className="mt-4 flex flex-col gap-3.5">
        {items.map((item) => (
          <li key={item.label}>
            <div className="flex justify-between gap-3 text-sm text-[#3F4E5E]">
              <span>{item.label}</span>
              <span className="font-semibold tabular-nums text-[#26384A]">{item.total.toLocaleString("id-ID")}</span>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-2 rounded-full bg-[#EAF2FF]">
              <div className="h-full rounded-full bg-[#2b86c4]" style={{ width: `${(item.total / total) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Accounts({ users, total }: { users: Account[]; total: number }) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const shown = users.filter((user) => user.username.includes(query.trim().toLowerCase()));

  return (
    <section className="overflow-hidden rounded-2xl border border-[#D5DEEA] bg-white shadow-sm">
      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-lg font-bold text-[#26384A]">Pengguna</h2>
          <p className="text-[13px] text-[#5B6B7B]">
            {users.length < total ? `${users.length} akun terbaru dari ${total}` : `${total} akun, terbaru di atas`}. Klik akun untuk melihat aktivitasnya.
          </p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Cari pengguna"
          placeholder="Cari email atau username"
          className="w-full rounded-2xl border border-[#D5DEEA] bg-[#F4F7FB] px-4 py-2.5 text-sm text-[#26384A] placeholder:text-[#5B6B7B] focus:border-[#2b86c4] focus:outline-none focus:ring-4 focus:ring-[#47a8e4]/25 sm:w-72"
        />
      </div>

      {shown.length === 0 ? (
        <p className="border-t border-[#D5DEEA] px-6 py-10 text-center text-sm text-[#3F4E5E]">
          Tidak ada akun yang cocok.
        </p>
      ) : (
        <div className="max-h-[480px] overflow-auto border-t border-[#D5DEEA]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm text-[#3F4E5E]">
            <caption className="sr-only">Daftar pengguna</caption>
            <thead className="sticky top-0 bg-[#F4F7FB] text-[13px] text-[#4A5C70]">
              <tr>
                <th scope="col" className="py-3 pl-6 pr-4 font-semibold">Akun</th>
                <th scope="col" className="px-4 py-3 font-semibold">Daftar</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Analisis</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Darurat</th>
                <th scope="col" className="py-3 pl-4 pr-6 font-semibold">Terakhir aktif</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E9F1]">
              {shown.map((user) => (
                <Fragment key={user.username}>
                <tr className="transition-colors hover:bg-[#F8FAFD]">
                  <td className="py-3 pl-6 pr-4">
                    <button
                      type="button"
                      aria-expanded={openId === user.id}
                      onClick={() => setOpenId(openId === user.id ? null : (user.id ?? null))}
                      className="block rounded text-left font-semibold text-[#26384A] underline decoration-[#ADCEFF] underline-offset-4 hover:text-[#2b86c4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8e4]/60"
                    >
                      {user.username}
                    </button>
                    <span className="text-xs text-[#5B6B7B]">{user.google ? "Google" : "Kata sandi"}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">
                    <Moment date={user.joined} at={user.joinedAt} />
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{user.analysis}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{user.emergency}</td>
                  <td className="whitespace-nowrap py-3 pl-4 pr-6 tabular-nums">
                    {user.lastActive ? <Moment date={user.lastActive} at={user.lastActiveAt} /> : "Belum pernah"}
                  </td>
                </tr>
                {openId !== null && openId === user.id && (
                  <tr>
                    <td colSpan={5} className="bg-[#F4F7FB] px-6 py-4">
                      <AdminActivity userId={openId} />
                    </td>
                  </tr>
                )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function Admin() {
  usePageTitle("Pantauan Admin - CegahScam");
  const [stats, setStats] = useState<Stats | null>(null);
  const [denied, setDenied] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);

  // Menaikkan angka ini memuat ulang data.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    fetch(apiUrl("/api/admin/stats"))
      .then(async (res) => {
        // Server menjawab 404 untuk akun yang bukan admin.
        if (res.status === 404) return active && setDenied(true);
        const next = await readApiResponse<Stats>(res);
        if (!active) return;
        setStats(next);
        setUpdatedAt(Date.now());
        setError("");
      })
      .catch((problem) => active && setError(errorMessage(problem)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [version]);

  if (denied) return <NotFound />;

  return (
    <main className="flex w-full flex-1 justify-center px-4 pb-16 pt-24 sm:pt-28">
      <div className="w-full max-w-[1160px]">
        <BackLink to="/" label="Beranda" />

        <header className="mt-4 grid items-center gap-4 rounded-[32px] bg-white/50 px-6 py-8 shadow-md sm:rounded-[44px] sm:px-10 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8 lg:px-16">
          <div className="text-center md:text-left">
            <h1 className="text-balance text-[32px] font-bold leading-[1.08] tracking-tight text-[#26384A] sm:text-[44px] lg:text-[52px]">
              Radar{" "}
              <span className="relative inline-block">
                CegahScam
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 24"
                  preserveAspectRatio="none"
                  className="absolute -bottom-1 left-0 h-[0.3em] w-full overflow-visible"
                >
                  <path
                    d="M4 16 C 60 4, 120 22, 180 10 S 270 8, 296 14"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-[#3F4E5E] sm:text-[17px] md:mx-0">
              Siapa yang kita lindungi, apa yang mereka curigai, dan kapan mereka butuh pertolongan.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setLoading(true);
                  setVersion((value) => value + 1);
                }}
                className="flex items-center gap-2 rounded-2xl bg-[#2b86c4] px-6 py-3 text-[15px] font-semibold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-[#47a8e4] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/25 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6" />
                </svg>
                {loading ? "Memuat..." : "Perbarui data"}
              </button>
              {updatedAt && (
                <p role="status" className="text-[13px] tabular-nums text-[#5B6B7B]">
                  Diperbarui pukul {clock.format(updatedAt)} WIB
                </p>
              )}
            </div>
          </div>
          <Robot
            src={robotLaptop}
            alt="Maskot CegahScam memantau lewat laptop"
            motion="float"
            className="order-first mx-auto h-40 w-auto object-contain sm:h-48 md:order-none md:h-60"
          />
        </header>

        {error && (
          <p role="alert" className="mt-5 rounded-2xl bg-[#FEE2E2] p-4 text-center text-sm text-[#B91C1C]">
            {error}
          </p>
        )}

        {stats && (
          <div className="mt-6 flex flex-col gap-5">
            <dl className={`${CARD} grid divide-y divide-[#D5DEEA] sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-0`}>
              <Total
                label="Total pengguna"
                value={stats.totals.users}
                note={`${stats.totals.newUsers} baru dalam 7 hari, ${stats.totals.googleUsers} lewat Google`}
              />
              <Total label="Total analisis" value={stats.totals.analysis} note="Nomor, chat, dan tangkapan layar" />
              <Total label="Total laporan darurat" value={stats.totals.emergency} note="Kebocoran data dan kerugian uang" />
            </dl>

            {stats.visits && <Visitors days={stats.visits} />}

            <BarChart
              title="Analisis dan darurat 14 hari terakhir"
              dates={stats.trend.map((day) => day.date)}
              series={[
                { label: "Analisis", color: "bg-[#2b86c4]", values: stats.trend.map((day) => day.analysis) },
                { label: "Darurat", color: "bg-[#F59E0B]", values: stats.trend.map((day) => day.emergency) },
              ]}
            />

            <div className="grid gap-5 md:grid-cols-3">
              <Breakdown title="Jenis analisis" items={stats.analysisTypes} />
              <Breakdown
                title="Tingkat risiko"
                items={[...stats.risks].sort((a, b) => RISK_ORDER.indexOf(a.label) - RISK_ORDER.indexOf(b.label))}
              />
              <Breakdown
                title="Kasus darurat"
                items={stats.emergencyKinds.map((item) => ({ ...item, label: KIND_LABEL[item.label] ?? item.label }))}
              />
            </div>

            <Accounts users={stats.users} total={stats.totals.users} />

            <p className="text-center text-[13px] leading-relaxed text-[#5B6B7B]">
              Angka analisis dan darurat dihitung dari riwayat yang tersimpan, paling banyak 50 per jenis untuk tiap
              akun. Akun yang sudah dihapus tidak ikut dihitung. Pengunjung dihitung per browser per hari, sejak fitur ini
              dipasang. Isi riwayat adalah data pribadi pengguna, jadi buka
              seperlunya dan jangan disebarkan.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

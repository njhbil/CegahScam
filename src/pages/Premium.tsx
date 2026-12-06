import { useState } from "react";
import { Link } from "react-router-dom";
import BackLink from "../components/BackLink";
import perisai from "../assets/Robots/robot-perisai.webp";
import usePageTitle from "../hooks/usePageTitle";
import { useAuth } from "../context/auth";

// Rancangan paket. Harga dan isi masih bisa berubah sebelum pembayaran dibuka.
type Billing = "bulanan" | "tahunan";

const FREE_FEATURES = [
  "3 cek analisis per bulan",
  "1 laporan darurat per bulan, lengkap dengan PDF",
  "Riwayat, materi edukasi, dan kuis",
];

const TOPUP_FEATURES = [
  "Tambahan 10 cek analisis dan 1 laporan darurat",
  "Berlaku 30 hari sejak dibeli",
  "Tanpa langganan, beli saat perlu",
];

const PREMIUM_FEATURES = [
  "100 cek analisis per bulan, cukup untuk 3 cek sehari",
  "Laporan darurat tanpa batas",
  "Semua fitur Waspada tetap termasuk",
  "Berhenti kapan saja tanpa biaya tambahan",
];

const PRICES: Record<Billing, { price: string; note: string; value: string }> = {
  bulanan: { price: "Rp15.000", note: "per bulan", value: "Sekitar Rp150 per cek, 3x lebih hemat dari Siaga" },
  tahunan: { price: "Rp150.000", note: "per tahun", value: "Setara Rp12.500 per bulan, hemat Rp30.000" },
};

type Tone = "muted" | "blue" | "light";

const CHECK_COLOR: Record<Tone, string> = {
  muted: "text-[#5E83A5]",
  blue: "text-[#2b86c4]",
  light: "text-[#8CCBF2]",
};

function Check({ tone }: { tone: Tone }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${CHECK_COLOR[tone]}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function Features({ items, tone }: { items: string[]; tone: Tone }) {
  return (
    <ul className="mt-7 flex flex-col gap-3.5 text-[15px] leading-snug">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Check tone={tone} />
          {item}
        </li>
      ))}
    </ul>
  );
}

function SoonButton({ dark = false }: { dark?: boolean }) {
  return (
    <button
      type="button"
      disabled
      className={`w-full cursor-not-allowed rounded-2xl py-3 text-sm font-semibold ${
        dark ? "bg-white/15 text-white" : "bg-[#E3ECF5] text-[#4A6B8A]"
      }`}
    >
      Segera hadir
    </button>
  );
}

export default function Premium() {
  usePageTitle("Paket Premium - CegahScam");
  const { IsLoggedIn } = useAuth();
  const [billing, setBilling] = useState<Billing>("bulanan");

  return (
    <main className="flex w-full flex-1 justify-center px-4 pb-16 pt-24 sm:pt-28">
      <div className="relative w-full max-w-[1080px]">
        <div className="mb-4 sm:absolute sm:left-0 sm:top-0 sm:mb-0">
          <BackLink to="/" label="Beranda" />
        </div>

        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-balance text-[28px] font-bold leading-tight text-[#183B56] sm:text-[36px] lg:text-[44px]">
            Cek dulu sebelum percaya
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-balance text-base leading-relaxed text-[#3F4E5E] sm:text-lg">
            Mulai gratis. Kalau pesan dan telepon mencurigakan makin sering masuk, Perisai
            menemanimu memeriksa semuanya tanpa takut kehabisan kuota.
          </p>
        </header>

        <div className="mt-12 grid gap-6 md:grid-cols-[1fr_1fr_1.2fr] md:items-stretch lg:mt-14">
          {/* Gratis */}
          <section className="flex flex-col rounded-[28px] bg-white/60 px-6 py-8 shadow-md sm:px-8">
            <h2 className="text-2xl font-bold text-[#183B56]">Waspada</h2>
            <p className="mt-1.5 text-[15px] leading-snug text-[#3F4E5E]">
              Cukup untuk pesan yang sesekali bikin ragu.
            </p>
            <p className="mt-7 text-[34px] font-bold leading-none tracking-tight text-[#183B56]">
              Rp0
              <span className="ml-2 text-sm font-medium tracking-normal text-[#4A6B8A]">selamanya</span>
            </p>
            <p className="mt-2 text-[13px] text-[#4A6B8A]">Kuota diperbarui setiap tanggal 1</p>
            <div className="text-[#26384A]">
              <Features items={FREE_FEATURES} tone="muted" />
            </div>
            <div className="mt-auto pt-8">
              {IsLoggedIn ? (
                <p className="rounded-2xl bg-[#EAF2FF] py-3 text-center text-sm font-semibold text-[#1F4E79]">
                  Paket kamu sekarang
                </p>
              ) : (
                <Link
                  to="/register"
                  className="block w-full rounded-2xl bg-[#2b86c4] py-3 text-center text-sm font-semibold text-white transition hover:bg-[#47a8e4] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/30"
                >
                  Daftar gratis
                </Link>
              )}
            </div>
          </section>

          {/* Isi ulang */}
          <section className="flex flex-col rounded-[28px] bg-white px-6 py-8 shadow-md sm:px-8">
            <h2 className="text-2xl font-bold text-[#183B56]">Siaga</h2>
            <p className="mt-1.5 text-[15px] leading-snug text-[#3F4E5E]">
              Kuota habis saat ada yang mencurigakan? Tambah tanpa berlangganan.
            </p>
            <p className="mt-7 text-[34px] font-bold leading-none tracking-tight text-[#183B56]">
              Rp5.000
              <span className="ml-2 text-sm font-medium tracking-normal text-[#4A6B8A]">sekali beli</span>
            </p>
            <p className="mt-2 text-[13px] text-[#4A6B8A]">Sekitar Rp500 per cek</p>
            <div className="text-[#26384A]">
              <Features items={TOPUP_FEATURES} tone="blue" />
            </div>
            <div className="mt-auto pt-8">
              <SoonButton />
            </div>
          </section>

          {/* Premium */}
          <section className="flex flex-col rounded-[28px] bg-[#183B56] px-6 py-8 text-white shadow-xl shadow-[#183B56]/25 sm:px-8 md:py-10">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-3xl font-bold">Perisai</h2>
                <p className="mt-1.5 text-[15px] leading-snug text-[#C9DCEC]">
                  Untuk kamu yang sering jadi sasaran pesan dan telepon penipu.
                </p>
              </div>
              <img
                src={perisai}
                alt=""
                aria-hidden="true"
                className="pointer-events-none h-24 w-auto shrink-0 object-contain"
              />
            </div>

            <div
              role="radiogroup"
              aria-label="Periode tagihan"
              className="mt-6 flex w-fit gap-1 rounded-full bg-white/10 p-1"
            >
              {(["bulanan", "tahunan"] as Billing[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={billing === option}
                  onClick={() => setBilling(option)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                    billing === option ? "bg-white text-[#183B56]" : "text-[#C9DCEC] hover:text-white"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <p className="mt-5 text-[44px] font-bold leading-none tracking-tight">
              {PRICES[billing].price}
              <span className="ml-2 text-base font-medium tracking-normal text-[#C9DCEC]">
                {PRICES[billing].note}
              </span>
            </p>
            <p className="mt-3 text-sm font-semibold text-[#8EE3B8]">{PRICES[billing].value}</p>

            <Features items={PREMIUM_FEATURES} tone="light" />

            <div className="mt-auto pt-8">
              <SoonButton dark />
            </div>
          </section>
        </div>

        <p className="mx-auto mt-8 max-w-xl text-balance text-center text-[13px] leading-relaxed text-[#4A6B8A]">
          Siaga dan Perisai sedang disiapkan. Pembayaran belum dibuka, jadi belum ada tagihan apa
          pun, dan harga serta isi paket bisa berubah saat peluncuran.
        </p>
      </div>
    </main>
  );
}

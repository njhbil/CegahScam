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

function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#2b86c4]"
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

function Features({ items }: { items: string[] }) {
  return (
    <ul className="mt-7 flex flex-col gap-3.5 text-[15px] leading-snug text-[#26384A]">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Check />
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
        dark ? "bg-[#2b86c4]/20 text-[#174E76]" : "bg-[#EAF2FF] text-[#1F5F8B]"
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
          <h1 className="text-balance text-[28px] font-bold leading-tight text-[#26384A] sm:text-[36px] lg:text-[44px]">
            Cek dulu{" "}
            <span className="relative inline-block">
              sebelum percaya
              <svg
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute -bottom-1.5 left-0 h-2.5 w-full text-[#F59E0B]"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              >
                <path d="M3 8c30-6 60 4 95-1s64-4 99-1" />
              </svg>
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-balance text-base leading-relaxed text-[#3F4E5E] sm:text-lg">
            Mulai gratis. Kalau pesan dan telepon mencurigakan makin sering masuk, Perisai
            menemanimu memeriksa semuanya tanpa takut kehabisan kuota.
          </p>
        </header>

        <div className="mt-12 grid gap-6 md:grid-cols-[1fr_1fr_1.2fr] md:items-stretch lg:mt-14">
          {/* Gratis */}
          <section className="flex flex-col rounded-[28px] bg-white/60 px-6 py-8 shadow-md sm:px-8">
            <h2 className="text-2xl font-bold text-[#26384A]">Waspada</h2>
            <p className="mt-1.5 text-[15px] leading-snug text-[#3F4E5E]">
              Cukup untuk pesan yang sesekali bikin ragu.
            </p>
            <p className="mt-7 text-[34px] font-bold leading-none tracking-tight text-[#26384A]">
              Rp0
              <span className="ml-2 text-sm font-medium tracking-normal text-[#5B6B7B]">selamanya</span>
            </p>
            <p className="mt-2 text-[13px] text-[#5B6B7B]">Kuota diperbarui setiap tanggal 1</p>
            <Features items={FREE_FEATURES} />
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
            <h2 className="text-2xl font-bold text-[#26384A]">Siaga</h2>
            <p className="mt-1.5 text-[15px] leading-snug text-[#3F4E5E]">
              Kuota habis saat ada yang mencurigakan? Tambah tanpa berlangganan.
            </p>
            <p className="mt-7 text-[34px] font-bold leading-none tracking-tight text-[#26384A]">
              Rp5.000
              <span className="ml-2 text-sm font-medium tracking-normal text-[#5B6B7B]">sekali beli</span>
            </p>
            <p className="mt-2 text-[13px] text-[#5B6B7B]">Sekitar Rp500 per cek</p>
            <Features items={TOPUP_FEATURES} />
            <div className="mt-auto pt-8">
              <SoonButton />
            </div>
          </section>

          {/* Premium */}
          <section className="flex flex-col rounded-[28px] bg-white px-6 py-8 shadow-xl shadow-[#2b86c4]/20 ring-2 ring-[#2b86c4] sm:px-8 md:py-10">
            <div className="flex items-center justify-between gap-6">
              <div className="min-w-0">
                <h2 className="text-3xl font-bold text-[#26384A]">Perisai</h2>
                <p className="mt-1.5 text-[15px] leading-snug text-[#3F4E5E]">
                  Untuk kamu yang sering jadi sasaran pesan dan telepon penipu.
                </p>
              </div>
              <span className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <span aria-hidden="true" className="absolute -inset-3 rounded-full border border-[#ADCEFF]/70 bg-[#ADCEFF]/15" />
                <span aria-hidden="true" className="absolute -inset-0 rounded-full border border-[#ADCEFF]/60 bg-[#ADCEFF]/20" />
                <img
                  src={perisai}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none relative h-24 w-auto object-contain"
                />
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Periode tagihan"
              className="mt-6 flex w-fit gap-1 rounded-full bg-[#EAF2FF] p-1"
            >
              {(["bulanan", "tahunan"] as Billing[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={billing === option}
                  onClick={() => setBilling(option)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8e4]/60 ${
                    billing === option ? "bg-[#2b86c4] text-white shadow-sm" : "text-[#1F5F8B] hover:text-[#174E76]"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <p className="mt-5 text-[44px] font-bold leading-none tracking-tight text-[#2b86c4]">
              {PRICES[billing].price}
              <span className="ml-2 text-base font-medium tracking-normal text-[#5B6B7B]">
                {PRICES[billing].note}
              </span>
            </p>
            <p className="mt-4 rounded-xl bg-[#FFF3D6] px-3.5 py-2 text-sm font-semibold text-[#7A4300]">
              {PRICES[billing].value}
            </p>

            <Features items={PREMIUM_FEATURES} />

            <div className="mt-auto pt-8">
              <SoonButton dark />
            </div>
          </section>
        </div>

        <p className="mx-auto mt-8 max-w-xl text-balance text-center text-[13px] leading-relaxed text-[#5B6B7B]">
          Siaga dan Perisai sedang disiapkan. Pembayaran belum dibuka, jadi belum ada tagihan apa
          pun, dan harga serta isi paket bisa berubah saat peluncuran.
        </p>
      </div>
    </main>
  );
}

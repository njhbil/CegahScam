import { useState } from "react";
import { Link } from "react-router-dom";
import BackLink from "../components/BackLink";
import perisai from "../assets/Robots/robot-perisai.webp";
import usePageTitle from "../hooks/usePageTitle";
import { useAuth } from "../context/auth";

// Rancangan paket. Harga dan isi masih bisa berubah sebelum pembayaran dibuka.
type Billing = "bulanan" | "tahunan";

const FREE_FEATURES = [
  "3 cek analisis per bulan (chat, nomor, atau tangkapan layar)",
  "1 laporan darurat per bulan, lengkap dengan PDF",
  "Riwayat analisis dan laporan",
  "Semua materi edukasi dan kuis",
];

const TOPUP_FEATURES = [
  "Tambahan 10 cek analisis",
  "Tambahan 1 laporan darurat",
  "Berlaku 30 hari sejak dibeli",
  "Tanpa langganan, beli saat perlu",
];

const PREMIUM_FEATURES = [
  "100 cek analisis setiap bulan, cukup untuk 3 cek sehari",
  "Laporan darurat tanpa batas, saat kamu paling membutuhkannya",
  "Semua fitur Waspada tetap termasuk",
  "Bisa dibatalkan kapan saja, tanpa biaya tambahan",
];

const PRICES: Record<Billing, { price: string; note: string; value: string }> = {
  bulanan: { price: "Rp15.000", note: "per bulan", value: "Sekitar Rp150 per cek, 3x lebih hemat dari Siaga" },
  tahunan: { price: "Rp150.000", note: "per tahun", value: "Setara Rp12.500 per bulan, hemat Rp30.000" },
};

function Check({ tone = "blue" }: { tone?: "blue" | "muted" }) {
  const color = tone === "muted" ? "text-[#5E83A5]" : "text-[#2b86c4]";
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${color}`}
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

function SoonButton({ primary = false }: { primary?: boolean }) {
  return (
    <button
      type="button"
      disabled
      className={`w-full cursor-not-allowed rounded-2xl py-3 text-sm font-semibold ${
        primary ? "bg-[#2b86c4]/15 text-[#1F5F8B]" : "bg-[#E3ECF5] text-[#5E83A5]"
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
        <h1 className="text-center text-[26px] font-bold leading-tight text-[#446685] sm:text-[32px] lg:text-[40px]">
          Pilih perlindungan yang pas untukmu
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-balance text-center text-sm leading-relaxed text-[#3F4E5E] sm:text-[15px]">
          Semua orang bisa mulai gratis. Kalau pesan dan telepon mencurigakan sering mampir ke
          ponselmu, Perisai memastikan kamu tetap bisa memeriksanya sebelum terlanjur percaya.
        </p>
        <p className="mx-auto mt-5 w-fit max-w-full rounded-xl bg-[#EAF2FF] px-4 py-2.5 text-center text-sm text-[#1F4E79]">
          Siaga dan Perisai sedang kami siapkan. Sambil menunggu, Waspada sudah bisa kamu pakai
          gratis.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-[1fr_1fr_1.15fr] md:items-stretch lg:mt-10">
          {/* Gratis */}
          <section className="flex flex-col rounded-[28px] bg-white/60 px-6 py-7 shadow-md sm:px-7">
            <p className="text-[13px] font-semibold text-[#5E83A5]">Gratis</p>
            <h2 className="mt-1 text-xl font-bold text-[#183B56]">Waspada</h2>
            <p className="mt-1 text-sm text-[#3F4E5E]">Cukup untuk memeriksa pesan yang sesekali bikin ragu.</p>
            <p className="mt-5 text-[28px] font-bold leading-none text-[#183B56]">Rp0</p>
            <p className="mt-2 text-[13px] text-[#5E83A5]">Kuota diperbarui setiap tanggal 1</p>
            <ul className="mt-6 flex flex-col gap-3 text-sm text-[#26384A]">
              {FREE_FEATURES.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <Check tone="muted" />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-7">
              {IsLoggedIn ? (
                <p className="text-center text-sm font-semibold text-[#5E83A5]">Paket kamu sekarang</p>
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
          <section className="flex flex-col rounded-[28px] bg-white px-6 py-7 shadow-md sm:px-7">
            <p className="text-[13px] font-semibold text-[#5E83A5]">Isi Ulang</p>
            <h2 className="mt-1 text-xl font-bold text-[#183B56]">Siaga</h2>
            <p className="mt-1 text-sm text-[#3F4E5E]">Kuota habis saat ada pesan mencurigakan? Tambah tanpa harus berlangganan.</p>
            <p className="mt-5 text-[28px] font-bold leading-none text-[#183B56]">
              Rp5.000
              <span className="ml-1.5 text-sm font-medium text-[#5E83A5]">sekali beli</span>
            </p>
            <p className="mt-2 text-[13px] text-[#5E83A5]">Sekitar Rp500 per cek</p>
            <ul className="mt-6 flex flex-col gap-3 text-sm text-[#26384A]">
              {TOPUP_FEATURES.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <Check />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-7">
              <SoonButton />
            </div>
          </section>

          {/* Premium */}
          <section className="relative flex flex-col rounded-[28px] bg-white px-6 py-7 shadow-lg shadow-[#2b86c4]/10 ring-2 ring-[#2b86c4] sm:px-7">
            <img
              src={perisai}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-4 h-20 w-auto object-contain"
            />
            <p className="text-[13px] font-semibold text-[#2b86c4]">Premium</p>
            <h2 className="mt-1 text-xl font-bold text-[#183B56]">Perisai</h2>
            <p className="mt-1 max-w-[65%] text-sm text-[#3F4E5E]">
              Untuk kamu yang sering jadi sasaran pesan dan telepon penipu.
            </p>

            <div
              role="radiogroup"
              aria-label="Periode tagihan"
              className="mt-5 flex w-fit gap-1 rounded-full bg-[#EEF4FA] p-1"
            >
              {(["bulanan", "tahunan"] as Billing[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={billing === option}
                  onClick={() => setBilling(option)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8e4]/50 ${
                    billing === option
                      ? "bg-white text-[#1F5F8B] shadow-sm"
                      : "text-[#5E83A5] hover:text-[#183B56]"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <p className="mt-4 text-[28px] font-bold leading-none text-[#183B56]">
              {PRICES[billing].price}
              <span className="ml-1.5 text-sm font-medium text-[#5E83A5]">
                {PRICES[billing].note}
              </span>
            </p>
            <p className="mt-2 text-[13px] font-semibold text-[#1F7A53]">{PRICES[billing].value}</p>

            <ul className="mt-6 flex flex-col gap-3 text-sm text-[#26384A]">
              {PREMIUM_FEATURES.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <Check />
                  {feature}
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-7">
              <SoonButton primary />
            </div>
          </section>
        </div>

        <p className="mt-5 text-center text-xs text-[#5E83A5]">
          Pembayaran belum dibuka, jadi belum ada tagihan apa pun. Harga dan isi paket bisa berubah
          saat peluncuran.
        </p>

      </div>
    </main>
  );
}

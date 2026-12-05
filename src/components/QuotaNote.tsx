import { Link } from "react-router-dom";
import { useAuth } from "../context/auth";
import useQuota from "../hooks/useQuota";
import { FREE_LIMITS, QUOTA_LABEL, remaining, resetDateLabel, unlimitedLabel } from "../lib/quota";
import type { QuotaKind } from "../lib/quota";

// Sisa kuota gratis bulan ini, ditampilkan di halaman pilihan analisis/darurat.
export default function QuotaNote({ kind }: { kind: QuotaKind }) {
  const { IsLoggedIn, username } = useAuth();
  const quota = useQuota();
  if (!IsLoggedIn || !quota) return null;

  if (quota.unlimited) {
    return (
      <p className="mx-auto mt-1 text-center text-[13px] text-[#5E83A5]">
        {unlimitedLabel(username)}: {QUOTA_LABEL[kind]} tanpa batas.
      </p>
    );
  }

  const left = remaining(quota, kind);
  const limit = FREE_LIMITS[kind];

  return (
    <div className="mx-auto mt-1 flex w-full max-w-[800px] flex-col items-center justify-center gap-x-3 gap-y-1 text-center text-[13px] text-[#3F4E5E] sm:flex-row">
      <p>
        Kuota gratis bulan ini:{" "}
        <span className={`font-bold ${left === 0 ? "text-red-600" : "text-[#2b86c4]"}`}>
          sisa {left} dari {limit}
        </span>{" "}
        {QUOTA_LABEL[kind]}
        {left === 0 && <> · diperbarui {resetDateLabel()}</>}
      </p>
      <Link to="/premium" className="font-semibold text-[#1E40AF] hover:underline">
        Lihat paket
      </Link>
    </div>
  );
}

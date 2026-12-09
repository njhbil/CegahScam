import {useNavigate} from "react-router-dom";
import AnalysisHook from "../../components/AnalysisHook";
import BackLink from "../../components/BackLink";
import { useEffect, useState } from "react";
import { apiUrl } from "../../lib/api";
import {
  clearDraft,
  readDraft,
  writeDraft,
} from "../../lib/draft";
import LoadingOverlay from "../../components/LoadingOverlay";
import { toLocalPhone } from "../../lib/phone";
import useQuotaGate from "../../hooks/useQuotaGate";
import { errorMessage, readApiResponse } from "../../lib/apiResponse";

import { riskCategory } from "../../lib/risk";

type PhoneDraft = {
  nomorTelp: string;
};

const DRAFT_KEY = "analysis-phone";

export default function Phone() {
  const { ensureQuota, recordQuota } = useQuotaGate("analysis");

  const [draft] = useState(() => readDraft<PhoneDraft>(DRAFT_KEY));
  const [nomorTelp, setNomorTelp] = useState(toLocalPhone(draft?.nomorTelp ?? ""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const isDirty = Boolean(nomorTelp);
  const leaveWarning = isDirty
    ? "Isian ini tidak akan tersimpan dan akan dihapus dari perangkat. Pastikan kamu sudah selesai sebelum meninggalkan halaman."
    : undefined;

  useEffect(() => {
    writeDraft<PhoneDraft>(DRAFT_KEY, { nomorTelp });
  }, [nomorTelp]);

  async function submitForm(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!/^(?:\+62|62|0)\d{7,13}$/.test(nomorTelp)) {
      setError("Nomor telepon belum sesuai. Contoh: 081234567890.");
      return;
    }
    if (!(await ensureQuota())) return;
    setLoading(true);
    setError("");

    try{
      const res = await fetch(apiUrl("/api/analysis/phone"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ nomorTelepon: nomorTelp })
      });

      const data = await readApiResponse(res);
      clearDraft(DRAFT_KEY);
      recordQuota({
        type: "analysis",
        item: {
          typeLabel: "Nomor telepon",
          input: nomorTelp,
          riskCategory: riskCategory(
            (data as { risk_category?: string }).risk_category,
            (data as { risk_score?: number }).risk_score,
          ),
          riskScore: (data as { risk_score?: number }).risk_score ?? 0,
          route: "/analysis/resultphone",
          state: { result: data, subject: nomorTelp },
        },
      });
      navigate("/analysis/resultphone", { state: { result: data, subject: nomorTelp } });
        }
          
    catch (error) {
      console.error("Terjadi kesalahan:", error);
      setError(errorMessage(error));
    } finally {
      setLoading(false);
    }

  }

  
  return (
    <>
      {loading && <LoadingOverlay message="Sedang menganalisis nomor..." />}
      <div className="mx-auto w-full pb-20 pt-[88px] sm:pt-24 lg:pt-32">
      <div
        id="hero-section"
        className="relative mx-auto flex w-full max-w-[1160px] flex-col justify-center px-4"
      >
        <div className="z-10 mb-4 sm:absolute sm:left-4 sm:top-0 sm:mb-0">
          <BackLink
            to="/analysis"
            label="pilihan analisis"
            confirmMessage={leaveWarning}
            onConfirmLeave={() => clearDraft(DRAFT_KEY)}
          />
        </div>
        <AnalysisHook />
        <div className="mx-auto my-6 flex w-full max-w-[800px] items-center justify-between gap-2 rounded-[24px] bg-white/40 px-3 py-4 shadow-xl sm:gap-4 sm:rounded-[50px] sm:px-8">
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="flex h-6 w-6 items-center justify-center rounded-full bg-[#667085] text-[12px] text-white">
              1
            </p>
            <p className="text-[11px] text-[#667085] sm:text-sm">Pilih Kasus</p>
          </div>
          <div className="h-px flex-1 bg-[#667085]/50" />
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5E83A5] text-[12px] text-white">
              2
            </p>
            <p className="text-[11px] font-bold text-[#5E83A5] sm:text-sm">
              Isi Data
            </p>
          </div>
          <div className="h-px flex-1 bg-[#667085]/50" />
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="flex h-6 w-6 items-center justify-center rounded-full bg-[#667085] text-[12px] text-white">
              3
            </p>
            <p className="text-[11px] text-[#667085] sm:text-sm">
              Hasil Laporan
            </p>
          </div>
        </div>
      </div>

      <div id="body-input" className="animate-fade-in form-card">
        <div id="title" className="form-title">
          <h1>Masukkan nomor telepon yang ingin diperiksa</h1>
        </div>
        <form className="form-body" onSubmit={submitForm}>
          <fieldset id="nomor-telepon" className="form-fieldset">
            <legend className="form-legend">
              <span className="form-badge">1</span>
              Nomor Telepon
            </legend>
            <input
              type="tel"
              inputMode="tel"
              name="nomorTelepon"
              aria-label="Nomor telepon"
              placeholder="Contoh: 081234567890"
              className="form-input"
              value={nomorTelp}
              onChange={(e) => setNomorTelp(toLocalPhone(e.target.value))}
            />
          </fieldset>
          {error && (
            <div className="mt-4 rounded-md bg-[#FEE2E2] p-4 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}  

          <button 
          type="submit" 
          disabled={loading}
          className="form-submit disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-60">
            {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Menganalisis...
            </>
          ) : (
            "Analisis Telepon"
          )}
          </button>
        </form>
      </div>
      </div>
    </>
  );
}

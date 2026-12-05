import { showFileError } from "../utils/popup";
import type { Evidence } from "../lib/evidenceStore";

type EvidencePanelProps = {
  evidence: Evidence | null;
  loading: boolean;
  onPick: (file: File) => void;
};

export default function EvidencePanel({ evidence, loading, onPick }: EvidencePanelProps) {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      void showFileError("Format file harus JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      void showFileError("Ukuran file maksimal 15 MB.");
      return;
    }
    onPick(file);
  };

  return (
    <section className="rounded-4xl bg-white p-5 shadow-xl shadow-[#8FA9C4]/20 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold leading-tight text-[#446685] sm:text-2xl">
          Lampiran Bukti
        </h2>
        <label className="cursor-pointer rounded-2xl border border-[#C8D6E3] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#2b86c4] transition focus-within:ring-4 focus-within:ring-[#47a8e4]/25 hover:bg-[#EAF6FD]">
          {evidence ? "Ganti foto" : "Lampirkan foto"}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handleChange} />
        </label>
      </div>

      {evidence ? (
        <figure className="mt-4">
          <img
            src={evidence.dataUrl}
            alt="Bukti yang akan dilampirkan di PDF"
            className="max-h-80 max-w-full rounded-2xl border border-[#D7E1EA] object-contain"
          />
          <figcaption className="mt-2 break-all text-[12px] text-[#5B6B7C]">
            {evidence.name}. Foto ini ikut dicetak di PDF.
          </figcaption>
        </figure>
      ) : (
        <p className="mt-3 text-[13px] leading-relaxed text-[#5B6B7C]" role="status">
          {loading
            ? "Memuat foto bukti..."
            : "Foto bukti tidak ada di perangkat ini. Lampirkan lagi supaya ikut tercetak di PDF."}
        </p>
      )}
    </section>
  );
}

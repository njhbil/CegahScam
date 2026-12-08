import { useEffect, useState } from "react";
import { apiUrl } from "../lib/api";
import { errorMessage, readApiResponse } from "../lib/apiResponse";
import { POPUP_ROBOT, confirmPopup } from "../utils/popup";

type Activity = {
  id: string;
  type: "analysis" | "emergency";
  at: number;
  title: string;
  risk: string;
  details: { label: string; value: string }[];
};

type Props = { userId: number; username: string; onDeleted: () => void };

const when = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export default function AdminActivity({ userId, username, onDeleted }: Props) {
  const [items, setItems] = useState<Activity[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(apiUrl(`/api/admin/users/${userId}/activity`))
      .then((res) => readApiResponse<Activity[]>(res))
      .then((next) => active && setItems(next))
      .catch((problem) => active && setError(errorMessage(problem)));
    return () => {
      active = false;
    };
  }, [userId]);

  async function remove() {
    const yes = await confirmPopup({
      robot: POPUP_ROBOT.mikir,
      title: "Hapus riwayat akun ini?",
      text: `Semua riwayat analisis dan laporan ${username} dihapus permanen dan tidak bisa dikembalikan. Akunnya tetap ada.`,
      confirmText: "Ya, hapus",
    });
    if (!yes) return;
    try {
      await readApiResponse(await fetch(apiUrl(`/api/admin/users/${userId}/history`), { method: "DELETE" }));
      setItems([]);
      onDeleted();
    } catch (problem) {
      setError(errorMessage(problem));
    }
  }

  if (error) return <p role="alert" className="text-sm text-[#B91C1C]">{error}</p>;
  if (!items) return <p role="status" className="text-sm text-[#3F4E5E]">Memuat aktivitas...</p>;
  if (items.length === 0) return <p className="text-sm text-[#3F4E5E]">Belum ada riwayat.</p>;

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.id}>
            <details className="rounded-2xl bg-white px-4 py-3 shadow-sm">
              <summary className="cursor-pointer rounded text-sm text-[#3F4E5E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#47a8e4]/60">
                <span className="font-semibold text-[#26384A]">{item.title}</span>
                <span className="ml-2 tabular-nums">{when.format(item.at)} WIB</span>
                <span className="ml-2 text-[#5B6B7B]">
                  {item.type === "emergency" ? "Darurat" : item.risk && `Risiko ${item.risk}`}
                </span>
              </summary>
              <dl className="mt-3 flex flex-col gap-2.5 border-t border-[#E3E9F1] pt-3 text-sm">
                {item.details.map((row) => (
                  <div key={row.label}>
                    <dt className="text-xs font-semibold text-[#446685]">{row.label}</dt>
                    <dd className="mt-0.5 max-w-[75ch] whitespace-pre-line break-words text-[#26384A]">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => void remove()}
        className="self-start rounded-2xl px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200"
      >
        Hapus riwayat
      </button>
    </div>
  );
}

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { clearRevision, fetchQuota, isRevision, notifyQuota, remaining } from "../lib/quota";
import type { QuotaKind } from "../lib/quota";
import { showQuotaPopup } from "../utils/popup";
import { addHistory } from "../lib/history";
import type { NewHistoryEntry } from "../lib/history";

// Cek kuota sebelum memakai fitur; setelah berhasil, simpan ke Riwayat. Pemakaian dihitung server.
// `revisionOf`: nama form; kalau sedang memperbaiki laporan, server tidak memotong kuota.
export default function useQuotaGate(kind: QuotaKind, revisionOf?: string) {
  const { username } = useAuth();
  const navigate = useNavigate();
  const revising = () => Boolean(revisionOf && isRevision(revisionOf));

  async function ensureQuota() {
    if (revising() || !username) return true;
    const quota = await fetchQuota(username);
    // Kalau kuota tidak bisa dibaca, biarkan lanjut: server tetap menolak yang sudah habis.
    if (!quota || remaining(quota, kind) > 0) return true;
    if (await showQuotaPopup(kind)) navigate("/premium");
    return false;
  }

  function requestHeaders(): Record<string, string> {
    return revising() ? { "X-Revisi": "1" } : {};
  }

  function recordQuota(entry?: NewHistoryEntry) {
    if (revisionOf) clearRevision(revisionOf);
    if (entry) void addHistory(username, entry).then(notifyQuota);
    else notifyQuota();
  }

  return { ensureQuota, requestHeaders, recordQuota };
}

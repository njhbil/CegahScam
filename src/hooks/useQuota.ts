import { useEffect, useState } from "react";
import { useAuth } from "../context/auth";
import { QUOTA_EVENT, fetchQuota } from "../lib/quota";
import type { Quota } from "../lib/quota";

// null = belum dimuat atau server tidak terjangkau.
export default function useQuota() {
  const { username } = useAuth();
  // Disimpan bersama pemiliknya, supaya status akun sebelumnya tidak terbawa saat ganti akun.
  const [loaded, setLoaded] = useState<{ username: string; quota: Quota | null } | null>(null);

  useEffect(() => {
    if (!username) return;
    let active = true;
    const load = () => {
      void fetchQuota(username).then((next) => {
        if (active) setLoaded({ username, quota: next });
      });
    };
    load();
    window.addEventListener(QUOTA_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(QUOTA_EVENT, load);
    };
  }, [username]);

  return loaded && loaded.username === username ? loaded.quota : null;
}

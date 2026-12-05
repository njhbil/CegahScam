import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { QUOTA_EVENT, fetchQuota } from "../lib/quota";
import type { Quota } from "../lib/quota";

// null = belum dimuat atau server tidak terjangkau.
export default function useQuota() {
  const { username } = useAuth();
  const [quota, setQuota] = useState<Quota | null>(null);

  useEffect(() => {
    if (!username) return;
    let active = true;
    const load = () => {
      void fetchQuota(username).then((next) => {
        if (active) setQuota(next);
      });
    };
    load();
    window.addEventListener(QUOTA_EVENT, load);
    return () => {
      active = false;
      window.removeEventListener(QUOTA_EVENT, load);
    };
  }, [username]);

  return quota;
}

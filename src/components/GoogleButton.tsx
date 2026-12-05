import { useEffect, useRef, useState } from "react";
import { GOOGLE_CLIENT_ID, loadGoogleId } from "../lib/googleIdentity";

type Props = {
  text: "signin_with" | "signup_with" | "continue_with";
  onCredential: (credential: string) => void;
};

export default function GoogleButton({ text, onCredential }: Props) {
  const holder = useRef<HTMLDivElement>(null);
  const handler = useRef(onCredential);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    handler.current = onCredential;
  });

  useEffect(() => {
    let active = true;
    loadGoogleId()
      .then((google) => {
        const element = holder.current;
        if (!active || !element) return;
        google.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => handler.current(response.credential),
        });
        // Tombol resmi Google; lebarnya mengikuti kartu (batas Google 400px).
        google.renderButton(element, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          logo_alignment: "center",
          locale: "id",
          text,
          width: Math.min(element.clientWidth, 400),
        });
      })
      .catch(() => {
        if (active) setUnavailable(true);
      });
    return () => {
      active = false;
    };
  }, [text]);

  if (unavailable) {
    return (
      <p role="status" className="text-center text-xs leading-relaxed text-[#3F4E5E]">
        Tombol Google gagal dimuat. Periksa koneksi atau pemblokir iklan, lalu muat ulang halaman.
      </p>
    );
  }

  // Tinggi dipesan dulu supaya isi di bawahnya tidak melompat saat tombol muncul.
  return <div ref={holder} className="flex min-h-[44px] w-full justify-center" />;
}

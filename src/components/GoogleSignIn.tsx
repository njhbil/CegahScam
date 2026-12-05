import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginWithGoogle } from "../lib/accounts";
import { errorMessage } from "../lib/apiResponse";
import { GOOGLE_CLIENT_ID, loadGoogleId } from "../lib/googleIdentity";
import { greetingName, readProfile, writeProfile } from "../lib/profile";
import { POPUP_ROBOT, showPopup, showRegisteredPopup, showWelcomePopup } from "../utils/popup";
import ConsentModal from "./ConsentModal";

type Props = {
  text: "signin_with" | "signup_with";
  redirectTo?: string;
};

export default function GoogleSignIn({ text, redirectTo = "/" }: Props) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const holder = useRef<HTMLDivElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const onCredential = useRef<(credential: string) => void>(() => undefined);

  const submit = async (credential: string, consent = false) => {
    try {
      const result = await loginWithGoogle(credential, consent);
      if (result.needConsent) {
        setPending(credential);
        return;
      }
      const { username, name, created } = result;
      const profile = readProfile(username);
      if (!profile.nama || !profile.email) {
        writeProfile(username, { ...profile, nama: profile.nama || name, email: profile.email || username });
      }
      login(username);
      navigate(redirectTo, { replace: true });
      if (created) showRegisteredPopup(greetingName(username));
      else showWelcomePopup(greetingName(username), redirectTo === "/");
    } catch (failure) {
      void showPopup({
        robot: POPUP_ROBOT.kaget,
        title: "Gagal masuk dengan Google",
        text: errorMessage(failure),
        confirmText: "Tutup",
      });
    }
  };

  useEffect(() => {
    onCredential.current = (credential) => void submit(credential);
  });

  useEffect(() => {
    let active = true;
    loadGoogleId()
      .then((google) => {
        const element = holder.current;
        if (!active || !element) return;
        google.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => onCredential.current(response.credential),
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

  return (
    <>
      <div className="my-3.5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#DCE6F2]" />
        <span className="text-xs text-[#3F4E5E]">atau</span>
        <span className="h-px flex-1 bg-[#DCE6F2]" />
      </div>

      {unavailable ? (
        <p role="status" className="text-center text-xs leading-relaxed text-[#3F4E5E]">
          Tombol Google gagal dimuat. Periksa koneksi atau pemblokir iklan, lalu muat ulang halaman.
        </p>
      ) : (
        // Tinggi dipesan dulu supaya isi di bawahnya tidak melompat saat tombol muncul.
        <div ref={holder} className="flex min-h-[44px] w-full justify-center" />
      )}

      <ConsentModal
        isOpen={pending !== null}
        onClose={() => setPending(null)}
        onContinue={() => {
          const credential = pending;
          setPending(null);
          if (credential) void submit(credential, true);
        }}
      />
    </>
  );
}

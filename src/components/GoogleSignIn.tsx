import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginWithGoogle } from "../lib/accounts";
import { errorMessage } from "../lib/apiResponse";
import { greetingName, readProfile, writeProfile } from "../lib/profile";
import { POPUP_ROBOT, showPopup, showRegisteredPopup, showWelcomePopup } from "../utils/popup";
import AuthField from "./AuthField";
import { LockIcon } from "./AuthIcons";
import ConsentModal from "./ConsentModal";
import GoogleButton from "./GoogleButton";

type Props = {
  text: "signin_with" | "signup_with";
  redirectTo?: string;
};

export default function GoogleSignIn({ text, redirectTo = "/" }: Props) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [pending, setPending] = useState<string | null>(null);
  const [link, setLink] = useState<{ credential: string; username: string } | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (credential: string, extra: { consent?: boolean; password?: string } = {}) => {
    try {
      const result = await loginWithGoogle(credential, extra);
      if (result.needConsent) {
        setPending(credential);
        return;
      }
      if (result.needPassword) {
        setPassword("");
        setLink({ credential, username: result.username });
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

  return (
    <>
      <div className="my-3.5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#DCE6F2]" />
        <span className="text-xs text-[#3F4E5E]">atau</span>
        <span className="h-px flex-1 bg-[#DCE6F2]" />
      </div>

      <GoogleButton text={text} onCredential={(credential) => void submit(credential)} />

      {link && (
        <form
          className="mt-3.5 space-y-3 rounded-2xl bg-[#EAF2FF] px-4 py-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!password || busy) return;
            setBusy(true);
            void submit(link.credential, { password }).finally(() => setBusy(false));
          }}
        >
          <p role="status" className="break-words text-sm leading-relaxed text-[#26384A]">
            <strong>{link.username}</strong> sudah punya akun berkata sandi. Masukkan kata sandinya sekali
            untuk menghubungkan Google. Setelah itu kamu bisa masuk dengan dua cara.
          </p>
          <AuthField
            label="Kata sandi akun ini"
            type="password"
            value={password}
            onChange={setPassword}
            icon={<LockIcon className="h-[18px] w-[18px]" />}
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
          />
          <button
            type="submit"
            disabled={!password || busy}
            className="w-full rounded-2xl bg-[#2b86c4] py-2.5 text-[15px] font-semibold text-white shadow-md transition hover:enabled:bg-[#47a8e4] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/25 disabled:cursor-not-allowed disabled:bg-[#B9C8DA] disabled:shadow-none"
          >
            {busy ? "Menghubungkan..." : "Hubungkan dan masuk"}
          </button>
          <button
            type="button"
            onClick={() => setLink(null)}
            className="w-full rounded-2xl py-2 text-sm font-semibold text-[#1E40AF] transition hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/25"
          >
            Batal
          </button>
        </form>
      )}

      <ConsentModal
        isOpen={pending !== null}
        onClose={() => setPending(null)}
        onContinue={() => {
          const credential = pending;
          setPending(null);
          if (credential) void submit(credential, { consent: true });
        }}
      />
    </>
  );
}

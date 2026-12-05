import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginWithGoogle } from "../lib/accounts";
import { errorMessage } from "../lib/apiResponse";
import { greetingName, readProfile, writeProfile } from "../lib/profile";
import { POPUP_ROBOT, showPopup, showRegisteredPopup, showWelcomePopup } from "../utils/popup";
import ConsentModal from "./ConsentModal";
import GoogleButton from "./GoogleButton";
import LinkGoogleDialog from "./LinkGoogleDialog";

type Props = {
  text: "signin_with" | "signup_with";
  redirectTo?: string;
};

export default function GoogleSignIn({ text, redirectTo = "/" }: Props) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [pending, setPending] = useState<string | null>(null);
  const [link, setLink] = useState<{ credential: string; username: string } | null>(null);

  const submit = async (credential: string, extra: { consent?: boolean; password?: string } = {}) => {
    try {
      const result = await loginWithGoogle(credential, extra);
      if (result.needConsent) {
        setPending(credential);
        return null;
      }
      if (result.needPassword) {
        setLink({ credential, username: result.username });
        return null;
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
      return null;
    } catch (failure) {
      // Saat menghubungkan akun, pesannya tampil di dalam dialog.
      if (extra.password) return errorMessage(failure);
      void showPopup({
        robot: POPUP_ROBOT.kaget,
        title: "Gagal masuk dengan Google",
        text: errorMessage(failure),
        confirmText: "Tutup",
      });
      return null;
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
        <LinkGoogleDialog
          email={link.username}
          onClose={() => setLink(null)}
          onSubmit={(password) => submit(link.credential, { password })}
        />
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

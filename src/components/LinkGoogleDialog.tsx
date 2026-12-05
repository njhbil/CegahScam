import { useEffect, useRef, useState } from "react";
import google from "../assets/Icon/google.svg";
import robot from "../assets/Robots/robot-gembok.webp";
import AuthField from "./AuthField";
import { AlertIcon, LockIcon } from "./AuthIcons";

type Props = {
  email: string;
  // Mengembalikan pesan kalau gagal, atau null kalau sudah tersambung.
  onSubmit: (password: string) => Promise<string | null>;
  onClose: () => void;
};

export default function LinkGoogleDialog({ email, onSubmit, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // <dialog> bawaan sudah menahan fokus di dalamnya dan menutup lewat tombol Escape.
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => element?.close();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError("");
    const problem = await onSubmit(password);
    if (problem) {
      setError(problem);
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="link-google-title"
      aria-describedby="link-google-text"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[92dvh] w-[min(92vw,400px)] overflow-y-auto rounded-3xl bg-white px-6 pb-6 pt-7 shadow-2xl shadow-[#26384A]/25 backdrop:bg-[#26384A]/35 backdrop:backdrop-blur-sm sm:px-7"
    >
      {/* Di layar pendek robotnya disembunyikan supaya tombol tidak perlu digulir. */}
      <div className="cs-pop-art [@media(max-height:660px)]:hidden" aria-hidden="true">
        <img src={robot} alt="" draggable={false} />
      </div>

      <h2 id="link-google-title" className="cs-pop-title text-center">
        Hubungkan akun Google
      </h2>
      <p id="link-google-text" className="cs-pop-text text-center">
        Email ini sudah terdaftar. Cukup sekali masukkan kata sandinya.
      </p>

      <p className="mx-auto mt-4 flex w-fit max-w-full items-center gap-2 rounded-full bg-[#F0F6FB] py-2 pl-3 pr-4 text-sm font-semibold text-[#26384A]">
        <img src={google} alt="" className="h-4 w-4 shrink-0" />
        <span className="min-w-0 break-all">{email}</span>
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5">
        <AuthField
          label="Kata sandi akun CegahScam"
          type="password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            if (error) setError("");
          }}
          icon={<LockIcon className="h-[18px] w-[18px]" />}
          placeholder="Masukkan kata sandi"
          autoComplete="current-password"
        />
        <p className="mt-1.5 text-xs leading-relaxed text-[#5B6B7C]">
          Ini kata sandi saat kamu daftar di sini, bukan kata sandi Google.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-600"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="cs-pop-actions">
          <button
            type="button"
            onClick={onClose}
            className="cs-pop-cancel"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={!password || busy}
            className="cs-pop-confirm disabled:cursor-not-allowed! disabled:bg-[#B9C8DA]! disabled:shadow-none!"
          >
            {busy ? "Menghubungkan..." : "Hubungkan"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

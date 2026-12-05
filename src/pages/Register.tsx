import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import ConsentModal from "../components/ConsentModal";
import AuthLayout from "../components/AuthLayout";
import AuthField from "../components/AuthField";
import GoogleSignIn from "../components/GoogleSignIn";
import SelectField from "../components/SelectField";
import {
  AlertIcon,
  ArrowRightIcon,
  LockIcon,
  PhoneIcon,
  UserIcon,
} from "../components/AuthIcons";
import { EMPTY_PROFILE, STATUS_OPTIONS, writeProfile } from "../lib/profile";
import { POPUP_ROBOT, showPopup, showRegisteredPopup } from "../utils/popup";
import robot from "../assets/Robots/robot-senang.webp";
import { toLocalPhone } from "../lib/phone";
import { registerAccount } from "../lib/accounts";
import { errorMessage } from "../lib/apiResponse";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [telepon, setTelepon] = useState("");
  const [status, setStatus] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isConsentOpen, setIsConsentOpen] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedUsername = username.trim();
    const problem = !nama.trim()
      ? "Nama lengkap wajib diisi."
      : !trimmedUsername
        ? "Username atau email wajib diisi."
        : trimmedUsername.length < 3 || /\s/.test(trimmedUsername)
          ? "Username atau email minimal 3 karakter tanpa spasi."
        : telepon.replace(/\D/g, "").length < 9
          ? "Nomor telepon belum lengkap. Contoh: 081234567890."
          : !status
            ? "Pilih status kamu saat ini."
            : password.length < 8
              ? "Kata sandi minimal 8 karakter."
              : password !== confirmPassword
                ? "Konfirmasi kata sandi belum cocok."
                : "";

    if (problem) {
      setError(problem);
      void showPopup({
        robot: POPUP_ROBOT.kaget,
        title: "Akun belum bisa dibuat",
        text: problem,
        confirmText: "Perbaiki isian",
      });
      return;
    }

    setError("");
    setIsConsentOpen(true);
  };

  const handleRegistered = async () => {
    const trimmedUsername = username.trim();
    let account: { username: string };
    try {
      account = await registerAccount(trimmedUsername, password);
    } catch (failure) {
      const message = errorMessage(failure);
      setIsConsentOpen(false);
      setError(message);
      void showPopup({
        robot: POPUP_ROBOT.kaget,
        title: "Akun belum bisa dibuat",
        text: message,
        confirmText: "Perbaiki isian",
      });
      return;
    }
    writeProfile(account.username, {
      ...EMPTY_PROFILE,
      nama: nama.trim(),
      email: trimmedUsername.includes("@") ? trimmedUsername : "",
      telepon: telepon.trim(),
      status,
    });
    login(account.username);
    navigate("/", { replace: true });
    showRegisteredPopup(nama.trim().split(" ")[0]);
  };

  return (
    <AuthLayout
      robot={robot}
      robotAlt="Maskot CegahScam membawa megafon"
      tagline="Yuk, mulai dari sini"
      description="Buat akun gratis untuk menyimpan riwayat analisis dan laporanmu."
    >
      <h2 className="text-[23px] font-bold leading-snug text-[#446685] sm:text-[28px]">
        Buat akunmu
      </h2>

      <p className="mt-1.5 text-sm text-[#3F4E5E]">
        Sudah punya akun?{" "}
        <NavLink
          to="/login"
          className="font-semibold text-[#1E40AF] underline-offset-4 transition hover:underline"
        >
          Masuk di sini
        </NavLink>
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
        <AuthField
          label="Nama lengkap"
          value={nama}
          onChange={(value) => {
            setNama(value);
            if (error) setError("");
          }}
          placeholder="Sesuai KTP, untuk surat laporan"
          autoComplete="name"
        />

        <AuthField
          label="Username atau email"
          value={username}
          onChange={(value) => {
            setUsername(value);
            if (error) setError("");
          }}
          icon={<UserIcon className="h-[18px] w-[18px]" />}
          placeholder="Masukkan username atau email"
          autoComplete="username"
        />

        <div className="grid gap-3.5 sm:grid-cols-2">
          <AuthField
            label="Nomor telepon"
            type="tel"
            value={telepon}
            onChange={(value) => {
              setTelepon(toLocalPhone(value));
              if (error) setError("");
            }}
            icon={<PhoneIcon className="h-[18px] w-[18px]" />}
            placeholder="08xxxxxxxxxx"
            autoComplete="tel"
            inputMode="tel"
          />
          <SelectField
            label="Status"
            value={status}
            onChange={(value) => {
              setStatus(value);
              if (error) setError("");
            }}
            options={STATUS_OPTIONS}
            placeholder="Pilih status"
          />
        </div>

        <AuthField
          label="Kata sandi"
          type="password"
          value={password}
          onChange={(value) => {
            setPassword(value);
            if (error) setError("");
          }}
          icon={<LockIcon className="h-[18px] w-[18px]" />}
          placeholder="Buat kata sandi (minimal 8 karakter)"
          autoComplete="new-password"
        />

        <AuthField
          label="Konfirmasi kata sandi"
          type="password"
          value={confirmPassword}
          onChange={(value) => {
            setConfirmPassword(value);
            if (error) setError("");
          }}
          icon={<LockIcon className="h-[18px] w-[18px]" />}
          placeholder="Ulangi kata sandi"
          autoComplete="new-password"
        />

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-600"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2b86c4] py-2.5 text-[15px] font-semibold text-white shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-[#47a8e4] hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/25"
        >
          Buat Akun
          <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </form>

      <GoogleSignIn text="signup_with" />

      <p className="mt-3 text-center text-[11px] leading-relaxed text-[#3F4E5E]">
        Baca dulu{" "}
        <Link to="/syarat-ketentuan" target="_blank" className="font-semibold text-[#1E40AF] hover:underline">
          Syarat &amp; Ketentuan
        </Link>{" "}
        dan{" "}
        <Link to="/kebijakan-privasi" target="_blank" className="font-semibold text-[#1E40AF] hover:underline">
          Kebijakan Privasi
        </Link>
        . Kamu akan diminta menyetujuinya sebelum akun dibuat.
      </p>

      <ConsentModal
        isOpen={isConsentOpen}
        onClose={() => setIsConsentOpen(false)}
        onContinue={() => {
          setIsConsentOpen(false);
          void handleRegistered();
        }}
      />
    </AuthLayout>
  );
}

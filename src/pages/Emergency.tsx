import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";
import { showLoginAlert } from "../utils/authAlert";
import useQuotaGate from "../hooks/useQuotaGate";
import QuotaNote from "../components/QuotaNote";

import robot1 from "../assets/Robots/robot-kaget.webp";
import robot2 from "../assets/Robots/robot-kartu.webp";
import Robot from "../components/Robot";
import EmergencyHook from "../components/EmergencyHook";

export default function Emergency() {
  const { IsLoggedIn } = useAuth();
  const navigate = useNavigate();
  const { ensureQuota } = useQuotaGate("emergency");

  const handleEmergency = async (path: string) => {
    if (!IsLoggedIn) {
      const confirmed = await showLoginAlert();

      if (confirmed) {
        navigate("/login");
      }

      return;
    }

    if (!(await ensureQuota())) return;
    navigate(path);
  };

  return (
    <div className="mx-auto w-full pb-20 pt-24 lg:pt-36">
      <div
        id="hero-section"
        className="mx-auto flex w-full max-w-6xl flex-col justify-center px-4"
      >
        <EmergencyHook />
        <QuotaNote kind="emergency" />
        <div className="mx-auto my-4 flex w-full max-w-[800px] items-center justify-between gap-1.5 rounded-[18px] bg-white/40 px-3 py-3 shadow-lg sm:my-6 sm:gap-4 sm:rounded-[50px] sm:px-8 sm:py-4">
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5E83A5] text-[10px] text-white sm:h-6 sm:w-6 sm:text-[12px]">
              1
            </p>
            <p className="text-[10px] font-bold text-[#5E83A5] sm:text-sm">
              Pilih Kasus
            </p>
          </div>
          <div className="h-px flex-1 bg-[#667085]/50"></div>
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="flex h-5 w-5 items-center justify-center rounded-full bg-[#667085] text-[10px] text-white sm:h-6 sm:w-6 sm:text-[12px]">
              2
            </p>
            <p className="text-[10px] text-[#667085] sm:text-sm">Isi Data</p>
          </div>
          <div className="h-px flex-1 bg-[#667085]/50"></div>
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="flex h-5 w-5 items-center justify-center rounded-full bg-[#667085] text-[10px] text-white sm:h-6 sm:w-6 sm:text-[12px]">
              3
            </p>
            <p className="text-[10px] text-[#667085] sm:text-sm">
              Hasil Laporan
            </p>
          </div>
        </div>
      </div>

      <div
        id="body-section"
        className="animate-fade-in mx-auto mt-8 flex w-full max-w-6xl flex-col items-center rounded-[30px] bg-white/50 px-4 py-8 shadow-xl sm:px-6 lg:mt-10 lg:rounded-[50px]"
      >
        <div id="title" className="my-6 text-center sm:my-10">
          <h1 className="text-xl font-bold leading-tight text-[#446685] sm:text-2xl">
            Apa yang sedang terjadi?
          </h1>
          <p className="mt-1 text-sm text-[#3F4E5E] sm:text-base">
            Pilih kondisi sesuai yang kamu alami.
          </p>
        </div>

        <div className="flex w-full flex-col items-center gap-12 md:flex-row md:items-start md:justify-center md:gap-5 lg:gap-10">
          <div className="relative flex w-full max-w-[280px] flex-col items-center pt-30 sm:pt-35">
            <Robot
              src={robot1}
              alt="Maskot data bocor"
              motion="float"
              interactive
              className="absolute top-0 z-10 h-45 w-45 object-contain sm:h-50 sm:w-50"
            />
            <div className="relative flex h-auto min-h-60 w-full flex-col items-center justify-between gap-5 rounded-[15px] bg-[#47a8e4] px-6 pb-6 pt-20 shadow-lg transition duration-200 hover:-translate-y-1 hover:shadow-xl">
              <p className="text-center font-bold text-white">
                Apakah data pribadi atau akun kamu bocor ke orang lain?
              </p>
              <button
                onClick={() => handleEmergency("/emergency/data")}
                className="whitespace-nowrap rounded-2xl bg-white px-6 py-2.5 text-sm font-semibold text-[#2b86c4] shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-[#EAF6FD] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 sm:text-base"
              >
                Selanjutnya
              </button>
            </div>
          </div>
          <div className="relative flex w-full max-w-[280px] flex-col items-center pt-30 sm:pt-35">
            <Robot
              src={robot2}
              alt="Maskot kehilangan uang"
              motion="sway"
              interactive
              className="absolute top-0 z-10 h-45 w-45 object-contain sm:h-50 sm:w-50"
            />
            <div className="relative flex h-auto min-h-60 w-full flex-col items-center justify-between gap-5 rounded-[15px] bg-[#47a8e4] px-6 pb-6 pt-20 shadow-lg transition duration-200 hover:-translate-y-1 hover:shadow-xl">
              <p className="text-center font-bold text-white">
                Apakah kamu kehilangan uang karena penipuan?
              </p>
              <button
                onClick={() => handleEmergency("/emergency/financial")}
                className="whitespace-nowrap rounded-2xl bg-white px-6 py-2.5 text-sm font-semibold text-[#2b86c4] shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-[#EAF6FD] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 sm:text-base"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

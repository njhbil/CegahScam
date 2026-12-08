import { useState } from "react";
import { Link } from "react-router-dom";
import ImageLightbox from "../components/ImageLightbox";

import foto1 from "../assets/Education/carousel/chat1.webp";
import foto2 from "../assets/Education/carousel/chat2.webp";
import foto3 from "../assets/Education/carousel/chat3.webp";
import foto4 from "../assets/Education/carousel/chat4.webp";
import heroRobot from "../assets/Robots/robot-baca.webp";
import eduRobot from "../assets/Robots/robot-senang.webp";
import robotModus from "../assets/Robots/robot-detektif.webp";
import robotChat from "../assets/Robots/robot-hp.webp";
import robotKamus from "../assets/Robots/robot-perisai.webp";
import robotBingung from "../assets/Robots/robot-mikir.webp";
import rToa from "../assets/Robots/robot-toa.webp";
import rChat from "../assets/Robots/robot-chat.webp";
import rLaptop from "../assets/Robots/robot-laptop.webp";
import rTelepon from "../assets/Robots/robot-telepon.webp";
import rGembok from "../assets/Robots/robot-gembok.webp";
import rScreenshot from "../assets/Robots/robot-screenshot.webp";
import rBendera from "../assets/Robots/robot-bendera.webp";
import ChapterQuiz from "../components/ChapterQuiz";
import type { QuizQuestion } from "../components/ChapterQuiz";
import Robot from "../components/Robot";
import useEnterOnView from "../hooks/useEnterOnView";

const modus = [
  {
    title: "Impersonation",
    body: "Pelaku berpura-pura menjadi pihak resmi, customer service, teman, atau institusi tertentu untuk mendapatkan kepercayaan korban.",
  },
  {
    title: "Urgency",
    body: "Pelaku menciptakan situasi mendesak agar korban tidak memiliki waktu untuk berpikir atau melakukan verifikasi.",
  },
  {
    title: "Threat",
    body: "Pelaku menggunakan rasa takut atau ancaman agar korban mengikuti instruksi yang diberikan.",
  },
  {
    title: "Fake Customer Service",
    body: "Pelaku menyamar sebagai customer service dari bank, platform, atau layanan tertentu untuk mendapatkan informasi atau membuat korban melakukan tindakan tertentu.",
  },
  {
    title: "Fake Investment",
    body: "Pelaku menawarkan investasi dengan cara yang dapat membuat korban tertarik untuk memberikan uang atau informasi.",
  },
  {
    title: "Phishing",
    body: "Pelaku menyamar sebagai pihak terpercaya untuk mengarahkan korban melakukan tindakan tertentu atau memberikan informasi.",
  },
];

const glossary = [
  {
    term: "Scam",
    definition:
      "Penipuan digital untuk mendapatkan uang atau data pribadi dengan cara menipu korban.",
  },
  {
    term: "Phishing",
    definition:
      "Jenis scam yang menggunakan pesan, email, atau situs palsu untuk mencuri informasi pribadi.",
  },
  {
    term: "Social Engineering",
    definition:
      "Teknik manipulasi psikologis untuk membuat korban memberikan informasi rahasia.",
  },
  {
    term: "OTP (One Time Password)",
    definition:
      "Kode verifikasi satu kali untuk mengamankan akun. Jangan pernah membagikannya kepada siapa pun.",
  },
  {
    term: "Malware",
    definition:
      "Perangkat lunak berbahaya yang dapat merusak perangkat atau mencuri data.",
  },
  {
    term: "Data Breach",
    definition:
      "Kebocoran data pribadi atau sensitif yang bisa disalahgunakan oleh pihak tidak bertanggung jawab.",
  },
  {
    term: "Link Mencurigakan",
    definition:
      "Tautan yang dapat mengarahkan ke situs palsu atau menginstal malware di perangkat.",
  },
  {
    term: "Investasi Bodong",
    definition:
      "Penawaran investasi palsu dengan iming-iming keuntungan besar dalam waktu singkat.",
  },
  {
    term: "Smishing",
    definition:
      "Penipuan melalui pesan singkat yang berisi link palsu atau permintaan informasi pribadi untuk menipu korban.",
  },
  {
    term: "Vishing",
    definition:
      "Penipuan melalui panggilan suara ketika pelaku menyamar sebagai pihak resmi dan meminta data atau tindakan tertentu.",
  },
  {
    term: "Spoofing",
    definition:
      "Pemalsuan identitas, nomor, alamat email, atau situs agar komunikasi terlihat berasal dari pihak yang tepercaya.",
  },
  {
    term: "Deepfake",
    definition:
      "Konten audio, foto, atau video yang dimanipulasi dengan teknologi AI untuk meniru seseorang atau membuat informasi palsu.",
  },
  {
    term: "Ransomware",
    definition:
      "Malware yang mengunci atau mengenkripsi file korban lalu meminta tebusan untuk mengembalikan akses.",
  },
  {
    term: "SIM Swap",
    definition:
      "Pengambilalihan nomor telepon dengan memindahkannya ke kartu SIM lain untuk menerima kode verifikasi korban.",
  },
  {
    term: "Doxing",
    definition:
      "Penyebaran data pribadi seseorang ke publik tanpa izin, seperti alamat, nomor telepon, atau identitas.",
  },
  {
    term: "Two-Factor Authentication (2FA)",
    definition:
      "Lapisan keamanan tambahan yang meminta dua bentuk verifikasi saat login, misalnya password dan kode dari authenticator.",
  },
  {
    term: "Password Manager",
    definition:
      "Aplikasi untuk menyimpan dan membuat password unik secara aman sehingga kamu tidak perlu memakai password yang sama.",
  },
  {
    term: "Zero-Day",
    definition:
      "Celah keamanan yang belum diketahui atau belum memiliki perbaikan resmi ketika mulai dimanfaatkan.",
  },
];

const chatExamples = [
  {
    image: foto1,
    alt: "Contoh pola chat scam 1",
    label: "Hadiah",
    title: "Hadiah palsu",
    description:
      "Pesan mengaku dari program loyalitas dan menjanjikan hadiah Rp2 juta. Korban diarahkan ke link verifikasi lalu diminta menyerahkan data rekening dan kode OTP.",
    flags: [
      "Nomor pengirim tidak dikenal.",
      "Hadiah datang tanpa pernah mengikuti program.",
      "Diminta mengisi OTP lewat sebuah link.",
    ],
    action:
      "Cek promo lewat aplikasi resmi. OTP tidak pernah diminta siapa pun, termasuk bank.",
  },
  {
    image: foto2,
    alt: "Contoh pola chat scam 2",
    label: "Bank",
    title: "Bank palsu",
    description:
      "Pelaku mengaku dari bank dan menyebut ada aktivitas mencurigakan. Korban diminta verifikasi dalam waktu singkat, lalu menyerahkan nomor kartu ATM, PIN, dan OTP.",
    flags: [
      "Bank tidak pernah meminta PIN atau OTP lewat chat.",
      "Nomor pengirim bukan kanal resmi.",
      "Ada ancaman rekening diblokir.",
    ],
    action:
      "Hubungi call center dari nomor di aplikasi resmi. Jangan klik link atau membalas pesan.",
  },
  {
    image: foto3,
    alt: "Contoh pola chat scam 3",
    label: "Marketplace",
    title: "Marketplace palsu",
    description:
      "Pesanan diklaim bermasalah dan korban diarahkan ke domain tiruan seperti t0koped1a.com untuk melakukan konfirmasi pembayaran.",
    flags: [
      "Domain tiruan: t0koped1a.com.",
      "Verifikasi dilakukan di luar aplikasi.",
      "Pesan dikirim dari nomor pribadi.",
    ],
    action:
      "Buka aplikasi marketplace langsung dan cek menu Pesanan. Jangan login lewat link.",
  },
  {
    image: foto4,
    alt: "Contoh pola chat scam 4",
    label: "Kurir",
    title: "Kurir palsu",
    description:
      "Paket diklaim gagal dikirim karena alamat tidak sesuai. Korban diminta membayar biaya admin lewat situs palsu cek-paket.sh0pee-expres.com.",
    flags: [
      "Domain tiruan: sh0pee-expres.com.",
      "Biaya tambahan diminta di luar aplikasi.",
      "Nomor pengirim tidak dikenal.",
    ],
    action:
      "Cek nomor resi di aplikasi belanja. Biaya kirim ulang yang sah muncul di aplikasi.",
  },
];

// Soal tiap bab diambil dari isi bacaan bab itu sendiri.
const quizBab1: QuizQuestion[] = [
  {
    robot: rToa,
    from: "Akun promo",
    prompt: "Promo cuma berlaku 10 menit lagi! Transfer sekarang atau kesempatanmu hangus.",
    options: ["Urgency", "Fake Investment", "Phishing"],
    answer: 0,
    why: "Urgency. Pelaku bikin situasi mendesak supaya kamu nggak sempat mikir atau cek dulu.",
  },
  {
    robot: rChat,
    from: "Admin Official Store",
    prompt: "Halo Kak, pesanan Anda bermasalah. Mohon konfirmasi data kartu lewat DM ini ya.",
    options: ["Threat", "Fake Customer Service", "Fake Investment"],
    answer: 1,
    why: "Fake Customer Service. Pelaku nyamar jadi CS biar kamu mau kasih data atau ikuti instruksinya.",
  },
  {
    robot: rTelepon,
    from: "Nomor tak dikenal",
    prompt: "Kalau nggak transfer hari ini, foto-foto pribadimu kami sebar.",
    options: ["Threat", "Urgency", "Impersonation"],
    answer: 0,
    why: "Threat. Pelaku pakai rasa takut dan ancaman supaya kamu nurut.",
  },
  {
    robot: rLaptop,
    from: "Grup investasi",
    prompt: "Setor 1 juta, minggu depan balik 3 juta. Dijamin tanpa risiko!",
    options: ["Phishing", "Fake Investment", "Fake Customer Service"],
    answer: 1,
    why: "Fake Investment. Untung besar, cepat, dan \"tanpa risiko\" itu tanda investasi bodong.",
  },
];

const quizBab2: QuizQuestion[] = [
  {
    robot: rChat,
    from: "0857-xxxx-xxxx",
    prompt: "Selamat! Kamu dapat hadiah Rp2 juta. Klik link ini lalu isi OTP buat klaim.",
    options: ["Klik link, isi data", "Cek lewat aplikasi resmi", "Balas minta bukti"],
    answer: 1,
    why: "Hadiah palsu. Cek promo lewat aplikasi resmi, dan OTP nggak pernah diminta siapa pun.",
  },
  {
    robot: rBendera,
    prompt: "Dari dua alamat ini, mana yang patut kamu curigai?",
    options: ["tokopedia.com", "t0koped1a.com"],
    answer: 1,
    why: "Domain tiruan pakai angka 0 dan 1 buat ganti huruf o dan i. Selalu baca alamatnya pelan-pelan.",
  },
  {
    robot: rTelepon,
    from: "Bank (nomor pribadi)",
    prompt: "Ada aktivitas mencurigakan di rekening Anda. Segera kirim nomor kartu, PIN, dan OTP.",
    options: ["Kirim biar aman", "Hubungi call center resmi", "Tanya nama petugasnya"],
    answer: 1,
    why: "Bank palsu. Hubungi call center dari nomor di aplikasi resmi, jangan balas pesannya.",
  },
  {
    robot: rScreenshot,
    from: "Kurir Ekspres",
    prompt: "Paket gagal dikirim. Bayar biaya admin di cek-paket.sh0pee-expres.com",
    options: ["Di link dari kurir", "Di aplikasi belanja", "Lewat transfer ke kurir"],
    answer: 1,
    why: "Kurir palsu. Biaya kirim ulang yang sah selalu muncul di aplikasi belanja.",
  },
];

const quizBab3: QuizQuestion[] = [
  {
    robot: rTelepon,
    prompt: "Penipuan lewat panggilan suara, pelakunya ngaku pihak resmi. Istilahnya?",
    options: ["Smishing", "Vishing", "Spoofing"],
    answer: 1,
    why: "Vishing = voice phishing. Kalau lewat SMS namanya smishing.",
  },
  {
    robot: rGembok,
    prompt: "Login butuh password plus kode dari aplikasi authenticator. Ini namanya?",
    options: ["Two-Factor Authentication", "Zero-Day", "Password Manager"],
    answer: 0,
    why: "2FA, lapisan keamanan kedua. Akunmu tetap aman walau password bocor.",
  },
  {
    robot: rLaptop,
    prompt: "File di laptop tiba-tiba terkunci, lalu muncul permintaan tebusan. Ini ulah…",
    options: ["Ransomware", "Deepfake", "Doxing"],
    answer: 0,
    why: "Ransomware, malware yang mengunci file lalu minta tebusan.",
  },
  {
    robot: rScreenshot,
    prompt: "Video \"bos\" minta transfer, padahal wajah dan suaranya buatan AI. Istilahnya?",
    options: ["Spoofing", "Data Breach", "Deepfake"],
    answer: 2,
    why: "Deepfake, konten tiruan buatan AI. Konfirmasi lewat jalur lain sebelum percaya.",
  },
];

export default function Education() {
  const [query, setQuery] = useState("");
  const [activeChat, setActiveChat] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  useEnterOnView();

  const keyword = query.trim().toLowerCase();
  const filteredGlossary = keyword
    ? glossary.filter((item) =>
        `${item.term} ${item.definition}`.toLowerCase().includes(keyword),
      )
    : glossary.slice(0, 6);

  return (
    <div className="w-full pb-20 pt-24 lg:pt-28">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6 lg:px-8">
        <section
          id="hero-section"
          className="flex min-h-[calc(100svh-7rem)] items-stretch justify-center lg:min-h-0 lg:items-center"
        >
          <div className="relative grid w-full content-evenly gap-6 rounded-[32px] bg-white/50 px-5 py-10 shadow-md sm:gap-8 sm:rounded-[44px] sm:px-10 lg:min-h-[480px] lg:grid-cols-[1fr_auto] lg:content-center lg:items-center lg:gap-x-10 lg:gap-y-6 lg:py-8 lg:ps-16 lg:pr-14 xl:ps-24">
            <div className="order-2 text-center lg:col-start-1 lg:row-start-1 lg:text-left">
              <h1 className="text-[36px] font-bold leading-[1.05] tracking-tight text-[#26384A] sm:text-[48px] lg:text-[60px]">
                <span className="cs-line">
                  <span style={{ animationDelay: "0.1s" }}>
                    Yuk kenali{" "}
                    <span className="relative inline-block px-1">
                      <span aria-hidden className="cs-highlight absolute inset-x-0 bottom-[0.08em] top-[0.45em] -z-10 -rotate-1 rounded-sm bg-[#FDE68A]" />
                      scam,
                    </span>
                  </span>
                </span>
                <span className="cs-line"><span style={{ animationDelay: "0.24s" }}>sebelum terjadi.</span></span>
              </h1>
              <p style={{ animationDelay: "0.5s" }} className="cs-enter mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-[#3F4E5E] sm:text-[17px] lg:mx-0">
                Pelajari cara penipuan bekerja, tanda-tanda yang perlu
                diperhatikan, dan langkah sederhana untuk melindungi diri.
              </p>
            </div>

            <div className="cs-robot-in relative order-1 mx-auto w-fit lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:justify-self-end">
              <div
                aria-hidden
                className="cs-enter-scale absolute left-1/2 top-1/2 -z-10 aspect-square w-[95%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#D6E8FF_0%,rgba(214,232,255,0)_70%)]"
              />
              <Robot
                src={heroRobot}
                alt="Maskot CegahScam sedang membaca buku"
                motion="float"
                interactive
                className="w-72 object-contain sm:w-72 lg:h-[clamp(320px,56vh,480px)] lg:w-auto"
              />
              <ul
                aria-label="Contoh modus yang dibahas"
                className="pointer-events-none hidden text-[11.5px] min-[420px]:block font-semibold leading-tight text-[#26384A] sm:text-[12.5px]"
              >
                {[
                  { text: "Panggilan tak dikenal", pos: "-left-8 top-[10%] sm:-left-14", tilt: "-rotate-6", delay: "1s" },
                  { text: "Peringatan palsu", pos: "-right-3 top-[40%] sm:-right-6", tilt: "rotate-3", delay: "1.2s" },
                  { text: "Data dicuri", pos: "-left-4 bottom-[12%] sm:-left-10", tilt: "-rotate-2", delay: "1.4s" },
                ].map((note) => (
                  <li key={note.text} style={{ animationDelay: note.delay }} className={`cs-card-in absolute ${note.pos}`}>
                    <span className={`relative block ${note.tilt} rounded-[3px] bg-[#FFF8DC] px-3 pb-2 pt-3 shadow-[2px_3px_0_rgba(68,102,133,0.18)]`}>
                      <span aria-hidden className="absolute -top-1.5 left-1/2 h-3 w-9 -translate-x-1/2 rotate-2 bg-[#ADCEFF]/70" />
                      {note.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ animationDelay: "0.65s" }} className="cs-enter order-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:col-start-1 lg:row-start-2 lg:justify-start">
              <a
                href="#modus"
                className="whitespace-nowrap rounded-2xl bg-[#2b86c4] px-6 py-3 text-center text-[15px] font-semibold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-[#47a8e4] hover:shadow-lg sm:text-base"
              >
                Mulai dari modus terkini
              </a>
              <Link
                to="/analysis"
                className="whitespace-nowrap rounded-2xl bg-white px-6 py-3 text-center text-[15px] font-semibold text-[#2b86c4] shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-[#EAF6FD] hover:shadow-lg sm:text-base"
              >
                Periksa pesan mencurigakan
              </Link>
            </div>

          </div>
        </section>

        <section id="modus" className="mt-20 scroll-mt-32 lg:mt-24">
          <div data-enter="up" className="mb-8 flex flex-col items-center gap-6 rounded-[30px] bg-white/50 p-5 shadow-sm sm:p-7 lg:mb-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center lg:gap-10">
            <Robot
              src={robotModus}
              alt="Maskot CegahScam memeriksa modus scam dengan kaca pembesar"
              motion="bob"
              interactive
              className="w-40 shrink-0 object-contain drop-shadow-xl sm:w-48 lg:mx-auto lg:w-full lg:max-w-[240px]"
            />

            <div className="text-center lg:text-left">
              <span className="block text-[12px] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">Bab 1 · Kenali modusnya</span>
              <h2 className="mt-1 text-balance text-[26px] font-bold leading-tight text-[#26384A] sm:text-[32px] lg:text-[40px]">
                Modus Scam Terkini
              </h2>
              <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#52789A] lg:text-[15px]">
                Pelajari bagaimana pelaku menggunakan pesan, akun palsu, link
                mencurigakan, dan berbagai cara lain untuk memperdaya korban.
              </p>
            </div>
          </div>

          <div data-stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {modus.map((item, i) => (
              <article
                key={item.title}
                className="group rounded-2xl border border-white/70 bg-white/65 p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#A5C6FF] hover:bg-white hover:shadow-lg sm:p-6"
              >
                <span className="mb-2 block text-[32px] font-black leading-none tracking-tight text-[#F59E0B]/80 transition-colors duration-200 group-hover:text-[#F59E0B]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[17px] font-bold leading-snug text-[#446685]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#3F4E5E]">
                  {item.body}
                </p>
              </article>
            ))}
          </div>

          <ChapterQuiz title="Kuis Bab 1 · Modus apa ini?" questions={quizBab1} />
        </section>

        <section id="pola" className="mt-20 scroll-mt-32 lg:mt-24">
          <div data-enter="up" className="mb-8 flex flex-col items-center gap-6 rounded-[30px] bg-white/50 p-5 shadow-sm sm:p-7 lg:mb-10 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center lg:gap-10">
            <Robot
              src={robotChat}
              alt="Maskot CegahScam menunjukkan contoh pesan scam di ponsel"
              motion="sway"
              interactive
              className="w-40 shrink-0 object-contain drop-shadow-xl sm:w-48 lg:mx-auto lg:w-full lg:max-w-[240px]"
            />

            <div className="text-center lg:text-left">
              <span className="block text-[12px] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">Bab 2 · Lihat contohnya</span>
              <h2 className="mt-1 text-balance text-[26px] font-bold leading-tight text-[#26384A] sm:text-[32px] lg:text-[40px]">
                Pola Chat Scam yang Sering Terjadi
              </h2>
              <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#52789A] lg:text-[15px]">
                Beberapa pola chat penipuan, scam, dan phishing yang sering
                terjadi.
              </p>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap gap-2">
              {chatExamples.map((item, index) => {
                const isActive = activeChat === index;

                return (
                  <button
                    key={item.alt}
                    type="button"
                    onClick={() => setActiveChat(index)}
                    aria-pressed={isActive}
                    className={`rounded-2xl px-5 py-2.5 text-sm font-semibold shadow-md transition duration-200 hover:-translate-y-0.5 ${
                      isActive
                        ? "bg-[#2b86c4] text-white"
                        : "bg-white text-[#2b86c4] hover:bg-[#EAF6FD]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div key={activeChat} className="cs-swap mt-6 grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:items-stretch md:gap-8">
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={`Perbesar contoh chat: ${chatExamples[activeChat].title}`}
                className="group relative mx-auto block w-full max-w-[520px] cursor-zoom-in overflow-hidden rounded-2xl bg-[#1F262B] shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/40 md:h-full md:min-h-[340px]"
              >
                <img
                  src={chatExamples[activeChat].image}
                  alt=""
                  className="h-auto w-full transition duration-300 group-hover:scale-[1.02] md:absolute md:inset-0 md:h-full md:object-cover md:object-top"
                />
                {/* Di layar lebar foto mengikuti tinggi penjelasan; sisanya terlihat saat diperbesar. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-20 bg-linear-to-t from-[#1F262B] to-transparent md:block"
                />
                <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-semibold text-[#1F4E79] shadow-md">
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="m20 20-4.2-4.2M11 8.5v5M8.5 11h5" />
                  </svg>
                  Ketuk untuk memperbesar
                </span>
              </button>

              <div className="flex flex-col rounded-2xl bg-white p-5 shadow-sm sm:p-6">
                <h3 className="text-xl font-bold text-[#26384A]">
                  {chatExamples[activeChat].title}
                </h3>
                <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-[#3F4E5E]">
                  {chatExamples[activeChat].description}
                </p>

                <div className="mt-5">
                  <p className="text-[13px] font-bold text-[#111827]">
                    Tanda bahaya
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {chatExamples[activeChat].flags.map((flag) => (
                      <li
                        key={flag}
                        className="flex gap-2.5 text-[13px] leading-relaxed text-[#3F4E5E]"
                      >
                        <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#E11D48]" />
                        {flag}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-5">
                  <div className="rounded-xl bg-[#EAF6FD] px-4 py-3">
                    <p className="text-[13px] font-bold text-[#2b86c4]">
                      Yang perlu dilakukan
                    </p>
                    <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-[#3F4E5E]">
                      {chatExamples[activeChat].action}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {zoomOpen && (
            <ImageLightbox
              src={chatExamples[activeChat].image}
              alt={`Contoh chat: ${chatExamples[activeChat].title}`}
              onClose={() => setZoomOpen(false)}
            />
          )}
          <ChapterQuiz title="Kuis Bab 2 · Kamu harus gimana?" questions={quizBab2} />
        </section>

        <section id="glosarium" className="mt-20 scroll-mt-32 lg:mt-24">
          <div data-enter="up" className="mb-8 flex flex-col items-center gap-6 rounded-[30px] bg-white/50 p-5 shadow-sm sm:p-7 lg:mb-10 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-center lg:gap-10">
            <Robot
              src={robotKamus}
              alt="Maskot CegahScam memegang perisai"
              motion="float"
              interactive
              className="w-40 shrink-0 object-contain drop-shadow-xl sm:w-48 lg:order-2 lg:mx-auto lg:w-full lg:max-w-[240px]"
            />

            <div className="text-center lg:order-1 lg:text-left">
              <span className="block text-[12px] font-bold uppercase tracking-[0.12em] text-[#F59E0B]">Bab 3 · Pahami istilahnya</span>
              <h2 className="mt-1 text-balance text-[26px] font-bold leading-tight text-[#26384A] sm:text-[32px] lg:text-[40px]">
                Kamus Keamanan Digital
              </h2>
              <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[#52789A] lg:text-[15px]">
                Kenali istilah penting seputar penipuan digital agar kamu lebih
                waspada dan terlindungi.
              </p>
            </div>
          </div>

          <div data-enter="up" className="rounded-3xl border border-white/70 bg-white/55 p-5 shadow-sm sm:p-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52789A]"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari istilah, misalnya OTP"
                  aria-label="Cari istilah keamanan digital"
                  className="w-full rounded-full border border-[#446685]/20 bg-white/80 py-2.5 pl-10 pr-4 text-sm text-[#111827] outline-none transition placeholder:text-[#52789A]/70 focus:border-[#3385FF] focus:ring-2 focus:ring-[#3385FF]/20"
                />
              </div>

              <p className="text-[12px] text-[#52789A]">
                Menampilkan{" "}
                <span className="font-semibold text-[#111827]">
                  {filteredGlossary.length}
                </span>{" "}
                dari {glossary.length} istilah
                {!keyword && " populer"}
              </p>
            </div>

            {filteredGlossary.length > 0 ? (
              <div className="mt-6 grid gap-x-10 sm:grid-cols-2">
                {filteredGlossary.map((item) => (
                  <div
                    key={item.term}
                    className="border-t border-[#446685]/12 py-4"
                  >
                    <h3 className="text-[15px] font-bold text-[#446685]">
                      {item.term}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#3F4E5E]">
                      {item.definition}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center gap-2 rounded-xl bg-white/70 px-4 py-6 text-center">
                <img src={robotBingung} alt="" aria-hidden className="h-24 w-24 object-contain" />
                <p className="text-sm text-[#52789A]">
                  Belum ada istilah yang cocok. Coba kata kunci lain.
                </p>
              </div>
            )}
          </div>
          <ChapterQuiz title="Kuis Bab 3 · Tebak istilahnya" questions={quizBab3} />
        </section>

        <section id="penutup" className="mt-20 lg:mt-24">
          <div data-enter="up" className="relative overflow-hidden rounded-[28px] bg-[#47a8e4] px-6 py-10 text-white shadow-xl sm:px-10 lg:px-14 lg:py-14">
            <Robot
              src={eduRobot}
              alt="Maskot CegahScam"
              motion="float"
              interactive
              className="relative z-10 mx-auto mb-6 w-45 object-contain lg:absolute lg:bottom-0 lg:right-12 lg:mb-0 lg:w-56"
            />

            <div className="relative z-10 max-w-2xl">
              <blockquote className="text-[24px] font-bold leading-snug sm:text-[30px] lg:text-[34px]">
                “Satu ons pencegahan lebih berharga daripada satu pon
                pengobatan.”
              </blockquote>
              <p className="mt-4 text-sm text-white/75">— Benjamin Franklin</p>
              <Link
                to="/analysis"
                className="mt-7 inline-block rounded-2xl bg-white px-6 py-3 text-[15px] font-semibold text-[#2b86c4] shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-[#EAF6FD] hover:shadow-lg"
              >
                Cek pesan mencurigakan
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

import { platformLabel } from "../../lib/platforms";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/auth";
import { writeDraft } from "../../lib/draft";
import { missingReportFields, readProfile } from "../../lib/profile";
import { POPUP_ROBOT, confirmPopup, showPopup } from "../../utils/popup";
import BackLink from "../../components/BackLink";
import EmergencyHook from "../../components/EmergencyHook";
import Robot from "../../components/Robot";
import robotLetter from "../../assets/Robots/robot-amplop.webp";
import robotMagnifier from "../../assets/Robots/robot-detektif.webp";
import { printLetter } from "../../lib/letterDocument";
import type { ReportDetailRow } from "../../lib/reportDocument";
import { dialable, displayPhone, whatsappUrl } from "../../lib/phone";
import useCopyNumber from "../../hooks/useCopyNumber";
import usePageTitle from "../../hooks/usePageTitle";
import { markRevision } from "../../lib/quota";
import { loadEvidence, newEvidenceId, saveEvidence } from "../../lib/evidenceStore";
import type { Evidence } from "../../lib/evidenceStore";
import EvidencePanel from "../../components/EvidencePanel";
import { showFileError } from "../../utils/popup";

type ActionStep = {
  title: string;
  description: string;
};

type OfficialContact = {
  name: string;
  phone?: string;
  whatsapp?: string | null;
  email?: string | null;
  instagram?: string | null;
  twitter?: string | null;
};

type BankContact = {
  name: string;
  phone?: string;
  whatsapp?: string | null;
};

type EmergencyResult = {
  ai_kronologi?: string;
  langkah_penanganan?: ActionStep[];
  official_contact?: OfficialContact | null;
  official_contacts?: OfficialContact[] | null;
  bank?: BankContact | string | null;
  bank_analysis?: BankContact | null;
  bank_contact?: BankContact | null;
  nama_bank?: string;
  bank_korban?: string;
  bank_name?: string;
  bank_phone?: string;
  bank_whatsapp?: string | null;
  emergencyResponse?: string;
  result?: EmergencyResult;
  data?: EmergencyResult;
};

type ReportKind = "data" | "financial";

type EmergencyReportForm = {
  jenisData?: string[];
  tanggalKejadian?: string;
  kanalMedia?: string;
  tindakanPelaku?: string[];
  statusAkses?: string;
  jenisBank?: string;
  tujuanTransaksi?: string[];
  namaInstitusi?: string;
  nomorRekening?: string;
  namaPemilikRekening?: string;
  nominalKerugian?: string;
  bukti?: string;
  buktiId?: string;
  detailKronologi?: string;
  showInputLainnya?: boolean;
  tindakanLainnya?: string;
};

const DRAFT_KEYS: Record<ReportKind, string> = {
  data: "emergency-data",
  financial: "emergency-financial",
};

// Isi ulang form dari laporan ini supaya pengguna tinggal mengedit.
function restoreFormDraft(kind: ReportKind, form: EmergencyReportForm) {
  const { bukti: _bukti, buktiId: _buktiId, ...fields } = form;
  void _bukti;
  void _buktiId;
  const base =
    kind === "financial"
      ? {
          jenisBank: "",
          kanalMedia: "",
          tanggalKejadian: "",
          tujuanTransaksi: [],
          namaInstitusi: "",
          nomorRekening: "",
          namaPemilikRekening: "",
          nominalKerugian: "",
          detailKronologi: "",
          showInputLainnya: false,
          tindakanLainnya: "",
        }
      : {
          jenisData: [],
          tanggalKejadian: "",
          kanalMedia: "",
          tindakanPelaku: [],
          detailKronologi: "",
          statusAkses: "",
          showInputLainnya: false,
          tindakanLainnya: "",
        };
  const draft: Record<string, unknown> = { ...base };
  for (const key of Object.keys(base)) {
    const value = fields[key as keyof typeof fields];
    if (value !== undefined) draft[key] = value;
  }
  writeDraft(DRAFT_KEYS[kind], draft);
}

const JENIS_DATA_LABEL: Record<string, string> = {
  "data-pribadi": "Data pribadi (nama, email, nomor telepon)",
  "media-sosial": "Akun media sosial",
  perbankan: "Akun perbankan / finansial",
  kartu: "Data kartu kredit / debit",
  email: "Akun email",
};

const TINDAKAN_PELAKU_LABEL: Record<string, string> = {
  link: "Mengirim tautan mencurigakan",
  "data-pribadi": "Meminta data pribadi",
  otp: "Meminta OTP / PIN / kata sandi",
  menyamar: "Mengaku sebagai pihak tertentu",
};

const STATUS_AKSES_LABEL: Record<string, string> = {
  bisaAkses: "Masih bisa diakses",
  tidakBisaAkses: "Tidak bisa diakses",
  diketahuiLain: "Diketahui pihak lain",
  tidakTahu: "Tidak tahu",
};

const BANK_LABEL: Record<string, string> = {
  bca: "BCA",
  bri: "BRI",
  bni: "BNI",
  mandiri: "Mandiri",
  dana: "DANA",
  ovo: "OVO",
  gopay: "GoPay",
};

const TUJUAN_TRANSAKSI_LABEL: Record<string, string> = {
  link: "Pembelian barang/jasa",
  "data-pribadi": "Biaya administrasi",
  otp: "Hadiah/promo",
  menyamar: "Pinjaman",
};

function formatReportDate(value?: string) {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(
    new Date(year, month - 1, day),
  );
}

function formatRupiah(value?: string) {
  const clean = value?.trim() ?? "";
  const amount = Number(clean);
  if (!clean || Number.isNaN(amount)) return clean;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function joinLabels(
  values: string[] | undefined,
  labels: Record<string, string>,
) {
  return (values ?? [])
    .map((value) => labels[value] ?? value)
    .filter((value) => Boolean(value?.trim()))
    .join(", ");
}

function buildDetailRows(
  form: EmergencyReportForm | undefined,
  kind: ReportKind,
): ReportDetailRow[] {
  if (!form) return [];

  const rows: ReportDetailRow[] = [];
  const add = (label: string, value?: string) => {
    const clean = value?.trim();
    if (clean) rows.push({ label, value: clean });
  };

  add("Tanggal Kejadian", formatReportDate(form.tanggalKejadian));
  add(
    "Kanal Media",
    platformLabel(form.kanalMedia ?? ""),
  );

  if (kind === "data") {
    add("Jenis Data Bocor", joinLabels(form.jenisData, JENIS_DATA_LABEL));
    add("Tindakan Pelaku", joinLabels(form.tindakanPelaku, TINDAKAN_PELAKU_LABEL));
    add(
      "Status Akses Akun",
      form.statusAkses
        ? STATUS_AKSES_LABEL[form.statusAkses] ?? form.statusAkses
        : "",
    );
  } else {
    add("Nominal Kerugian", formatRupiah(form.nominalKerugian));
    add(
      "Bank / Dompet Korban",
      form.jenisBank ? BANK_LABEL[form.jenisBank] ?? form.jenisBank : "",
    );
    add(
      "Tujuan Transaksi",
      joinLabels(form.tujuanTransaksi, TUJUAN_TRANSAKSI_LABEL),
    );
    add("Institusi yang Mengaku", form.namaInstitusi);
    add("No. Rekening Tujuan", form.nomorRekening);
    add("Nama Pemilik Rekening", form.namaPemilikRekening);
  }

  add("Lampiran Bukti", form.bukti);
  return rows;
}

type ReportCopy = {
  label: string;
  intro: string;
  summary: string;
  steps: ActionStep[];
  contact: OfficialContact;
  contactNote: string;
  sites: { name: string; url: string; use: string }[];
  formPath: string;
  mascot: string;
  speech: string;
};

const NUMBER_SITE = { name: "aduannomor.id", url: "https://aduannomor.id", use: "Laporkan nomor telepon atau SMS penipu" };

const REPORT_COPY: Record<ReportKind, ReportCopy> = {
  data: {
    label: "Kebocoran Data",
    intro:
      "Ringkasan, langkah penanganan, dan kontak rujukan telah disusun berdasarkan bukti yang disampaikan pelapor. Panduan penanganan dan kontak rujukan tersedia di halaman ini, sedangkan berkas PDF berisi surat laporan yang siap dikirimkan kepada pihak berwenang.",
    summary:
      "Pelapor menyampaikan dugaan kebocoran data pribadi. Kronologi dirangkum berdasarkan bukti percakapan yang diunggah tanpa mengubah urutan kejadian. Pelapor disarankan segera mengamankan akun yang terdampak dan menghubungi kanal resmi terkait.",
    steps: [
      {
        title: "Keluar dari Semua Perangkat",
        description:
          'Buka pengaturan keamanan di aplikasi yang terdampak (WhatsApp/Instagram/Email), lalu pilih opsi "Keluar dari semua perangkat" atau "Logout dari semua sesi".',
      },
      {
        title: "Ganti Password Utama & Aktifkan 2FA",
        description:
          "Ubah password email utama, lalu aktifkan autentikasi dua faktor (2FA) memakai aplikasi authenticator, bukan hanya SMS.",
      },
      {
        title: "Beri Peringatan ke Kerabat & Laporkan Akun",
        description:
          "Informasikan ke keluarga dan kontak terdekat bahwa akunmu diretas, supaya tidak ada yang tertipu pinjaman atau permintaan uang atas namamu.",
      },
    ],
    contact: {
      name: "Kementerian Komunikasi dan Digital (Komdigi)",
      phone: "159",
    },
    sites: [
      { name: "aduankonten.id", url: "https://aduankonten.id", use: "Laporkan akun, tautan, atau konten penipuan" },
      NUMBER_SITE,
    ],
    contactNote:
      "Pastikan hanya menghubungi kanal resmi. Jangan pernah mengirimkan OTP atau kata sandi kepada pihak mana pun.",
    formPath: "/emergency/data",
    mascot: robotMagnifier,
    speech: "Aku sudah periksa laporanmu!",
  },
  financial: {
    label: "Penipuan Finansial",
    intro:
      "Ringkasan, langkah penanganan, dan kontak rujukan telah disusun berdasarkan bukti yang disampaikan pelapor. Panduan penanganan dan kontak rujukan tersedia di halaman ini, sedangkan berkas PDF berisi surat laporan yang siap dikirimkan kepada pihak berwenang.",
    summary:
      "Pelapor menyampaikan dugaan penipuan finansial. Kronologi dirangkum berdasarkan bukti transaksi dan percakapan yang diunggah tanpa mengubah urutan kejadian. Pelapor disarankan segera mengamankan rekening dan menghubungi bank atau kanal resmi terkait.",
    steps: [
      {
        title: "Hubungi Call Center Bank Pengirim",
        description:
          "Telepon customer service resmi bank kamu sekarang untuk meminta penguncian sementara rekening penipu dan mengamankan akun pribadimu.",
      },
      {
        title: "Amankan Akses M-Banking & PIN",
        description:
          "Ganti PIN M-Banking, password internet banking, dan PIN ATM dari perangkat yang aman. Jangan memakai password yang sama dengan akun lain.",
      },
      {
        title: "Bawa Draf Laporan ke Kepolisian & Portal Resmi",
        description:
          "Simpan laporan ini sebagai PDF, lalu lampirkan saat membuat Laporan Polisi (STPL) di Polsek/Polres atau saat melapor ke CekRekening.id.",
      },
    ],
    contact: {
      name: "Kontak bank belum tersedia dari hasil analisis",
    },
    sites: [
      { name: "cekrekening.id", url: "https://cekrekening.id", use: "Laporkan rekening tujuan penipuan" },
      NUMBER_SITE,
    ],
    contactNote:
      "Gunakan kanal resmi bank yang dianalisis. Jangan pernah mengirimkan OTP atau PIN kepada pihak mana pun.",
    formPath: "/emergency/financial",
    mascot: robotLetter,
    speech: "Tenang, aku bantu rapikan!",
  },
};

const CONTACT_BUTTON =
  "rounded-2xl bg-[#2b86c4] px-4 py-2.5 text-center text-[13px] font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#47a8e4] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/25";

function isReachable(item: OfficialContact) {
  return Boolean(dialable(item.phone) || dialable(item.whatsapp) || item.email?.trim());
}

function instagramUrl(value: string) {
  const handle = value.trim().replace(/^@/, "").replace(/\s+/g, "");
  return handle ? `https://instagram.com/${handle}` : undefined;
}

function twitterHandles(value: string) {
  return value
    .split("/")
    .map((item) => item.trim().replace(/^@/, "").replace(/\s+/g, ""))
    .filter(Boolean);
}

function formalizeReportText(value: string) {
  return value
    .replace(/\bpelapor\b/gi, "saya")
    .replace(/\bkamu\b/gi, "saya")
    .replace(/\bAnda\b/g, "saya")
    .replace(/(^|[.!?]\s+)saya\b/g, "$1Saya");
}

function getReportSummary(
  value: string | undefined,
  fallback: string,
) {
  if (!value || /\[mock mode\]/i.test(value)) {
    return formalizeReportText(fallback);
  }

  return formalizeReportText(value);
}

async function writeToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

type EmergencyReportViewProps = {
  kind: ReportKind;
};

export default function EmergencyReportView({ kind }: EmergencyReportViewProps) {
  const copy = REPORT_COPY[kind];
  const location = useLocation();
  const navigate = useNavigate();
  const { username } = useAuth();
  const response = location.state?.result as EmergencyResult | undefined;
  const form = location.state?.form as EmergencyReportForm | undefined;
  const data = response?.result ?? response?.data ?? response;
  const buktiId = form?.buktiId;
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [evidenceLoading, setEvidenceLoading] = useState(Boolean(buktiId));
  const detailRows = buildDetailRows(
    form && evidence
      ? { ...form, bukti: evidence.name }
      : form?.bukti && !evidenceLoading
        ? { ...form, bukti: `${form.bukti} (foto belum dilampirkan)` }
        : form,
    kind,
  );

  useEffect(() => {
    if (!buktiId) return;
    let active = true;
    void loadEvidence(buktiId, username).then((found) => {
      if (!active) return;
      setEvidence(found);
      setEvidenceLoading(false);
    });
    return () => {
      active = false;
    };
  }, [buktiId, username]);

  // Lampirkan ulang foto, mis. untuk laporan lama atau yang dibuka di perangkat lain.
  async function handlePickEvidence(file: File) {
    const id = buktiId ?? newEvidenceId();
    const saved = await saveEvidence(id, username, file);
    if (!saved) {
      void showFileError("Foto tidak bisa dibaca. Coba pilih foto lain.");
      return;
    }
    setEvidence(saved);
    if (!buktiId) {
      navigate(location.pathname, {
        replace: true,
        state: { ...location.state, form: { ...form, buktiId: id, bukti: saved.name } },
      });
    }
  }

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  usePageTitle(`Laporan ${copy.label} - CegahScam`);

  const aiSummary = data?.ai_kronologi || data?.emergencyResponse;
  const ownStory = form?.detailKronologi?.trim();
  const summary =
    ownStory && (!aiSummary || /\[mock mode\]/i.test(aiSummary))
      ? ownStory
      : getReportSummary(aiSummary, copy.summary);
  const steps = data?.langkah_penanganan?.length
    ? data.langkah_penanganan
    : copy.steps;
  const analyzedBankContact =
    data?.bank_analysis ??
    data?.bank_contact ??
    (typeof data?.bank === "object" ? data.bank : null) ??
    (data?.bank_name
      ? {
          name: data.bank_name,
          phone: data.bank_phone,
          whatsapp: data.bank_whatsapp,
        }
      : data?.nama_bank || data?.bank_korban
        ? { name: data.nama_bank ?? data.bank_korban! }
        : typeof data?.bank === "string"
          ? { name: data.bank }
          : null) ??
    data?.official_contact;
  const contact =
    kind === "financial"
      ? analyzedBankContact ?? copy.contact
      : data?.official_contact ?? copy.contact;
  const listedContacts = (
    data?.official_contacts?.length ? data.official_contacts : [contact]
  ).filter((item): item is OfficialContact => Boolean(item && item.name));
  // Kalau tidak ada satu pun yang bisa dihubungi, tambahkan kanal bawaan (mis. Komdigi 159).
  const contactList =
    listedContacts.some(isReachable) || !isReachable(copy.contact)
      ? listedContacts
      : [...listedContacts, copy.contact];

  const letter = {
    recipient:
      kind === "financial" && analyzedBankContact?.name
        ? `Kepada Yth. ${analyzedBankContact.name},`
        : "Kepada Yth. Pihak yang Berwenang,",
    opening: `melalui pesan ini saya menyampaikan laporan terkait dugaan ${copy.label.toLowerCase()}. Laporan ini saya susun berdasarkan informasi dan bukti yang saya sampaikan melalui CegahScam.`,
    chronologyLabel: "Berikut kronologi yang saya alami:",
    request:
      "Saya memohon agar laporan ini dapat ditindaklanjuti sesuai prosedur yang berlaku, termasuk pemeriksaan terhadap pihak yang diduga melakukan tindakan tersebut. Bukti pendukung siap saya serahkan apabila diperlukan.",
    closing:
      "Demikian laporan ini saya sampaikan. Atas perhatian dan tindak lanjutnya, saya mengucapkan terima kasih.",
    signOff: "Hormat saya,",
    signer: "Pelapor",
  };

  const profile = readProfile(username);
  if (profile.nama.trim()) letter.signer = profile.nama.trim();

  const message = [
    `*LAPORAN ${copy.label.toUpperCase()}*`,
    "",
    letter.recipient,
    "",
    "Dengan hormat,",
    letter.opening,
    "",
    ...(detailRows.length
      ? [
          "Rincian kejadian:",
          ...detailRows.map((row) => `- ${row.label}: ${row.value}`),
          "",
        ]
      : []),
    letter.chronologyLabel,
    summary,
    "",
    letter.request,
    "",
    letter.closing,
    "",
    letter.signOff,
    letter.signer,
  ].join("\n");

  const mainContact = contactList.find(isReachable);
  const mainPhone = dialable(mainContact?.phone);
  const mainWhatsapp = dialable(mainContact?.whatsapp);
  const mainEmail = mainContact?.email?.trim() ?? "";
  const { copied: copiedNumber, canCall, pressNumber } = useCopyNumber();

  const shareLink = `https://wa.me/?text=${encodeURIComponent(message)}`;

  async function handleCopy() {
    setCopyError("");
    try {
      await writeToClipboard(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyError("Teks gagal disalin. Blok teks di bawah lalu salin manual.");
    }
  }

  async function handleDownloadPdf() {
    if (evidenceLoading) return;
    const missing = missingReportFields(profile);
    if (missing.length > 0) {
      const goToProfile = await showPopup({
        robot: POPUP_ROBOT.mikir,
        title: "Lengkapi data dirimu dulu",
        text: `Surat laporan mencantumkan identitas pelapor. Isi dulu: ${missing.join(", ").toLowerCase()}.`,
        confirmText: "Lengkapi profil",
        cancelText: "Nanti saja",
      });
      if (goToProfile) navigate("/profile", { state: { needReportData: true } });
      return;
    }

    if (!evidence) {
      const proceed = await confirmPopup({
        robot: POPUP_ROBOT.mikir,
        title: "Foto bukti belum terlampir",
        text: "Surat akan dibuat tanpa foto. Kalau fotonya mau ikut, pilih Batal lalu tekan \"Lampirkan foto\" di bagian Lampiran Bukti.",
        confirmText: "Cetak tanpa foto",
      });
      if (!proceed) return;
    }

    const reporterRows: ReportDetailRow[] = [
      { label: "Nama Lengkap", value: profile.nama },
      { label: "Nomor Telepon", value: profile.telepon },
      { label: "Email", value: profile.email ?? "" },
      { label: "Status", value: profile.status ?? "" },
      {
        label: "Alamat",
        value: `${profile.alamat}, ${profile.kota}, ${profile.provinsi} ${profile.kodePos}`,
      },
    ];

    const now = new Date();
    const generatedDate = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "long",
    }).format(now);
    const localDay = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const reportCode = `CS-${localDay}-${kind.toUpperCase()}`;

    printLetter({
      windowTitle: `Laporan ${copy.label} - CegahScam`,
      documentCode: reportCode,
      title: `Laporan Dugaan ${copy.label}`,
      subject: `Pengaduan dugaan ${copy.label.toLowerCase()}`,
      recipient:
        kind === "financial" && analyzedBankContact?.name
          ? analyzedBankContact.name
          : "Pihak yang Berwenang",
      opening: "Saya yang bertanda tangan di bawah ini:",
      reporter: reporterRows,
      incidentIntro: `Dengan ini menyampaikan laporan dugaan ${copy.label.toLowerCase()} yang saya alami, dengan rincian sebagai berikut:`,
      // Lampiran sudah disebut di kepala surat.
      incident: detailRows.filter((row) => row.label !== "Lampiran Bukti"),
      chronology: summary,
      request: evidence
        ? "Saya memohon agar laporan ini dapat ditindaklanjuti sesuai prosedur yang berlaku, termasuk pemeriksaan terhadap pihak yang diduga melakukan tindakan tersebut. Foto bukti saya sertakan pada lampiran surat ini."
        : letter.request,
      closing: letter.closing,
      place: profile.kota,
      date: generatedDate,
      signer: letter.signer,
      attachment: evidence ? { dataUrl: evidence.dataUrl, name: evidence.name } : null,
    });
  }

  return (
    <div className="mx-auto w-full pb-20 pt-[88px] sm:pt-24 lg:pt-32">
      <div
        id="hero-section"
        className="relative mx-auto flex w-full max-w-[1160px] flex-col justify-center px-4"
      >
        <div className="z-10 mb-4 sm:absolute sm:left-4 sm:top-0 sm:mb-0">
          <BackLink
            to="/emergency"
            label="Darurat"
            confirmTitle="Tinggalkan laporan ini?"
            confirmMessage={
              data
                ? "Laporan ini tetap bisa kamu buka lagi di halaman Riwayat. Foto buktinya hanya tersimpan di perangkat ini."
                : undefined
            }
            confirmAction="Ya, tinggalkan"
            cancelAction="Tetap di sini"
          />
        </div>
        <EmergencyHook />
        <div className="mx-auto my-6 flex w-full max-w-[800px] items-center justify-between gap-2 rounded-[24px] bg-white/30 px-3 py-4 shadow-xl sm:gap-4 sm:rounded-[50px] sm:px-8">
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="flex h-6 w-6 items-center justify-center rounded-full bg-[#667085] text-[12px] text-white">
              1
            </p>
            <p className="text-[11px] text-[#667085] sm:text-sm">Pilih Kasus</p>
          </div>
          <div className="h-px flex-1 bg-[#667085]/50" />
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="flex h-6 w-6 items-center justify-center rounded-full bg-[#667085] text-[12px] text-white">
              2
            </p>
            <p className="text-[11px] text-[#667085] sm:text-sm">Isi Data</p>
          </div>
          <div className="h-px flex-1 bg-[#667085]/50" />
          <div className="flex flex-col items-center gap-1.5 text-center">
            <p className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5E83A5] text-[12px] text-white">
              3
            </p>
            <p className="text-[11px] font-bold text-[#5E83A5] sm:text-sm">
              Hasil Laporan
            </p>
          </div>
        </div>
      </div>

      <div className="reveal mx-auto mt-8 flex w-full max-w-[900px] flex-col gap-5 px-4 lg:mt-10">
        <section className="relative overflow-hidden rounded-4xl bg-white p-5 shadow-xl shadow-[#8FA9C4]/20 sm:p-7">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[#EAF2FA]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute bottom-10 left-52 h-2.5 w-2.5 rounded-full bg-[#F7C873]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-44 top-12 h-2 w-2 rounded-full bg-[#85B6FF] robot-float"
          />

          <div className="relative grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-center">
            <div className="relative mx-auto flex w-full max-w-[260px] flex-col items-center">
              <div
                aria-hidden
                className="absolute bottom-12 h-44 w-44 rounded-full bg-linear-to-br from-[#DCEAF8] to-[#F7FAFD] sm:h-52 sm:w-52"
              />
              <div
                aria-hidden
                className="absolute bottom-8 h-48 w-48 rounded-full border border-dashed border-[#BBD4E9] sm:h-56 sm:w-56"
              />

              <Robot
                src={copy.mascot}
                alt="Maskot CegahScam"
                motion="bob"
                interactive
                className="relative h-44 w-auto object-contain drop-shadow-[0_18px_25px_rgba(82,120,154,0.25)] sm:h-56 lg:h-60"
              />

              <div className="relative -mt-3 rounded-2xl bg-white px-4 py-2 text-center text-[12px] font-semibold text-[#52789A] shadow-lg shadow-[#8FA9C4]/30">
                <span
                  aria-hidden
                  className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white"
                />
                {copy.speech}
              </div>
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#52789A]">
                {copy.label}
              </p>
              <h1 className="mt-1 text-2xl font-bold leading-tight text-[#446685] sm:text-[28px]">
                Laporan {copy.label} sudah siap
              </h1>
              <p className="mt-2 max-w-130 text-[13px] leading-relaxed text-[#5B6B7C] sm:text-[14px]">
                {copy.intro}
              </p>

              <div className="mt-5 rounded-2xl border border-[#E1EAF2] bg-[#F7FAFD] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#52789A]">
                    Ringkasan Laporan
                  </p>
                  <a
                    href={shareLink}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full bg-[#25D366] px-3 py-1.5 text-[12px] font-bold text-white shadow-sm transition hover:bg-[#1FB855]"
                  >
                    WhatsApp
                  </a>
                </div>
                <p className="mt-2 max-h-36 overflow-y-auto whitespace-pre-line pr-2 text-[13px] leading-relaxed text-[#5B6B7C] sm:text-sm">
                  {summary}
                </p>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="rounded-2xl bg-[#2b86c4] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#47a8e4]"
                >
                  Unduh PDF
                </button>
              </div>

              {copyError && (
                <p className="mt-3 text-sm text-[#B91C1C]">{copyError}</p>
              )}
            </div>
          </div>
        </section>

        {form && (
          <EvidencePanel
            evidence={evidence}
            loading={evidenceLoading}
            onPick={(file) => void handlePickEvidence(file)}
          />
        )}

        <div className="grid gap-5 lg:grid-cols-2">
          <section className="flex flex-col rounded-4xl bg-white p-5 shadow-xl shadow-[#8FA9C4]/20 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold leading-tight text-[#446685] sm:text-2xl">
                Template Pesan
              </h2>
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-2xl border border-[#C8D6E3] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#2b86c4] transition hover:bg-[#EAF6FD]"
              >
                {copied ? "Tersalin!" : "Salin"}
              </button>
            </div>
            <pre className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-[#F3F7FB] p-4 font-sans text-[12px] leading-relaxed text-[#3F4E5E]">
              {message}
            </pre>
          </section>

          <section className="flex flex-col rounded-4xl bg-white p-5 shadow-xl shadow-[#8FA9C4]/20 sm:p-7">
            <h2 className="text-xl font-bold leading-tight text-[#446685] sm:text-2xl">
              Kontak Rujukan
            </h2>

            <div className="mt-4 flex flex-1 flex-col gap-4 rounded-2xl border border-[#D7E1EA] p-4">
              <ul className="flex flex-col gap-4">
                {contactList.map((item, index) => {
                  const phone = item.phone?.trim() ?? "";
                  const wa = item.whatsapp?.trim() ?? "";
                  const igUrl = item.instagram ? instagramUrl(item.instagram) : undefined;
                  const handles = item.twitter ? twitterHandles(item.twitter) : [];

                  return (
                    <li
                      key={`${item.name}-${index}`}
                      className="flex flex-col gap-2 border-t border-[#E7EEF6] pt-3 first:border-t-0 first:pt-0"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2FA] text-sm font-bold text-[#52789A]">
                          {item.name.charAt(0)}
                        </span>
                        <div className="flex min-w-0 flex-col gap-1">
                          <p className="font-bold text-[#26384A]">{item.name}</p>
                          {phone && (
                            <a
                              href={`tel:${dialable(phone)}`}
                              onClick={(event) => pressNumber(event, phone)}
                              className="text-[13px] font-semibold text-[#52789A] hover:underline"
                            >
                              {displayPhone(phone)}
                            </a>
                          )}
                          {wa && (
                            <a
                              href={whatsappUrl(wa)}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[13px] font-semibold text-[#1F7A53] hover:underline"
                            >
                              WhatsApp: {displayPhone(wa)}
                            </a>
                          )}
                          {item.email && (
                            <a
                              href={`mailto:${item.email}`}
                              className="break-words text-[13px] text-[#52789A] hover:underline"
                            >
                              {item.email}
                            </a>
                          )}
                          {igUrl && (
                            <a
                              href={igUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[13px] text-[#52789A] hover:underline"
                            >
                              {item.instagram}
                            </a>
                          )}
                          {handles.length > 0 && (
                            <span className="flex flex-wrap gap-x-2 gap-y-1 text-[13px] text-[#52789A]">
                              {handles.map((handle) => (
                                <a
                                  key={handle}
                                  href={`https://x.com/${handle}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="hover:underline"
                                >
                                  @{handle}
                                </a>
                              ))}
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {mainContact && (
                <div className="mt-auto flex flex-col gap-2">
                  {mainPhone && (
                    <a href={`tel:${mainPhone}`} onClick={(event) => pressNumber(event, mainPhone)} className={CONTACT_BUTTON}>
                      {canCall ? "Telepon" : "Salin nomor"} {displayPhone(mainPhone)}
                    </a>
                  )}
                  {whatsappUrl(mainWhatsapp) && (
                    <a
                      href={`${whatsappUrl(mainWhatsapp)}?text=${encodeURIComponent(message)}`}
                      target="_blank"
                      rel="noreferrer"
                      className={CONTACT_BUTTON}
                    >
                      Kirim lewat WhatsApp
                    </a>
                  )}
                  {!mainPhone && !mainWhatsapp && mainEmail && (
                    <a
                      href={`mailto:${mainEmail}?subject=${encodeURIComponent(`Laporan ${copy.label}`)}&body=${encodeURIComponent(message)}`}
                      className={CONTACT_BUTTON}
                    >
                      Kirim email
                    </a>
                  )}
                  {copiedNumber && (
                    <p role="status" className="text-center text-[12px] text-[#3F4E5E]">
                      Nomor {displayPhone(copiedNumber)} sudah disalin. Telepon dari ponselmu.
                    </p>
                  )}
                </div>
              )}
            </div>

            <h3 className="mt-4 text-[13px] font-bold text-[#26384A]">Lapor lewat situs resmi</h3>
            <ul className="mt-2 flex flex-col gap-2">
              {copy.sites.map((site) => (
                <li key={site.url}>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-xl border border-[#D7E1EA] px-4 py-2.5 transition-colors hover:border-[#2b86c4] hover:bg-[#F3F9FD] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#47a8e4]/25"
                  >
                    <span className="block text-[13px] font-semibold text-[#1F6FA8]">{site.name}</span>
                    <span className="block text-[12px] text-[#3F4E5E]">{site.use}</span>
                  </a>
                </li>
              ))}
            </ul>

            <p className="mt-3 text-[12px] leading-relaxed text-[#98A2B3]">
              {copy.contactNote}
            </p>
          </section>
        </div>

        <section className="rounded-4xl bg-white p-5 shadow-xl shadow-[#8FA9C4]/20 sm:p-7">
          <h2 className="text-xl font-bold leading-tight text-[#446685] sm:text-2xl">
            Langkah Penanganan
          </h2>

          <ol className="mt-4 flex flex-col gap-5">
            {steps.map((step, index) => (
              <li key={`${step.title}-${index}`} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#52789A] text-[12px] font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <p className="font-bold text-[#26384A]">{step.title}</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-[#5B6B7C]">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex flex-col items-start justify-between gap-3 rounded-4xl bg-white/60 p-5 text-[13px] text-[#5B6B7C] sm:flex-row sm:items-center">
          <p>Data laporan tidak cocok? Kamu bisa memperbaiki isian dari awal.</p>
          <Link
            to={copy.formPath}
            onClick={() => {
              if (form) restoreFormDraft(kind, form);
              markRevision(DRAFT_KEYS[kind]);
            }}
            className="rounded-2xl bg-white px-4 py-2 font-semibold text-[#2b86c4] shadow-md transition hover:-translate-y-0.5 hover:bg-[#EAF6FD]"
          >
            Perbaiki Laporan
          </Link>
        </div>
      </div>
    </div>
  );
}

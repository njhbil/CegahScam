// Daftar kanal yang paling sering dipakai penipu. Yang di luar daftar diisi lewat "Lainnya".
// Layanan AI menerima nama platform sebagai teks bebas.

export const PLATFORM_MAX_LENGTH = 50;

export const PLATFORMS = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "telegram", label: "Telegram" },
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "facebook", label: "Facebook" },
  { value: "sms", label: "SMS" },
  { value: "telepon", label: "Telepon" },
  { value: "email", label: "Email" },
  { value: "marketplace", label: "Marketplace" },
] as const;

export const isListedPlatform = (value: string) => PLATFORMS.some((item) => item.value === value);

// Isian bebas ditampilkan apa adanya.
export const platformLabel = (value: string) =>
  PLATFORMS.find((item) => item.value === value)?.label ?? value;

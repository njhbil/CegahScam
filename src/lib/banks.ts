// Bank dan dompet digital yang paling sering muncul di laporan. Yang lain diisi lewat "Lainnya".

export const BANK_MAX_LENGTH = 50;

export const BANKS = [
  { value: "bca", label: "BCA" },
  { value: "bri", label: "BRI" },
  { value: "bni", label: "BNI" },
  { value: "mandiri", label: "Mandiri" },
  { value: "bsi", label: "BSI" },
  { value: "cimb", label: "CIMB Niaga" },
  { value: "btn", label: "BTN" },
  { value: "jago", label: "Bank Jago" },
  { value: "seabank", label: "SeaBank" },
  { value: "dana", label: "DANA" },
  { value: "ovo", label: "OVO" },
  { value: "gopay", label: "GoPay" },
  { value: "shopeepay", label: "ShopeePay" },
  { value: "linkaja", label: "LinkAja" },
] as const;

// Isian bebas ditampilkan apa adanya.
export const bankLabel = (value: string) =>
  BANKS.find((item) => item.value === value)?.label ?? value;

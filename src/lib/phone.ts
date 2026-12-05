// Semua nomor Indonesia ditulis dengan awalan 0 (08..., 021...), bukan +62.

// Untuk input: hanya angka, awalan 62/+62 jadi 0, dan 8... jadi 08...
export function toLocalPhone(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("62")) digits = `0${digits.slice(2)}`;
  else if (digits.startsWith("8")) digits = `0${digits}`;
  return digits.slice(0, 15);
}

// Untuk tampilan: ganti awalan +62/62 dengan 0 tanpa merusak pemisah lain.
export function displayPhone(value: string): string {
  return value.trim().replace(/^\+?62[\s-]?(?=\d)/, "0");
}

// Satu kolom kadang berisi beberapa nomor ("159 / 021-1234"); yang dihubungi nomor pertama.
// Hasilnya kosong kalau tidak ada nomor yang bisa ditekan.
export function dialable(value?: string | null): string {
  const first = (value ?? "").split(/\/|,|;|\batau\b/i)[0].trim();
  const digits = first.replace(/\D/g, "");
  if (digits.length < 3) return "";
  return first.startsWith("+") ? `+${digits}` : digits;
}

export function whatsappUrl(value?: string | null): string {
  const digits = dialable(value).replace(/\D/g, "");
  if (digits.length < 8) return "";
  return `https://wa.me/${digits.startsWith("0") ? `62${digits.slice(1)}` : digits}`;
}

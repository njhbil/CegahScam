import { useState } from "react";
import { dialable } from "../lib/phone";

// Di laptop sering tidak ada aplikasi telepon, jadi nomor yang ditekan sekalian disalin.
export default function useCopyNumber() {
  const [copied, setCopied] = useState("");

  function copyNumber(value: string) {
    const number = dialable(value);
    void navigator.clipboard?.writeText(number).then(
      () => setCopied(number),
      () => setCopied(""),
    );
  }

  return { copied, copyNumber };
}

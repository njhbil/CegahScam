import { useState } from "react";
import type { MouseEvent } from "react";
import { dialable } from "../lib/phone";

// Di HP nomor langsung membuka aplikasi telepon. Di laptop tautan tel: tidak jelas arahnya,
// jadi nomornya hanya disalin.
export default function useCopyNumber() {
  const [copied, setCopied] = useState("");
  const [canCall] = useState(() => window.matchMedia("(pointer: coarse)").matches);

  function pressNumber(event: MouseEvent, value: string) {
    if (canCall) return;
    event.preventDefault();
    const number = dialable(value);
    void navigator.clipboard?.writeText(number).then(
      () => setCopied(number),
      () => setCopied(""),
    );
  }

  return { copied, canCall, pressNumber };
}

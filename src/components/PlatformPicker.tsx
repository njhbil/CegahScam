import { useState } from "react";
import { PLATFORMS, PLATFORM_MAX_LENGTH, isListedPlatform } from "../lib/platforms";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function PlatformPicker({ value, onChange }: Props) {
  // Draf berisi nama di luar daftar berarti "Lainnya" yang terpilih.
  const [other, setOther] = useState(() => value !== "" && !isListedPlatform(value));

  return (
    <div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
        {PLATFORMS.map((item) => (
          <label key={item.value} className="form-choice">
            <input
              type="radio"
              name="kanalMedia"
              value={item.value}
              checked={!other && value === item.value}
              onChange={() => {
                setOther(false);
                onChange(item.value);
              }}
            />
            {item.label}
          </label>
        ))}
        <label className="form-choice">
          <input
            type="radio"
            name="kanalMedia"
            value="lainnya"
            checked={other}
            onChange={() => {
              setOther(true);
              onChange("");
            }}
          />
          Lainnya
        </label>
      </div>

      {other && (
        <input
          type="text"
          aria-label="Nama aplikasi atau platform lainnya"
          placeholder="Tulis nama aplikasinya, misal: Line"
          maxLength={PLATFORM_MAX_LENGTH}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoFocus={value === ""}
          className="form-input mt-2.5 max-w-[360px]"
        />
      )}
    </div>
  );
}

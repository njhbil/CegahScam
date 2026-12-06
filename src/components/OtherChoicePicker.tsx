import { useState } from "react";

export type ChoiceOption = { readonly value: string; readonly label: string };

type Props = {
  name: string;
  options: readonly ChoiceOption[];
  value: string;
  onChange: (value: string) => void;
  otherLabel: string;
  otherPlaceholder: string;
  maxLength: number;
};

// Pilihan tetap ditambah "Lainnya" dengan isian bebas untuk yang tidak ada di daftar.
export default function OtherChoicePicker({
  name,
  options,
  value,
  onChange,
  otherLabel,
  otherPlaceholder,
  maxLength,
}: Props) {
  // Draf berisi nama di luar daftar berarti "Lainnya" yang terpilih.
  const [other, setOther] = useState(
    () => value !== "" && !options.some((item) => item.value === value),
  );

  return (
    <div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
        {options.map((item) => (
          <label key={item.value} className="form-choice">
            <input
              type="radio"
              name={name}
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
            name={name}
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
          aria-label={otherLabel}
          placeholder={otherPlaceholder}
          maxLength={maxLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoFocus={value === ""}
          className="form-input mt-2.5 max-w-[360px]"
        />
      )}
    </div>
  );
}

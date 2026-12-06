import { PLATFORMS, PLATFORM_MAX_LENGTH } from "../lib/platforms";
import OtherChoicePicker from "./OtherChoicePicker";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function PlatformPicker({ value, onChange }: Props) {
  return (
    <OtherChoicePicker
      name="kanalMedia"
      options={PLATFORMS}
      value={value}
      onChange={onChange}
      otherLabel="Nama aplikasi atau platform lainnya"
      otherPlaceholder="Tulis nama aplikasinya, misal: Line"
      maxLength={PLATFORM_MAX_LENGTH}
    />
  );
}

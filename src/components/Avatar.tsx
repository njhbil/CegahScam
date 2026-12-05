import { useAuth } from "../context/auth";
import { AVATARS } from "../lib/avatars";
import type { AvatarId } from "../lib/avatars";

export default function Avatar({
  className,
  variant,
}: {
  className: string;
  variant?: AvatarId;
}) {
  const { avatar, photo } = useAuth();

  if (photo && !variant) {
    return (
      <span
        aria-hidden="true"
        className={`relative block shrink-0 overflow-hidden rounded-full bg-[#DCE9FF] ${className}`}
      >
        <img
          src={photo}
          alt=""
          draggable={false}
          className="h-full w-full select-none object-cover"
        />
      </span>
    );
  }

  const option = AVATARS.find((item) => item.id === (variant ?? avatar)) ?? AVATARS[0];

  return (
    <span
      aria-hidden="true"
      className={`relative block shrink-0 overflow-hidden rounded-full ${option.bg} ${className}`}
    >
      <img
        src={option.src}
        alt=""
        draggable={false}
        className={`absolute max-w-none -translate-x-1/2 select-none ${option.img}`}
      />
    </span>
  );
}

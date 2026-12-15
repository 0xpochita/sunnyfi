import type { Icon } from "@phosphor-icons/react";

const TONES = {
  green: "bg-[linear-gradient(180deg,#34d058,#20a83e)]",
  orange: "bg-[linear-gradient(180deg,#ffb340,#f07818)]",
  brand: "bg-[linear-gradient(180deg,#ff8c4c,#d9521b)]",
  purple: "bg-[linear-gradient(180deg,#bf83ff,#8745d6)]",
  blue: "bg-[linear-gradient(180deg,#40a9ff,#0876e8)]",
  amber: "bg-[linear-gradient(180deg,#ffd65a,#e9a51b)]",
  gray: "bg-[linear-gradient(180deg,#a8a29e,#78716c)]",
} as const;

interface SettingsTileProps {
  readonly icon: Icon;
  readonly tone: keyof typeof TONES;
}

export function SettingsTile({ icon: TileIcon, tone }: SettingsTileProps) {
  return (
    <span
      className={`flex size-8 items-center justify-center rounded-[9px] text-white ${TONES[tone]}`}
    >
      <TileIcon size={17} weight="fill" />
    </span>
  );
}

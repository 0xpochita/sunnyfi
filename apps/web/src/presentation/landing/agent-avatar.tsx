import { SunnyMascot } from "../ui/sunny-mascot";

interface AgentAvatarProps {
  readonly tint: string;
}

export function AgentAvatar({ tint }: AgentAvatarProps) {
  return (
    <span className={`flex size-full items-center justify-center bg-gradient-to-b ${tint}`}>
      <SunnyMascot className="size-24 drop-shadow-[0_16px_24px_rgb(176_63_18/0.3)]" />
    </span>
  );
}

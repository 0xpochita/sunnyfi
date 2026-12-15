import type { AgentProfile } from "@sunnyfi/core";
import { PlugsConnectedIcon, UserIcon } from "@phosphor-icons/react/dist/ssr";
import { SunnyMascot } from "../ui/sunny-mascot";

const TINTS = [
  "from-amber-200 to-orange-300",
  "from-rose-200 to-pink-300",
  "from-sky-200 to-indigo-300",
  "from-emerald-200 to-teal-300",
  "from-violet-200 to-fuchsia-300",
  "from-lime-200 to-emerald-300",
] as const;

const SIZES = {
  sm: "size-7 text-[10px]",
  md: "size-9 text-xs",
  lg: "size-14 text-base",
} as const;

const tintOf = (id: string) =>
  TINTS[[...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % TINTS.length];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

interface AgentBadgeProps {
  readonly agent: Pick<AgentProfile, "id" | "name" | "kind">;
  readonly size?: keyof typeof SIZES;
}

export function AgentBadge({ agent, size = "md" }: AgentBadgeProps) {
  if (agent.kind === "sunnyfi") {
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-full bg-brand-50 ring-2 ring-white ${SIZES[size]}`}
      >
        <SunnyMascot className="size-[82%]" />
      </span>
    );
  }

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-medium text-ink/80 ring-2 ring-white ${tintOf(agent.id)} ${SIZES[size]}`}
    >
      {initials(agent.name)}
      <span className="absolute -right-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full bg-white text-ink/70 ring-1 ring-ink/10">
        {agent.kind === "human" ? (
          <UserIcon size={8} weight="bold" />
        ) : (
          <PlugsConnectedIcon size={8} weight="bold" />
        )}
      </span>
    </span>
  );
}

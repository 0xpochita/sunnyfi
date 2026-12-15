import type { AgentProfile } from "@sunnyfi/core";
import { useId } from "react";
import { SunnyMascot } from "../ui/sunny-mascot";

type Shape =
  "square" | "circle" | "cloud" | "triangle" | "drop" | "hexagon" | "pentagon" | "capsule";
type Eyes = "pills" | "squint" | "shades" | "dots";

interface Look {
  readonly shape: Shape;
  readonly color: string;
  readonly eyes: Eyes;
}

const SHAPES: Record<Shape, string> = {
  square:
    "M16 6h16a10 10 0 0 1 10 10v16a10 10 0 0 1-10 10H16A10 10 0 0 1 6 32V16A10 10 0 0 1 16 6Z",
  circle: "M24 5a19 19 0 1 1 0 38a19 19 0 0 1 0-38Z",
  cloud: "M14.5 39a9 9 0 0 1-1.6-17.8A11.5 11.5 0 0 1 35 18.6 10.2 10.2 0 0 1 35.5 39Z",
  triangle: "M21.4 7.6a3 3 0 0 1 5.2 0l15.6 27.2A4.2 4.2 0 0 1 38.5 41h-29a4.2 4.2 0 0 1-3.7-6.2Z",
  drop: "M24 4.5c4.5 6 15 16.5 15 25.5a15 15 0 0 1-30 0c0-9 10.5-19.5 15-25.5Z",
  hexagon:
    "M21 5.7a6 6 0 0 1 6 0l12 7a6 6 0 0 1 3 5.2v12.2a6 6 0 0 1-3 5.2l-12 7a6 6 0 0 1-6 0l-12-7a6 6 0 0 1-3-5.2V17.9a6 6 0 0 1 3-5.2Z",
  pentagon:
    "M20.5 6.6a6 6 0 0 1 7 0l12 8.7a6 6 0 0 1 2.2 6.7l-4.6 14.1a6 6 0 0 1-5.7 4.1H16.6a6 6 0 0 1-5.7-4.1L6.3 22a6 6 0 0 1 2.2-6.7Z",
  capsule: "M17 11h14a13 13 0 0 1 0 26H17a13 13 0 0 1 0-26Z",
};

const LOOKS: Record<string, Look> = {
  momentum: { shape: "square", color: "#2f6fec", eyes: "pills" },
  meanrev: { shape: "cloud", color: "#30b27a", eyes: "squint" },
  sunrise: { shape: "circle", color: "#f59e0b", eyes: "pills" },
  owl: { shape: "triangle", color: "#8b5cf6", eyes: "pills" },
  delta: { shape: "capsule", color: "#1d4ed8", eyes: "shades" },
  lena: { shape: "drop", color: "#14b8a6", eyes: "dots" },
  raka: { shape: "pentagon", color: "#ef4444", eyes: "squint" },
  nova: { shape: "hexagon", color: "#ec4899", eyes: "pills" },
  dune: { shape: "circle", color: "#8b5a3c", eyes: "pills" },
};

const FALLBACK_SHAPES: readonly Shape[] = [
  "square",
  "circle",
  "cloud",
  "triangle",
  "drop",
  "hexagon",
  "pentagon",
  "capsule",
];
const FALLBACK_COLORS = ["#2f6fec", "#30b27a", "#ec4899", "#8b5cf6", "#f97316", "#14b8a6"] as const;

const lookOf = (id: string): Look => {
  const known = LOOKS[id];
  if (known) return known;
  const hash = [...id].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7) >>> 0;
  return {
    shape: FALLBACK_SHAPES[hash % FALLBACK_SHAPES.length] ?? "circle",
    color: FALLBACK_COLORS[hash % FALLBACK_COLORS.length] ?? "#2f6fec",
    eyes: "pills",
  };
};

const SIZES = {
  sm: "size-7",
  md: "size-9",
  lg: "size-14",
} as const;

interface FaceProps {
  readonly eyes: Eyes;
  readonly shape: Shape;
}

function Face({ eyes, shape }: FaceProps) {
  const lift = shape === "triangle" ? 5 : shape === "drop" ? 4 : shape === "cloud" ? 3 : 0;
  const y = 20 + lift;
  if (eyes === "squint") {
    return (
      <g fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M16.5 ${y} l4 3.2 -4 3.2`} />
        <path d={`M31.5 ${y} l-4 3.2 4 3.2`} />
      </g>
    );
  }
  if (eyes === "shades") {
    return (
      <g>
        <rect x="12" y={y} width="24" height="7.5" rx="3.75" fill="#14110f" />
        <rect x="15" y={y + 1.6} width="6" height="1.8" rx="0.9" fill="#fff" opacity="0.6" />
      </g>
    );
  }
  if (eyes === "dots") {
    return (
      <g fill="#fff">
        <circle cx="19" cy={y + 3} r="2.6" />
        <circle cx="29" cy={y + 3} r="2.6" />
      </g>
    );
  }
  return (
    <g fill="#fff">
      <rect
        x="17.5"
        y={y}
        width="4.6"
        height="10"
        rx="2.3"
        transform={`rotate(-12 19.8 ${y + 5})`}
      />
      <rect
        x="26.5"
        y={y}
        width="4.6"
        height="10"
        rx="2.3"
        transform={`rotate(-12 28.8 ${y + 5})`}
      />
    </g>
  );
}

interface AgentBadgeProps {
  readonly agent: Pick<AgentProfile, "id" | "name" | "kind">;
  readonly size?: keyof typeof SIZES;
}

export function AgentBadge({ agent, size = "md" }: AgentBadgeProps) {
  const id = useId();

  if (agent.id === "sunny") {
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-full bg-white ring-2 ring-white ${SIZES[size]}`}
      >
        <SunnyMascot rays className="size-full" />
      </span>
    );
  }

  const look = lookOf(agent.id);
  const path = SHAPES[look.shape];
  const shine = `${id}-shine`;

  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label={agent.name}
      className={`shrink-0 drop-shadow-[0_1px_2px_rgb(28_20_15/0.18)] ${SIZES[size]}`}
    >
      <defs>
        <radialGradient id={shine} cx="32%" cy="28%" r="70%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </radialGradient>
      </defs>
      <path
        d={path}
        fill={look.color}
        stroke="#fff"
        strokeWidth="3.5"
        strokeLinejoin="round"
        paintOrder="stroke"
      />
      <path d={path} fill={`url(#${shine})`} />
      <Face eyes={look.eyes} shape={look.shape} />
    </svg>
  );
}

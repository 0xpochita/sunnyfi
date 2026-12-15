import { useId } from "react";

interface SunnyMascotProps {
  readonly className?: string;
  readonly rays?: boolean;
}

const RAY_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as const;

export function SunnyMascot({ className = "", rays = false }: SunnyMascotProps) {
  const id = useId();
  const body = `${id}-body`;
  const shade = `${id}-shade`;
  const shine = `${id}-shine`;
  const ray = `${id}-ray`;

  return (
    <svg viewBox="0 0 160 160" aria-hidden className={className}>
      <defs>
        <radialGradient id={body} cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff7cf" />
          <stop offset="0.32" stopColor="#ffd75e" />
          <stop offset="0.72" stopColor="#ffa03f" />
          <stop offset="1" stopColor="#f2682c" />
        </radialGradient>
        <radialGradient id={shade} cx="72%" cy="80%" r="55%">
          <stop offset="0" stopColor="#d9521b" stopOpacity="0.35" />
          <stop offset="1" stopColor="#d9521b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={shine} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ray} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd75e" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      {rays ? (
        <g className="origin-center animate-spin-slow">
          {RAY_ANGLES.map((angle) => (
            <rect
              key={angle}
              x="74"
              y="4"
              width="12"
              height="22"
              rx="6"
              fill={`url(#${ray})`}
              transform={`rotate(${angle} 80 80)`}
            />
          ))}
        </g>
      ) : null}
      <g transform={rays ? "translate(80 80) scale(0.66) translate(-80 -80)" : undefined}>
        <circle cx="80" cy="80" r="76" fill={`url(#${body})`} />
        <circle cx="80" cy="80" r="76" fill={`url(#${shade})`} />
        <ellipse
          cx="54"
          cy="48"
          rx="30"
          ry="17"
          fill={`url(#${shine})`}
          transform="rotate(-32 54 48)"
        />
        <g fill="#1c140f">
          <rect x="83" y="52" width="15" height="34" rx="7.5" transform="rotate(-35 90.5 69)" />
          <rect x="110" y="40" width="15" height="34" rx="7.5" transform="rotate(-35 117.5 57)" />
        </g>
      </g>
    </svg>
  );
}

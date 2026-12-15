const CLOUDS = [
  "left-[-6%] top-[46%] h-36 w-96 bg-dusk-haze/80",
  "left-[10%] top-[56%] h-24 w-72 bg-white/70",
  "right-[-4%] top-[28%] h-20 w-80 bg-dusk-low/60",
  "right-[8%] top-[38%] h-16 w-56 bg-dusk-haze/70",
  "right-[-8%] top-[60%] h-36 w-[28rem] bg-white/75",
  "left-[28%] top-[80%] h-32 w-[40rem] bg-white/90",
] as const;

const BACK_PUFFS = [
  [90, 190, 70],
  [190, 150, 88],
  [300, 172, 76],
  [405, 158, 82],
  [505, 190, 68],
] as const;

const FRONT_PUFFS = [
  [60, 214, 56],
  [150, 188, 66],
  [252, 200, 60],
  [352, 190, 66],
  [452, 210, 56],
  [540, 222, 50],
] as const;

interface CloudBankProps {
  readonly className: string;
}

function CloudBank({ className }: CloudBankProps) {
  return (
    <svg viewBox="0 0 600 300" className={className} preserveAspectRatio="xMinYMax meet">
      <defs>
        <linearGradient id="cloud-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6c2ac" />
          <stop offset="0.6" stopColor="#ffdcc4" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff0e0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cloud-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#fff3e6" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff0e0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g fill="url(#cloud-back)">
        {BACK_PUFFS.map(([cx, cy, r]) => (
          <circle key={`b${cx}`} cx={cx} cy={cy} r={r} />
        ))}
        <rect x="20" y="188" width="560" height="112" />
      </g>
      <g fill="url(#cloud-front)">
        {FRONT_PUFFS.map(([cx, cy, r]) => (
          <circle key={`f${cx}`} cx={cx} cy={cy} r={r} />
        ))}
        <rect x="0" y="214" width="600" height="86" />
      </g>
    </svg>
  );
}

export function SkyBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-dusk-top)_0%,var(--color-dusk-high)_30%,var(--color-dusk-mid)_52%,var(--color-dusk-low)_68%,var(--color-dusk-haze)_82%,#ffffff_94%)]" />
      <div className="absolute top-[40%] left-1/2 size-[44rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,214,120,0.75)_0%,rgba(255,170,80,0.35)_35%,transparent_68%)]" />
      <div className="absolute top-[47%] left-1/2 size-72 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_45%,var(--color-sun-core)_0%,#ffe9a8_38%,var(--color-sun-glow)_70%,#ff9f4a_100%)] shadow-[0_0_120px_40px_rgba(255,190,90,0.55)]" />
      <CloudBank className="absolute top-[52%] left-[-6%] w-[48%] min-w-80 animate-drift" />
      <CloudBank className="absolute top-[58%] right-[-8%] w-[42%] min-w-72 -scale-x-100 animate-drift [animation-delay:-9s]" />
      {CLOUDS.map((cloud) => (
        <div key={cloud} className={`absolute rounded-full blur-2xl ${cloud}`} />
      ))}
    </div>
  );
}

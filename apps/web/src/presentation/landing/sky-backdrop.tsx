const CLOUDS = [
  "left-[-6%] top-[46%] h-36 w-96 bg-dusk-haze/80",
  "left-[10%] top-[56%] h-24 w-72 bg-white/70",
  "right-[-4%] top-[28%] h-20 w-80 bg-dusk-low/60",
  "right-[8%] top-[38%] h-16 w-56 bg-dusk-haze/70",
  "right-[-8%] top-[60%] h-36 w-[28rem] bg-white/75",
  "left-[28%] top-[80%] h-32 w-[40rem] bg-white/90",
] as const;

export function SkyBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-dusk-top)_0%,var(--color-dusk-high)_30%,var(--color-dusk-mid)_52%,var(--color-dusk-low)_68%,var(--color-dusk-haze)_82%,#ffffff_94%)]" />
      <div className="absolute top-[40%] left-1/2 size-[44rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,214,120,0.75)_0%,rgba(255,170,80,0.35)_35%,transparent_68%)]" />
      <div className="absolute top-[47%] left-1/2 size-72 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_45%,var(--color-sun-core)_0%,#ffe9a8_38%,var(--color-sun-glow)_70%,#ff9f4a_100%)] shadow-[0_0_120px_40px_rgba(255,190,90,0.55)]" />
      <svg
        viewBox="0 0 600 260"
        className="absolute top-[50%] left-[-4%] w-[46%] min-w-80"
        preserveAspectRatio="xMinYMax meet"
      >
        <defs>
          <linearGradient id="mountain-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9586b" />
            <stop offset="0.55" stopColor="#e8937f" />
            <stop offset="1" stopColor="#fff0e0" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="mountain-snow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffe6d0" />
            <stop offset="1" stopColor="#f6b79a" />
          </linearGradient>
        </defs>
        <path
          d="M0 260 L120 120 L170 150 L250 40 L300 90 L340 70 L470 200 L600 260 Z"
          fill="url(#mountain-shade)"
        />
        <path d="M250 40 L300 90 L280 96 L262 78 L240 104 L222 92 Z" fill="url(#mountain-snow)" />
        <path
          d="M120 120 L170 150 L150 156 L128 140 L104 148 Z"
          fill="url(#mountain-snow)"
          opacity="0.8"
        />
      </svg>
      <svg
        viewBox="0 0 600 260"
        className="absolute top-[56%] right-[-6%] w-[38%] min-w-72 -scale-x-100 opacity-80"
        preserveAspectRatio="xMinYMax meet"
      >
        <path
          d="M0 260 L140 140 L210 170 L300 90 L380 150 L600 260 Z"
          fill="url(#mountain-shade)"
        />
      </svg>
      {CLOUDS.map((cloud) => (
        <div key={cloud} className={`absolute rounded-full blur-2xl ${cloud}`} />
      ))}
    </div>
  );
}

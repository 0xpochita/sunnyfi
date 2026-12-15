export function GlassShape() {
  return (
    <div aria-hidden className="pointer-events-none absolute -right-12 -bottom-16 size-64">
      <div className="absolute inset-0 rounded-full border border-white/60 bg-[radial-gradient(circle_at_30%_25%,rgb(255_255_255/0.8),rgb(255_210_170/0.35)_45%,rgb(255_140_80/0.2)_70%)] shadow-[inset_0_2px_24px_rgb(255_255_255/0.8),0_30px_60px_-20px_rgb(120_40_10/0.55)] backdrop-blur-md" />
      <div className="absolute inset-14 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffe7b8,var(--color-brand-400)_45%,var(--color-brand-600))] shadow-[inset_0_-8px_20px_rgb(110_30_0/0.35),inset_0_6px_14px_rgb(255_255_255/0.5)]" />
      <div className="absolute top-8 left-10 h-8 w-20 -rotate-[28deg] rounded-full bg-white/70 blur-md" />
      <div className="absolute -top-2 left-2 size-14 rounded-full border border-white/70 bg-white/30 shadow-[inset_0_2px_8px_rgb(255_255_255/0.7)] backdrop-blur-sm" />
    </div>
  );
}

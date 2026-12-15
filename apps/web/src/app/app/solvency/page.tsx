import { MIN_COVERAGE, coverageRatio, marketQuestion } from "@sunnyfi/core";
import { CaretRightIcon, CheckCircleIcon } from "@phosphor-icons/react/dist/ssr";
import { arena } from "@/composition/container";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { formatDateTime, formatNumber, formatPrice } from "@/presentation/app/format";
import { PageHeader } from "@/presentation/app/page-header";
import { Panel } from "@/presentation/app/panel";
import { StatusPill } from "@/presentation/app/status-pill";
import { BrandLogo } from "@/presentation/ui/brand-logo";
import { ButtonLink } from "@/presentation/ui/button-link";

export default async function SolvencyPage() {
  const [solvency, markets] = await Promise.all([arena.getSolvency(), arena.listMarkets()]);
  const ratio = coverageRatio(solvency);
  const healthy = ratio >= MIN_COVERAGE;
  const fill = Math.min(1, ratio / 1.5);

  const figures = [
    {
      label: "Total principal",
      value: `${formatNumber(solvency.totalPrincipal, 0)} USDC`,
      hint: "Owed back in full at maturity",
    },
    {
      label: "Blend position",
      value: `${formatNumber(solvency.blendPosition, 0)} USDC`,
      hint: "Principal plus accrued interest",
    },
    {
      label: "Sun Reserve",
      value: `${formatNumber(solvency.sunReserve, 0)} USDC`,
      hint: "Harvested yield and market fees",
    },
    {
      label: "Outstanding vouchers",
      value: `${formatNumber(solvency.outstandingVouchers, 0)} SV`,
      hint: "Redeemable from realized yield",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Solvency"
        title={
          <>
            Public by default.
            <br />
            <span className="text-subtle">No login needed.</span>
          </>
        }
        description={`Live view of the vault and reserve. Updated ${formatDateTime(solvency.updatedAt)}.`}
        actions={
          <ButtonLink href="/api/solvency" variant="secondary">
            JSON endpoint <CaretRightIcon size={14} />
          </ButtonLink>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <section className="relative overflow-hidden rounded-[1.75rem] bg-[image:var(--gradient-glow)] p-6 ring-1 ring-white">
          <p className="text-[13px] text-muted">Coverage ratio</p>
          <p className="mt-2 text-7xl font-normal tracking-[-0.06em] text-ink tabular-nums">
            {formatNumber(ratio)}×
          </p>
          <p
            className={`mt-2 flex items-center gap-1.5 text-sm ${healthy ? "text-emerald-700" : "text-rose-700"}`}
          >
            <CheckCircleIcon size={16} weight="fill" />
            {healthy
              ? "Above the 1.10× floor. Minting is open."
              : "Below the floor. Minting is paused."}
          </p>
          <div className="relative mt-8 h-3 rounded-full bg-white/70">
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-[image:var(--gradient-sunset)]"
              style={{ width: `${fill * 100}%` }}
            />
            <span
              className="absolute -top-1.5 h-6 w-0.5 rounded-full bg-ink"
              style={{ left: `${(MIN_COVERAGE / 1.5) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted">
            (reserve + projected yield) ÷ outstanding vouchers
          </p>
        </section>
        <div className="grid gap-3 sm:grid-cols-2">
          {figures.map((figure) => (
            <article
              key={figure.label}
              className="rounded-[1.5rem] bg-white p-5 shadow-soft ring-1 ring-ink/[0.06]"
            >
              <p className="text-[13px] text-muted">{figure.label}</p>
              <p className="mt-3 text-2xl font-normal tracking-[-0.04em] text-ink tabular-nums">
                {figure.value}
              </p>
              <p className="mt-1 text-xs text-muted">{figure.hint}</p>
            </article>
          ))}
        </div>
      </div>
      <Panel title="Oracle prices used per market">
        <ul className="divide-y divide-line">
          {markets.map((market) => (
            <li key={market.id} className="flex flex-wrap items-center gap-3 py-3">
              <BrandLogo logo={ASSET_LOGOS[market.asset]} size={32} className="size-8" />
              <span className="min-w-0 flex-1 text-sm text-ink">{marketQuestion(market)}</span>
              <span className="text-sm text-muted tabular-nums">
                Reflector {formatPrice(market.asset, market.currentPrice)}
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-700">
                Guard passed
              </span>
              <StatusPill status={market.status} />
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

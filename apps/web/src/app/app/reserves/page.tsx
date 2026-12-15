import { MIN_COVERAGE, coverageRatio, marketQuestion } from "@sunnyfi/core";
import { connection } from "next/server";
import { arena } from "@/composition/container";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { formatDateTime, formatNumber, formatPrice } from "@/presentation/app/format";
import { Chip } from "@/presentation/app/kit";
import { ListGroup, ListRow } from "@/presentation/app/list";
import { BrandLogo } from "@/presentation/ui/brand-logo";

const SCALE_MAX = 1.5;
const DISPLAY_CAP = 99;

export default async function ReservesPage() {
  await connection();
  const [solvency, markets] = await Promise.all([arena.getSolvency(), arena.listMarkets()]);
  const ratio = coverageRatio(solvency);
  const healthy = ratio >= MIN_COVERAGE;

  return (
    <div className="mx-auto max-w-xl px-5 py-12 lg:py-16">
      <header className="flex flex-col items-center pb-10 text-center">
        <p className="text-[15px] text-muted">Coverage ratio</p>
        <p className="mt-1 text-7xl font-medium tracking-[-0.05em] text-ink tabular-nums">
          {Number.isFinite(ratio) && ratio < DISPLAY_CAP
            ? `${formatNumber(ratio)}×`
            : "Fully covered"}
        </p>
        <div className="mt-3">
          {healthy ? (
            <Chip tone="success">Above the {formatNumber(MIN_COVERAGE)}× floor</Chip>
          ) : (
            <Chip tone="danger">Minting paused</Chip>
          )}
        </div>
        <div className="relative mt-6 h-1.5 w-full max-w-sm rounded-full bg-ink/[0.08]">
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-brand-500"
            style={{ width: `${Math.min(1, ratio / SCALE_MAX) * 100}%` }}
          />
          <span
            className="absolute -top-1 h-3.5 w-0.5 rounded-full bg-ink"
            style={{ left: `${(MIN_COVERAGE / SCALE_MAX) * 100}%` }}
          />
        </div>
        <p className="mt-3 text-xs text-subtle">
          Public and on-chain · updated {formatDateTime(solvency.updatedAt)}
        </p>
      </header>
      <div className="space-y-8">
        <ListGroup
          title="Vault and reserve"
          footer="Coverage = (reserve + projected yield) ÷ outstanding vouchers."
        >
          <ListRow
            label="Total principal"
            detail="Owed back in full at maturity"
            trailing={`${formatNumber(solvency.totalPrincipal, 0)} USDC`}
          />
          <ListRow
            label="Yield vault position"
            detail="Principal plus accrued interest, simulated on testnet"
            trailing={`${formatNumber(solvency.blendPosition, 0)} USDC`}
          />
          <ListRow
            label="Sun Reserve"
            detail="Harvested yield and market fees"
            trailing={`${formatNumber(solvency.sunReserve, 0)} USDC`}
          />
          <ListRow
            label="Outstanding vouchers"
            detail="Redeemable from realized yield"
            trailing={`${formatNumber(solvency.outstandingVouchers, 0)} SV`}
          />
        </ListGroup>
        <ListGroup
          title="Oracle prices"
          footer="Two mock SEP-40 oracles fed from public prices. Settlement passes staleness, deviation and circuit-breaker checks."
        >
          {markets.slice(0, 8).map((market) => (
            <ListRow
              key={market.id}
              href={`/app/markets/${market.id}`}
              leading={<BrandLogo logo={ASSET_LOGOS[market.asset]} size={32} className="size-8" />}
              label={marketQuestion(market)}
              detail={
                market.status === "open" || market.status === "closing"
                  ? "Live oracle price"
                  : "Settlement price"
              }
              trailing={formatPrice(market.asset, market.currentPrice)}
            />
          ))}
        </ListGroup>
        <ListGroup>
          <ListRow label="JSON endpoint" detail="/api/solvency" href="/api/solvency" />
        </ListGroup>
      </div>
    </div>
  );
}

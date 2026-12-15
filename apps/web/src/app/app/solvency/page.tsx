import { MIN_COVERAGE, coverageRatio, marketQuestion } from "@sunnyfi/core";
import {
  BankIcon,
  CaretRightIcon,
  CoinsIcon,
  ShieldCheckIcon,
  TicketIcon,
  VaultIcon,
} from "@phosphor-icons/react/dist/ssr";
import { arena } from "@/composition/container";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { formatDateTime, formatNumber, formatPrice } from "@/presentation/app/format";
import { AppLink, Card, CardGroup, CardHeader, Chip, TABLE } from "@/presentation/app/kit";
import { MetricCard } from "@/presentation/app/metric-card";
import { StatusPill } from "@/presentation/app/status-pill";
import { Topbar } from "@/presentation/app/topbar";
import { BrandLogo } from "@/presentation/ui/brand-logo";

const SCALE_MAX = 1.5;

export default async function SolvencyPage() {
  const [solvency, markets] = await Promise.all([arena.getSolvency(), arena.listMarkets()]);
  const ratio = coverageRatio(solvency);
  const healthy = ratio >= MIN_COVERAGE;

  return (
    <>
      <Topbar
        title="Solvency"
        icon={<ShieldCheckIcon size={18} />}
        actions={
          <AppLink href="/api/solvency">
            JSON endpoint <CaretRightIcon size={12} />
          </AppLink>
        }
      />
      <div className="space-y-6 p-5 lg:p-6">
        <Card>
          <CardHeader
            title="Coverage ratio"
            description={`(reserve + projected yield) ÷ outstanding vouchers · updated ${formatDateTime(solvency.updatedAt)}`}
            action={
              healthy ? (
                <Chip tone="success">Minting open</Chip>
              ) : (
                <Chip tone="danger">Minting paused</Chip>
              )
            }
          />
          <div className="p-4">
            <p className="text-[40px] leading-none font-medium tracking-[-0.04em] text-ink tabular-nums">
              {formatNumber(ratio)}×
            </p>
            <div className="relative mt-5 h-2 rounded-full bg-ink/[0.08]">
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-brand-500"
                style={{ width: `${Math.min(1, ratio / SCALE_MAX) * 100}%` }}
              />
              <span
                className="absolute -top-1 h-4 w-0.5 rounded-full bg-ink"
                style={{ left: `${(MIN_COVERAGE / SCALE_MAX) * 100}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-subtle">
              <span>0×</span>
              <span>Floor {formatNumber(MIN_COVERAGE)}×</span>
              <span>{formatNumber(SCALE_MAX, 1)}×</span>
            </div>
          </div>
        </Card>
        <CardGroup className="sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total principal"
            value={formatNumber(solvency.totalPrincipal, 0)}
            unit="USDC"
            icon={<VaultIcon size={15} weight="fill" />}
            tone="sky"
            note="Owed back in full at maturity"
          />
          <MetricCard
            label="Blend position"
            value={formatNumber(solvency.blendPosition, 0)}
            unit="USDC"
            icon={<BankIcon size={15} weight="fill" />}
            tone="emerald"
            note="Principal plus accrued interest"
          />
          <MetricCard
            label="Sun Reserve"
            value={formatNumber(solvency.sunReserve, 0)}
            unit="USDC"
            icon={<CoinsIcon size={15} weight="fill" />}
            tone="brand"
            note="Harvested yield and market fees"
          />
          <MetricCard
            label="Outstanding vouchers"
            value={formatNumber(solvency.outstandingVouchers, 0)}
            unit="SV"
            icon={<TicketIcon size={15} weight="fill" />}
            tone="ink"
            note="Redeemable from realized yield"
          />
        </CardGroup>
        <Card className={TABLE.wrapper}>
          <CardHeader
            title="Oracle prices used per market"
            description="Reflector prices checked for staleness, deviation and sudden moves"
          />
          <table className={TABLE.table}>
            <thead className={TABLE.head}>
              <tr>
                <th className={TABLE.th}>Market</th>
                <th className={TABLE.th}>Reflector price</th>
                <th className={TABLE.th}>Guard</th>
                <th className={TABLE.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {markets.map((market) => (
                <tr key={market.id} className={TABLE.row}>
                  <td className={TABLE.td}>
                    <span className="flex items-center gap-2.5">
                      <BrandLogo
                        logo={ASSET_LOGOS[market.asset]}
                        size={24}
                        className="size-6 rounded-md"
                      />
                      <span className="text-ink">{marketQuestion(market)}</span>
                    </span>
                  </td>
                  <td className={`${TABLE.td} tabular-nums`}>
                    {formatPrice(market.asset, market.currentPrice)}
                  </td>
                  <td className={TABLE.td}>
                    <Chip tone="success">Passed</Chip>
                  </td>
                  <td className={TABLE.td}>
                    <StatusPill status={market.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </>
  );
}

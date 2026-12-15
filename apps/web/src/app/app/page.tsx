import { marketQuestion } from "@sunnyfi/core";
import {
  ArrowsClockwiseIcon,
  CalendarIcon,
  ChartLineUpIcon,
  CoinsIcon,
  ExportIcon,
  HandCoinsIcon,
  PlusIcon,
  ShieldWarningIcon,
  SquaresFourIcon,
  SunIcon,
  TrophyIcon,
  VaultIcon,
} from "@phosphor-icons/react/dist/ssr";
import { arena } from "@/composition/container";
import { ActivityList } from "@/presentation/app/activity-list";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { DotChart } from "@/presentation/app/dot-chart";
import { DotMatrix } from "@/presentation/app/dot-matrix";
import {
  formatDateTime,
  formatDay,
  formatNumber,
  formatPercent,
  formatSigned,
} from "@/presentation/app/format";
import {
  AppLink,
  Card,
  CardGroup,
  CardHeader,
  Chip,
  SectionTitle,
  TABLE,
  buttonStyles,
} from "@/presentation/app/kit";
import { MetricCard } from "@/presentation/app/metric-card";
import { PoolBar } from "@/presentation/app/pool-bar";
import { SidePill } from "@/presentation/app/side-pill";
import { StatusPill } from "@/presentation/app/status-pill";
import { Topbar } from "@/presentation/app/topbar";
import { BrandLogo } from "@/presentation/ui/brand-logo";

const SEGMENT_COLORS = ["#f2682c", "#1c140f", "#0284c7", "#d97706", "#8b5cf6"] as const;

export default async function OverviewPage() {
  const [account, agents, markets, activity, predictions, history] = await Promise.all([
    arena.getAccount(),
    arena.listAgents(),
    arena.listMarkets(),
    arena.listActivity("sunny"),
    arena.listRecentPredictions(),
    arena.listVoucherHistory(),
  ]);
  const agent = agents.find((item) => item.id === account.agentId);
  const mine = predictions.filter((item) => item.agentId === account.agentId);
  const live = mine.filter(
    (item) => markets.find((market) => market.id === item.marketId)?.status !== "resolved",
  );
  const rejected = activity.filter((item) => item.kind === "rejected");
  const liveMarkets = markets.filter((market) => market.status !== "resolved");
  const first = history[0]?.value ?? 0;
  const last = history[history.length - 1]?.value ?? 0;

  return (
    <>
      <Topbar
        title="Overview"
        icon={<SquaresFourIcon size={18} />}
        actions={
          <>
            <button type="button" aria-label="Refresh" className={buttonStyles("secondary", "md")}>
              <ArrowsClockwiseIcon size={14} />
            </button>
            <button type="button" className={buttonStyles("secondary", "md")}>
              <ExportIcon size={14} /> Export
            </button>
            <AppLink href="/app/stake" variant="primary">
              <PlusIcon size={14} weight="bold" /> New stake
            </AppLink>
          </>
        }
      />
      <div className="space-y-6 p-5 lg:p-6">
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className={buttonStyles("secondary", "md")}>
            <CalendarIcon size={14} /> Last 30 days
          </span>
          <span className="flex items-center gap-1 rounded-lg bg-ink/[0.045] p-0.5">
            <span className="rounded-md bg-white px-2.5 py-1 shadow-soft ring-1 ring-ink/[0.07]">
              All markets
            </span>
            <span className="px-2.5 py-1 text-muted">Open</span>
            <span className="flex items-center gap-1.5 px-2.5 py-1 text-muted">
              Needs action <span className="size-1.5 rounded-full bg-rose-500" />
            </span>
          </span>
        </div>

        <CardGroup className="md:grid-cols-3">
          <MetricCard
            label="Available to predict"
            value={formatNumber(account.vouchers - account.vouchersInPlay)}
            unit="SV"
            icon={<CoinsIcon size={15} weight="fill" />}
            tone="brand"
            note={`${account.vouchersInPlay} SV in play across ${live.length} markets`}
            action={
              <AppLink href="/app/markets" variant="dark" size="sm">
                Predict
              </AppLink>
            }
          />
          <MetricCard
            label="Live predictions"
            value={String(live.length).padStart(2, "0")}
            unit="markets"
            icon={<ChartLineUpIcon size={15} weight="bold" />}
            tone="ink"
            note="XLM and BTC close this month"
            action={
              <AppLink href="/app/markets" size="sm">
                Open arena
              </AppLink>
            }
          />
          <MetricCard
            label="Mandate checks"
            value={String(rejected.length).padStart(2, "0")}
            unit="rejected"
            icon={<ShieldWarningIcon size={15} weight="fill" />}
            tone="emerald"
            note="The contract blocked out-of-mandate calls"
            action={
              <AppLink href="/app/agent" size="sm">
                Review log
              </AppLink>
            }
          />
        </CardGroup>

        <section className="space-y-3">
          <SectionTitle title="Performance" href="/app/leaderboard" linkLabel="View full report" />
          <CardGroup className="sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Principal staked"
              value={formatNumber(account.principal, 0)}
              unit="USDC"
              icon={<VaultIcon size={15} weight="fill" />}
              tone="sky"
              delta={{ value: 0, label: "Locked" }}
              compare={`matures ${formatDay(account.maturesAt)}`}
            />
            <MetricCard
              label="Sun Vouchers"
              value={formatNumber(account.vouchers)}
              unit="SV"
              icon={<HandCoinsIcon size={15} weight="fill" />}
              tone="brand"
              delta={{ value: last - first, label: formatSigned(last - first) }}
              compare={`vs ${formatNumber(first)}`}
            />
            <MetricCard
              label="Agent P&L"
              value={agent ? formatSigned(agent.pnl) : "0.00"}
              unit="SV"
              icon={<SunIcon size={15} weight="fill" />}
              tone="amber"
              delta={{ value: 1.2, label: "+1.20" }}
              compare="vs +2.22"
            />
            <MetricCard
              label="Win rate"
              value={agent ? formatPercent(agent.winRate) : "0%"}
              icon={<TrophyIcon size={15} weight="fill" />}
              tone="violet"
              delta={{ value: 4, label: "+4 pts" }}
              compare="vs 60%"
            />
          </CardGroup>
        </section>

        <div className="grid gap-4 lg:grid-cols-[1fr_1.6fr]">
          <Card>
            <CardHeader
              title="Pool by market"
              description={`${formatNumber(
                liveMarkets.reduce((sum, market) => sum + market.yesPool + market.noPool, 0),
                0,
              )} SV across live arenas`}
              action={
                <AppLink href="/app/markets" size="sm">
                  View markets
                </AppLink>
              }
            />
            <div className="p-4">
              <DotMatrix
                segments={liveMarkets.map((market, index) => ({
                  label: marketQuestion(market),
                  value: market.yesPool + market.noPool,
                  color: SEGMENT_COLORS[index % SEGMENT_COLORS.length] ?? "#f2682c",
                }))}
              />
            </div>
          </Card>
          <Card>
            <CardHeader
              title={
                <span className="flex items-baseline gap-2">
                  Voucher balance
                  <span className="text-xs font-normal text-muted">
                    {formatSigned((last - first) / Math.max(1, history.length - 1))} avg/day
                  </span>
                </span>
              }
              description="Advanced from Blend yield, net of predictions"
              action={<Chip tone="success">Live on testnet</Chip>}
            />
            <div className="p-4">
              <p className="mb-4 text-[28px] leading-none font-medium tracking-[-0.03em] text-ink tabular-nums">
                {formatNumber(last)}{" "}
                <span className="text-[13px] font-normal tracking-normal text-muted">SV</span>
              </p>
              <DotChart points={history} unit="SV" />
            </div>
          </Card>
        </div>

        <section className="space-y-3">
          <SectionTitle
            title="Markets that need you"
            href="/app/markets"
            linkLabel="View all markets"
          />
          <Card className={TABLE.wrapper}>
            <table className={TABLE.table}>
              <thead className={TABLE.head}>
                <tr>
                  <th className={TABLE.th}>Market</th>
                  <th className={TABLE.th}>Your agent</th>
                  <th className={TABLE.th}>Pool</th>
                  <th className={TABLE.th}>Closes</th>
                  <th className={`${TABLE.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody>
                {markets.map((market) => {
                  const position = mine.find((item) => item.marketId === market.id);
                  const allowed = account.mandate.assets.includes(market.asset);
                  return (
                    <tr key={market.id} className={TABLE.row}>
                      <td className={TABLE.td}>
                        <span className="flex items-center gap-3">
                          <BrandLogo
                            logo={ASSET_LOGOS[market.asset]}
                            size={28}
                            className="size-7 rounded-lg ring-1 ring-ink/10"
                          />
                          <span>
                            <span className="block text-ink">{marketQuestion(market)}</span>
                            <StatusPill status={market.status} />
                          </span>
                        </span>
                      </td>
                      <td className={TABLE.td}>
                        {position ? (
                          <span className="flex items-center gap-2">
                            <SidePill side={position.side} />
                            <span className="text-ink tabular-nums">{position.vouchers} SV</span>
                          </span>
                        ) : allowed ? (
                          <Chip>Watching</Chip>
                        ) : (
                          <Chip tone="warning">Out of mandate</Chip>
                        )}
                      </td>
                      <td className={TABLE.td}>
                        <PoolBar market={market} />
                      </td>
                      <td className={`${TABLE.td} text-muted`}>
                        {formatDateTime(market.expiresAt)}
                      </td>
                      <td className={`${TABLE.td} text-right`}>
                        {market.status === "resolved" ? (
                          <AppLink href={`/app/markets/${market.id}`} variant="dark" size="sm">
                            Claim
                          </AppLink>
                        ) : (
                          <AppLink href={`/app/markets/${market.id}`} size="sm">
                            View arena
                          </AppLink>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </section>

        <Card>
          <CardHeader
            title="Recent agent activity"
            description="Every call Sunny made, including what the contract rejected"
            action={
              <AppLink href="/app/agent" size="sm">
                Agent log
              </AppLink>
            }
          />
          <ActivityList items={activity} />
        </Card>
      </div>
    </>
  );
}

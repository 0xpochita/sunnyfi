import { arena } from "@/composition/container";
import { ActivityRows } from "@/presentation/app/activity-rows";
import { Composer } from "@/presentation/app/composer";
import { formatDateTime, formatNumber, formatSigned } from "@/presentation/app/format";
import { PageIntro } from "@/presentation/app/kit";
import { ListGroup, ListRow } from "@/presentation/app/list";
import { RedeemButton, WithdrawButton } from "@/presentation/app/position-actions";
import { BrandLogo } from "@/presentation/ui/brand-logo";
import { SunVoucher } from "@/presentation/ui/sun-voucher";
import { SunnyMascot } from "@/presentation/ui/sunny-mascot";
import { getViewer } from "./viewer";

const USDC_LOGO = { name: "USDC", src: "/logos/usdc.png" };

export default async function HomePage() {
  const viewer = await getViewer();
  const [account, agents, activity, markets] = await Promise.all([
    arena.getAccount(viewer),
    arena.listAgents(),
    arena.listActivity(viewer),
    arena.listMarkets(),
  ]);
  const sunny = agents.find((item) => item.id === account.agentId);
  const free = account.vouchers - account.vouchersInPlay;
  const live = markets.filter((market) => market.status === "open").length;
  const matured = account.positions.some((position) => position.matured);

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 lg:py-16">
      <PageIntro
        visual={
          <SunnyMascot rays className="size-24 drop-shadow-[0_16px_28px_rgb(242_104_44/0.3)]" />
        }
        title="Good morning"
        subtitle={
          account.positions.length > 0
            ? `Sunny has ${formatNumber(free)} SV free and ${live} live arenas to pick from.`
            : "Stake test USDC, get Sun Vouchers, and let Sunny predict with the yield."
        }
      />
      <Composer />
      <div className="mt-12 space-y-8">
        <ListGroup
          title="Your stake"
          footer="Principal comes back in full at maturity, even if every prediction misses. Testnet days are one minute long."
        >
          {account.positions.length === 0 ? (
            <ListRow
              leading={<BrandLogo logo={USDC_LOGO} size={32} className="size-8" />}
              label="Start with a stake"
              detail={`Wallet holds ${formatNumber(account.usdc, 0)} test USDC`}
              href="/app/stake"
            />
          ) : (
            account.positions.map((position) => (
              <ListRow
                key={position.id}
                leading={<BrandLogo logo={USDC_LOGO} size={32} className="size-8" />}
                label={`${formatNumber(position.principal, 0)} USDC · ${position.termDays} days`}
                detail={
                  position.withdrawn
                    ? "Withdrawn in full"
                    : `${formatNumber(position.apy * 100, 1)}% APY · matures ${formatDateTime(position.maturesAt)}`
                }
                trailing={
                  position.withdrawn ? null : (
                    <WithdrawButton positionId={position.id} matured={position.matured} />
                  )
                }
              />
            ))
          )}
          <ListRow
            leading={<SunVoucher className="size-8" />}
            label="Sun Vouchers"
            detail={`${formatNumber(account.vouchersInPlay)} SV in play`}
            trailing={
              matured && free > 0 ? (
                <RedeemButton vouchers={free} />
              ) : (
                `${formatNumber(account.vouchers)} SV`
              )
            }
          />
          <ListRow
            leading={<SunnyMascot rays className="size-8" />}
            label="Sunny's P&L"
            detail="Across every saver's resolved arenas"
            trailing={sunny ? `${formatSigned(sunny.pnl)} SV` : "0.00 SV"}
            href="/app/leaderboard"
          />
        </ListGroup>
        <ListGroup title="Sunny today">
          {activity.length > 0 ? (
            <ActivityRows items={activity.slice(0, 6)} />
          ) : (
            <ListRow label="Nothing yet" detail="Approve a mandate on the Sunny page to start." />
          )}
        </ListGroup>
      </div>
    </div>
  );
}

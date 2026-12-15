import { arena } from "@/composition/container";
import { ActivityRows } from "@/presentation/app/activity-rows";
import { Composer } from "@/presentation/app/composer";
import { formatDay, formatNumber, formatSigned } from "@/presentation/app/format";
import { PageIntro } from "@/presentation/app/kit";
import { ListGroup, ListRow } from "@/presentation/app/list";
import { SunnyMascot } from "@/presentation/ui/sunny-mascot";
import { BrandLogo } from "@/presentation/ui/brand-logo";
import { SunVoucher } from "@/presentation/ui/sun-voucher";

export default async function HomePage() {
  const [account, agents, activity] = await Promise.all([
    arena.getAccount(),
    arena.listAgents(),
    arena.listActivity("sunny"),
  ]);
  const agent = agents.find((item) => item.id === account.agentId);
  const free = account.vouchers - account.vouchersInPlay;

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 lg:py-16">
      <PageIntro
        visual={
          <SunnyMascot rays className="size-24 drop-shadow-[0_16px_28px_rgb(242_104_44/0.3)]" />
        }
        title="Good morning"
        subtitle={`Sunny has ${formatNumber(free)} SV free and is predicting in 2 arenas.`}
      />
      <Composer />
      <div className="mt-12 space-y-8">
        <ListGroup
          title="Your stake"
          footer="Principal comes back in full at maturity, even if every prediction misses."
        >
          <ListRow
            leading={
              <BrandLogo
                logo={{ name: "USDC", src: "/logos/usdc.png" }}
                size={32}
                className="size-8"
              />
            }
            label="Principal"
            detail={`Blend USDC pool · matures ${formatDay(account.maturesAt)}`}
            trailing={`${formatNumber(account.principal, 0)} USDC`}
            href="/app/stake"
          />
          <ListRow
            leading={
              <BrandLogo
                logo={{ name: "Blend", src: "/logos/blend.png" }}
                size={32}
                className="size-8"
              />
            }
            label="Yield source"
            detail="Picked by Sunny for the best supply rate"
            trailing={`${formatNumber(account.apy * 100, 1)}% APY`}
          />
          <ListRow
            leading={<SunVoucher className="size-8" />}
            label="Sun Vouchers"
            detail={`${account.vouchersInPlay} SV in play`}
            trailing={`${formatNumber(account.vouchers)} SV`}
          />
          <ListRow
            leading={<SunnyMascot rays className="size-8" />}
            label="Sunny's P&L"
            detail="Across resolved arenas"
            trailing={agent ? `${formatSigned(agent.pnl)} SV` : "0.00 SV"}
            href="/app/leaderboard"
          />
        </ListGroup>
        <ListGroup title="Sunny today">
          <ActivityRows items={activity.slice(0, 4)} />
        </ListGroup>
      </div>
    </div>
  );
}

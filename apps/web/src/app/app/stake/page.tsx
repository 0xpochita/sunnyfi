import { HandCoinsIcon } from "@phosphor-icons/react/dist/ssr";
import { arena } from "@/composition/container";
import { formatDay, formatNumber } from "@/presentation/app/format";
import { Card, CardHeader, Chip, SectionTitle, TABLE } from "@/presentation/app/kit";
import { StakeForm } from "@/presentation/app/stake-form";
import type { YieldSourceOption } from "@/presentation/app/stake-form";
import { Topbar } from "@/presentation/app/topbar";

const SOURCES: readonly YieldSourceOption[] = [
  {
    logo: { name: "Blend", src: "/logos/blend.png" },
    name: "Blend USDC pool",
    apy: 0.05,
    note: "Lending pool supply rate",
    available: true,
  },
  {
    logo: { name: "DeFindex", src: "/logos/defindex.png" },
    name: "DeFindex vault",
    apy: 0.048,
    note: "Best-rate routing across vaults",
    available: false,
  },
  {
    logo: { name: "Aquarius", src: "/logos/aquarius.png" },
    name: "Aquarius",
    apy: 0.043,
    note: "Liquidity rewards",
    available: false,
  },
];

export default async function StakePage() {
  const account = await arena.getAccount();

  return (
    <>
      <Topbar title="Stake" icon={<HandCoinsIcon size={18} />} />
      <div className="space-y-6 p-5 lg:p-6">
        <StakeForm
          sources={SOURCES}
          terms={[30, 90]}
          usdcLogo={{ name: "USDC", src: "/logos/usdc.png" }}
          mockTxHash="7c1e9a52b3f04d6e8a91c27f5d0b3e64a8f2c19d7e5b40a36c8d1f92e7a5b03c"
        />
        <section className="space-y-3">
          <SectionTitle title="Your positions" />
          <Card className={TABLE.wrapper}>
            <CardHeader
              title="Active stakes"
              description="Principal returns in full at maturity, even if every prediction misses"
            />
            <table className={TABLE.table}>
              <thead className={TABLE.head}>
                <tr>
                  <th className={TABLE.th}>Principal</th>
                  <th className={TABLE.th}>Source</th>
                  <th className={TABLE.th}>Term</th>
                  <th className={TABLE.th}>Vouchers</th>
                  <th className={TABLE.th}>Matures</th>
                  <th className={TABLE.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className={TABLE.row}>
                  <td className={`${TABLE.td} text-ink tabular-nums`}>
                    {formatNumber(account.principal)} USDC
                  </td>
                  <td className={TABLE.td}>Blend USDC pool</td>
                  <td className={TABLE.td}>{account.termDays} days</td>
                  <td className={`${TABLE.td} tabular-nums`}>
                    {formatNumber(account.vouchers)} SV
                    <span className="ml-1.5 text-xs text-muted">
                      {account.vouchersInPlay} in play
                    </span>
                  </td>
                  <td className={TABLE.td}>{formatDay(account.maturesAt)}</td>
                  <td className={TABLE.td}>
                    <Chip tone="success">Earning</Chip>
                  </td>
                </tr>
              </tbody>
            </table>
          </Card>
        </section>
      </div>
    </>
  );
}

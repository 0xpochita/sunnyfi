import type { YieldSourceOption } from "@/presentation/app/stake-form";
import { PageHeader } from "@/presentation/app/page-header";
import { StakeForm } from "@/presentation/app/stake-form";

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

export default function StakePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Stake"
        title={
          <>
            Stake once.
            <br />
            <span className="text-subtle">Let Sunny find the yield.</span>
          </>
        }
        description="Your USDC earns in Stellar DeFi and comes back in full at maturity. You get Sun Vouchers today, an advance on that yield, for your agent to predict with."
      />
      <StakeForm
        sources={SOURCES}
        terms={[30, 90]}
        usdcLogo={{ name: "USDC", src: "/logos/usdc.png" }}
        mockTxHash="7c1e9a52b3f04d6e8a91c27f5d0b3e64a8f2c19d7e5b40a36c8d1f92e7a5b03c"
      />
    </div>
  );
}

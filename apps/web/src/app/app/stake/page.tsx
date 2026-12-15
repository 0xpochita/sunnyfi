import { PageIntro } from "@/presentation/app/kit";
import { StakeFlow } from "@/presentation/app/stake-flow";
import { SunnyOrbit } from "@/presentation/app/sunny-orbit";

export default function StakePage() {
  return (
    <div className="mx-auto max-w-xl px-5 py-12 lg:py-16">
      <PageIntro
        visual={
          <SunnyOrbit
            logos={[
              { name: "Blend", src: "/logos/blend.png" },
              { name: "USDC", src: "/logos/usdc.png" },
              { name: "DeFindex", src: "/logos/defindex.png" },
              { name: "Reflector", src: "/logos/reflector.png" },
            ]}
          />
        }
        title="Stake"
        subtitle="Your USDC earns in Stellar DeFi and comes back in full. Sunny plays with the yield."
      />
      <StakeFlow
        usdcLogo={{ name: "USDC", src: "/logos/usdc.png" }}
        source={{
          logo: { name: "Blend", src: "/logos/blend.png" },
          name: "Blend USDC pool",
          apy: 0.05,
        }}
        terms={[30, 90]}
        mockTxHash="7c1e9a52b3f04d6e8a91c27f5d0b3e64a8f2c19d7e5b40a36c8d1f92e7a5b03c"
      />
    </div>
  );
}

import { arena } from "@/composition/container";
import { StakeChat } from "@/presentation/app/stake-chat";

const PAYOUT_MULTIPLE = 1.7;

export default async function StakePage() {
  const [account, agents] = await Promise.all([arena.getAccount(), arena.listAgents()]);
  const agent = agents.find((item) => item.id === account.agentId);

  return (
    <StakeChat
      sources={[
        {
          name: "Blend",
          logo: { name: "Blend", src: "/logos/blend.png" },
          apy: account.apy,
          available: true,
        },
        {
          name: "DeFindex",
          logo: { name: "DeFindex", src: "/logos/defindex.png" },
          apy: 0.048,
          available: false,
        },
        {
          name: "Aquarius",
          logo: { name: "Aquarius", src: "/logos/aquarius.png" },
          apy: 0.043,
          available: false,
        },
      ]}
      terms={[30, 90]}
      winRate={agent?.winRate ?? 0.5}
      payoutMultiple={PAYOUT_MULTIPLE}
      request="Keep my principal safe and only play with the yield."
      steps={["Compared yield sources", "Matched your mandate", "Queued predictions"]}
      usdcLogo={{ name: "USDC", src: "/logos/usdc.png" }}
      mockTxHash="7c1e9a52b3f04d6e8a91c27f5d0b3e64a8f2c19d7e5b40a36c8d1f92e7a5b03c"
    />
  );
}

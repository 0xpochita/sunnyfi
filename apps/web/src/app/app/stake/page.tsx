import { arena } from "@/composition/container";
import { StakeChat } from "@/presentation/app/stake-chat";
import { getViewer } from "../viewer";

const PAYOUT_MULTIPLE = 1.7;

export default async function StakePage() {
  const viewer = await getViewer();
  const [account, agents, solvency] = await Promise.all([
    arena.getAccount(viewer),
    arena.listAgents(),
    arena.getSolvency(),
  ]);
  const agent = agents.find((item) => item.id === account.agentId);

  return (
    <StakeChat
      sources={[
        {
          name: "Blend (simulated)",
          logo: { name: "Blend", src: "/logos/blend.png" },
          apy: solvency.supplyApy,
          available: true,
        },
        {
          name: "DeFindex",
          logo: { name: "DeFindex", src: "/logos/defindex.png" },
          apy: 0,
          available: false,
        },
        {
          name: "Aquarius",
          logo: { name: "Aquarius", src: "/logos/aquarius.png" },
          apy: 0,
          available: false,
        },
      ]}
      terms={[30, 90]}
      winRate={agent && agent.winRate > 0 ? agent.winRate : 0.5}
      payoutMultiple={PAYOUT_MULTIPLE}
      request="Keep my principal safe and only play with the yield."
      steps={["Checked reserve coverage", "Moved USDC into the yield vault", "Minted Sun Vouchers"]}
      usdcLogo={{ name: "USDC", src: "/logos/usdc.png" }}
      walletUsdc={account.usdc}
    />
  );
}

import { arena } from "@/composition/container";
import { StakeChat } from "@/presentation/app/stake-chat";

export default async function StakePage() {
  const account = await arena.getAccount();

  return (
    <StakeChat
      apy={account.apy}
      termDays={account.termDays}
      maturesAt={account.maturesAt}
      request="Keep my principal safe and only play with the yield."
      steps={["Compared yield sources", "Matched your mandate", "Queued predictions"]}
      source={{ name: "Blend USDC pool", logo: { name: "Blend", src: "/logos/blend.png" } }}
      usdcLogo={{ name: "USDC", src: "/logos/usdc.png" }}
      mockTxHash="7c1e9a52b3f04d6e8a91c27f5d0b3e64a8f2c19d7e5b40a36c8d1f92e7a5b03c"
    />
  );
}

import { marketQuestion } from "@sunnyfi/core";
import type { Metadata } from "next";
import { arena } from "@/composition/container";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { Sidebar } from "@/presentation/app/sidebar";

export const metadata: Metadata = {
  title: "Sunnyfi App",
};

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const [account, markets] = await Promise.all([arena.getAccount(), arena.listMarkets()]);
  const live = markets
    .filter((market) => market.status !== "resolved")
    .map((market) => ({
      id: market.id,
      label: marketQuestion(market),
      logo: ASSET_LOGOS[market.asset],
    }));

  return (
    <div className="flex min-h-full flex-1 flex-col bg-white lg:flex-row">
      <Sidebar owner={account.owner} arenas={live} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

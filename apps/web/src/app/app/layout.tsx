import type { Metadata } from "next";
import { arena } from "@/composition/container";
import { Sidebar } from "@/presentation/app/sidebar";

export const metadata: Metadata = {
  title: "Sunnyfi App",
};

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const [account, markets, predictions] = await Promise.all([
    arena.getAccount(),
    arena.listMarkets(),
    arena.listRecentPredictions(),
  ]);

  return (
    <div className="flex min-h-full flex-1 flex-col bg-canvas lg:flex-row">
      <Sidebar
        owner={account.owner}
        openMarkets={markets.filter((market) => market.status === "open").length}
        rationales={predictions.length}
      />
      <div className="min-w-0 flex-1 lg:border-l lg:border-ink/[0.06]">{children}</div>
    </div>
  );
}

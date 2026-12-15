import { marketQuestion } from "@sunnyfi/core";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { arena } from "@/composition/container";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { Sidebar, SidebarArenas } from "@/presentation/app/sidebar";
import { SidebarArenasSkeleton, SidebarSkeleton } from "@/presentation/app/skeletons";
import { WalletProvider } from "@/wallet/wallet-provider";
import { refreshChain } from "./actions";

export const metadata: Metadata = {
  title: "Sunnyfi App",
};

async function LiveArenas() {
  await connection();
  const markets = await arena.listMarkets();
  const live = markets
    .filter((market) => market.status === "open" || market.status === "closing")
    .map((market) => ({
      id: market.id,
      label: marketQuestion(market),
      logo: ASSET_LOGOS[market.asset],
    }));
  return <SidebarArenas arenas={live} />;
}

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <WalletProvider refresh={refreshChain}>
      <div className="flex min-h-full flex-1 flex-col bg-white lg:flex-row">
        <Suspense fallback={<SidebarSkeleton />}>
          <Sidebar
            arenas={
              <Suspense fallback={<SidebarArenasSkeleton />}>
                <LiveArenas />
              </Suspense>
            }
          />
        </Suspense>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </WalletProvider>
  );
}

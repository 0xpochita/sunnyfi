import { marketQuestion } from "@sunnyfi/core";
import type { Metadata } from "next";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { arena } from "@/composition/container";
import { ASSET_LOGOS } from "@/presentation/app/assets";
import { AppLoading } from "@/presentation/app/app-loading";
import { Sidebar } from "@/presentation/app/sidebar";
import { WalletProvider } from "@/wallet/wallet-provider";
import { refreshChain } from "./actions";
import { getViewer } from "./viewer";

export const metadata: Metadata = {
  title: "Sunnyfi App",
};

async function AppFrame({ children }: { readonly children: ReactNode }) {
  const viewer = await getViewer();
  const markets = await arena.listMarkets();
  const live = markets
    .filter((market) => market.status === "open" || market.status === "closing")
    .map((market) => ({
      id: market.id,
      label: marketQuestion(market),
      logo: ASSET_LOGOS[market.asset],
    }));

  return (
    <WalletProvider viewer={viewer} refresh={refreshChain}>
      <div className="flex min-h-full flex-1 flex-col bg-white lg:flex-row">
        <Sidebar arenas={live} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </WalletProvider>
  );
}

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <Suspense fallback={<AppLoading />}>
      <AppFrame>{children}</AppFrame>
    </Suspense>
  );
}

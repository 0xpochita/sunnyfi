import type { Metadata } from "next";
import { arena } from "@/composition/container";
import { AppHeader } from "@/presentation/app/app-header";

export const metadata: Metadata = {
  title: "Sunnyfi App",
};

export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const account = await arena.getAccount();

  return (
    <div className="relative flex min-h-full flex-1 flex-col bg-surface">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[linear-gradient(180deg,var(--color-dusk-low),transparent)] opacity-70"
      />
      <AppHeader owner={account.owner} vouchers={account.vouchers} />
      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 pt-28 pb-24 md:px-6">
        {children}
      </main>
    </div>
  );
}

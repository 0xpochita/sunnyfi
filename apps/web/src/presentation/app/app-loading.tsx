import { SunnyMascot } from "../ui/sunny-mascot";

export function AppLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-[15px] text-muted">
      <SunnyMascot rays className="size-16 animate-pulse" />
      Reading Stellar testnet…
    </div>
  );
}

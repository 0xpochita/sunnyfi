import { AgentConsole } from "@/presentation/landing/agent-console";
import { CONSOLE } from "@/presentation/landing/content";

export default function StakePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[linear-gradient(160deg,#fffaf5,#fff1e4_55%,#ffe9e0)]">
      <header className="flex flex-wrap items-baseline justify-between gap-2 px-5 pt-6 lg:px-7">
        <h1 className="text-[22px] font-medium tracking-[-0.03em] text-ink">Stake</h1>
        <p className="text-[13px] text-muted">
          Sunny finds the yield and plays with it, never your principal.
        </p>
      </header>
      <div className="grid flex-1 px-2 pb-2 lg:px-3 lg:pb-3">
        <AgentConsole {...CONSOLE} />
      </div>
    </div>
  );
}

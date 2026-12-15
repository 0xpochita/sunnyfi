import { PageIntro } from "@/presentation/app/kit";
import { AgentConsole } from "@/presentation/landing/agent-console";
import { CONSOLE } from "@/presentation/landing/content";

export default function StakePage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-5 py-8">
      <PageIntro
        title="Stake"
        subtitle="Type an amount and press Stake. Sunny finds the yield and plays with it, never your principal."
      />
      <div className="flex flex-1 flex-col rounded-[2.5rem] bg-[linear-gradient(160deg,#ffd9b8,#fff1e4_45%,#ffe0d4)] p-1.5 shadow-[0_40px_80px_-40px_rgb(120_40_10/0.45)] ring-1 ring-white/70">
        <div className="grid flex-1 overflow-hidden rounded-[2.2rem] bg-[linear-gradient(160deg,#fffaf5,#fff1e4_55%,#ffe9e0)] ring-1 ring-white">
          <AgentConsole {...CONSOLE} />
        </div>
      </div>
    </div>
  );
}

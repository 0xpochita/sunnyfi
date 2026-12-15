import { MIN_COVERAGE, coverageRatio } from "@sunnyfi/core";
import { arena } from "@/composition/container";

export async function GET() {
  const solvency = await arena.getSolvency();
  const ratio = coverageRatio(solvency);
  return Response.json({
    ...solvency,
    coverageRatio: ratio,
    minCoverage: MIN_COVERAGE,
    network: "testnet",
    simulated: ["usdc", "yield", "oracle"],
  });
}

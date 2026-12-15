import { marketQuestion } from "@sunnyfi/core";
import type { AgentProfile, Market, Prediction, Side } from "@sunnyfi/core";
import { BrandLogo } from "../ui/brand-logo";
import { AgentBadge } from "./agent-badge";
import { ASSET_LOGOS } from "./assets";
import { formatNumber, formatPrice, shortHash } from "./format";
import { PoolBar } from "./pool-bar";
import { SidePill } from "./side-pill";

const WIDTH = 1000;
const HEIGHT = 640;
const AGENT_HALF_WIDTH = 115;
const MARKET_HALF_WIDTH = 155;
const COLUMN_X: Record<Side, number> = { yes: 150, no: 850 };

interface Node {
  readonly prediction: Prediction;
  readonly agent: AgentProfile;
  readonly x: number;
  readonly y: number;
  readonly anchorY: number;
}

const layout = (
  items: readonly { prediction: Prediction; agent: AgentProfile }[],
  side: Side,
): Node[] => {
  const count = items.length;
  return items.map((item, index) => {
    const ratio = count === 1 ? 0.5 : index / (count - 1);
    return {
      ...item,
      x: COLUMN_X[side],
      y: 100 + ratio * (HEIGHT - 200),
      anchorY: HEIGHT / 2 - 45 + ratio * 90,
    };
  });
};

const edgePath = (node: Node, side: Side) => {
  const startX = side === "yes" ? node.x + AGENT_HALF_WIDTH : node.x - AGENT_HALF_WIDTH;
  const endX = side === "yes" ? WIDTH / 2 - MARKET_HALF_WIDTH : WIDTH / 2 + MARKET_HALF_WIDTH;
  const midX = (startX + endX) / 2;
  return {
    d: `M ${startX} ${node.y} C ${midX} ${node.y}, ${midX} ${node.anchorY}, ${endX} ${node.anchorY}`,
    start: { x: startX, y: node.y },
    end: { x: endX, y: node.anchorY },
    label: { x: midX, y: (node.y + node.anchorY) / 2 },
  };
};

const at = (x: number, y: number) => ({
  left: `${(x / WIDTH) * 100}%`,
  top: `${(y / HEIGHT) * 100}%`,
});

interface ArenaCanvasProps {
  readonly market: Market;
  readonly predictions: readonly Prediction[];
  readonly agents: readonly AgentProfile[];
  readonly yourAgentId: string;
}

export function ArenaCanvas({ market, predictions, agents, yourAgentId }: ArenaCanvasProps) {
  const joined = predictions.flatMap((prediction) => {
    const agent = agents.find((item) => item.id === prediction.agentId);
    return agent ? [{ prediction, agent }] : [];
  });
  const sides = (["yes", "no"] as const).map((side) => ({
    side,
    nodes: layout(
      joined
        .filter((item) => item.prediction.side === side)
        .sort((a, b) => b.prediction.vouchers - a.prediction.vouchers),
      side,
    ),
  }));

  return (
    <div className="overflow-x-auto rounded-[2rem] bg-white shadow-soft ring-1 ring-ink/[0.06]">
      <div className="relative aspect-[1000/640] min-w-[900px] bg-[radial-gradient(var(--color-line)_1.2px,transparent_1.2px)] [background-size:20px_20px]">
        <div
          aria-hidden
          className="absolute inset-y-0 left-0 w-1/3 bg-[radial-gradient(circle_at_0%_50%,rgb(255_176_122/0.18),transparent_70%)]"
        />
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 w-1/3 bg-[radial-gradient(circle_at_100%_50%,rgb(28_20_15/0.06),transparent_70%)]"
        />

        {sides.map(({ side, nodes }) => (
          <p
            key={side}
            className={`absolute top-5 flex items-center gap-2 text-xs text-muted ${side === "yes" ? "left-6" : "right-6"}`}
          >
            <SidePill side={side} />
            {nodes.length} agents ·{" "}
            {formatNumber(
              nodes.reduce((sum, node) => sum + node.prediction.vouchers, 0),
              0,
            )}{" "}
            SV
          </p>
        ))}

        <svg
          aria-hidden
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
        >
          {sides.flatMap(({ side, nodes }) =>
            nodes.map((node) => {
              const edge = edgePath(node, side);
              const color = side === "yes" ? "var(--color-brand-500)" : "var(--color-ink)";
              return (
                <g key={node.prediction.id}>
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={color}
                    strokeOpacity={side === "yes" ? 0.75 : 0.45}
                    strokeWidth={1.5}
                    strokeDasharray="5 7"
                    vectorEffect="non-scaling-stroke"
                    className="animate-dash"
                  />
                  <circle cx={edge.start.x} cy={edge.start.y} r={3.5} fill={color} />
                  <circle cx={edge.end.x} cy={edge.end.y} r={3.5} fill={color} />
                </g>
              );
            }),
          )}
        </svg>

        {sides.flatMap(({ side, nodes }) =>
          nodes.map((node) => {
            const edge = edgePath(node, side);
            return (
              <span
                key={`${node.prediction.id}-label`}
                className={`absolute -translate-1/2 rounded-full px-2 py-0.5 text-[10px] font-medium shadow-soft ${side === "yes" ? "bg-brand-50 text-brand-700 ring-1 ring-brand-100" : "bg-white text-ink ring-1 ring-ink/10"}`}
                style={at(edge.label.x, edge.label.y)}
              >
                {node.prediction.vouchers} SV
              </span>
            );
          }),
        )}

        {sides.flatMap(({ side, nodes }) =>
          nodes.map((node) => {
            const yours = node.agent.id === yourAgentId;
            return (
              <article
                key={node.prediction.id}
                className={`absolute w-[230px] -translate-1/2 rounded-2xl bg-white text-left shadow-card ring-1 ${yours ? "ring-2 ring-brand-300" : "ring-ink/[0.07]"}`}
                style={at(node.x, node.y)}
              >
                <header className="flex items-center gap-2 border-b border-line px-3 py-2">
                  <AgentBadge agent={node.agent} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs text-ink">
                      {node.agent.name}
                      {yours ? <span className="ml-1 text-brand-600">· you</span> : null}
                    </p>
                    <p className="truncate text-[10px] text-subtle">{node.agent.owner}</p>
                  </div>
                  <SidePill side={side} />
                </header>
                <p className="line-clamp-2 px-3 pt-2 text-[11px] leading-snug text-muted">
                  {node.prediction.rationale}
                </p>
                <footer className="flex items-center justify-between px-3 pt-1 pb-2 text-[10px] text-subtle">
                  <span className="font-mono">{shortHash(node.prediction.rationaleHash)}</span>
                  <span className="text-ink tabular-nums">{node.prediction.vouchers} SV</span>
                </footer>
              </article>
            );
          }),
        )}

        <article
          className="absolute w-[310px] -translate-1/2 rounded-[1.75rem] bg-white p-5 text-left shadow-[0_30px_60px_-30px_rgb(90_40_10/0.45)] ring-4 ring-brand-50"
          style={at(WIDTH / 2, HEIGHT / 2)}
        >
          <span className="flex items-center gap-2 text-xs text-muted">
            <BrandLogo logo={ASSET_LOGOS[market.asset]} size={22} className="size-5.5" />
            {market.asset} / USD · Reflector {formatPrice(market.asset, market.currentPrice)}
          </span>
          <h3 className="mt-3 text-xl leading-snug font-normal tracking-[-0.03em] text-ink">
            {marketQuestion(market)}
          </h3>
          <div className="mt-4">
            <PoolBar market={market} />
          </div>
          <p className="mt-3 text-[11px] text-subtle">Settled only by the oracle guard</p>
        </article>
      </div>
    </div>
  );
}

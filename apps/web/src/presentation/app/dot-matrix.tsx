import { formatNumber, formatPercent } from "./format";

export interface MatrixSegment {
  readonly label: string;
  readonly value: number;
  readonly color: string;
}

const COLS = 22;
const ROWS = 15;

interface DotMatrixProps {
  readonly segments: readonly MatrixSegment[];
}

export function DotMatrix({ segments }: DotMatrixProps) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1;
  const cells: { x: number; y: number; inside: boolean }[] = [];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const dx = (x - (COLS - 1) / 2) / (COLS / 2);
      const dy = (y - (ROWS - 1) / 2) / (ROWS / 2);
      cells.push({ x, y, inside: dx * dx + dy * dy <= 0.78 });
    }
  }
  const inside = cells.filter((cell) => cell.inside).sort((a, b) => a.x - b.x || a.y - b.y);
  const colorOf = new Map<string, string>();
  let cursor = 0;
  for (const segment of segments) {
    const count = Math.round((segment.value / total) * inside.length);
    for (const cell of inside.slice(cursor, cursor + count))
      colorOf.set(`${cell.x}:${cell.y}`, segment.color);
    cursor += count;
  }

  return (
    <div>
      <svg
        viewBox={`0 0 ${COLS * 12} ${ROWS * 12}`}
        className="mx-auto h-40 w-full"
        role="img"
        aria-label="Vouchers by market"
      >
        {cells.map((cell) => (
          <rect
            key={`${cell.x}:${cell.y}`}
            x={cell.x * 12 + 1.5}
            y={cell.y * 12 + 1.5}
            width={9}
            height={9}
            rx={2.5}
            fill={colorOf.get(`${cell.x}:${cell.y}`) ?? "var(--color-line)"}
            opacity={colorOf.has(`${cell.x}:${cell.y}`) ? 1 : 0.6}
          />
        ))}
      </svg>
      <ul className="mt-4 divide-y divide-ink/[0.06] rounded-lg ring-1 ring-ink/[0.07]">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2 px-3 py-2 text-[13px]">
            <span className="size-2 rounded-full" style={{ background: segment.color }} />
            <span className="min-w-0 flex-1 truncate text-ink">{segment.label}</span>
            <span className="rounded-md bg-ink/[0.05] px-1.5 text-[11px] text-muted">
              {formatPercent(segment.value / total)}
            </span>
            <span className="w-14 text-right text-ink tabular-nums">
              {formatNumber(segment.value, 0)} SV
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

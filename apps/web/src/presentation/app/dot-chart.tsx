import type { DailyPoint } from "@sunnyfi/core";
import { formatNumber } from "./format";

const ROWS = 16;

const DAY = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

interface DotChartProps {
  readonly points: readonly DailyPoint[];
  readonly unit: string;
}

export function DotChart({ points, unit }: DotChartProps) {
  const max = Math.ceil(Math.max(...points.map((point) => point.value), 1));
  const ticks = [max, max / 2, 0];
  const labels = [0, Math.floor(points.length / 2), points.length - 1].flatMap((index) => {
    const point = points[index];
    return point ? [point] : [];
  });

  return (
    <div className="flex gap-3">
      <div className="flex h-44 flex-col justify-between text-[11px] text-subtle tabular-nums">
        {ticks.map((tick) => (
          <span key={tick}>
            {formatNumber(tick, 0)} {unit}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div
          role="img"
          aria-label={`Voucher balance over ${points.length} days`}
          className="flex h-44 items-end justify-between gap-px"
        >
          {points.map((point, column) => {
            const filled = Math.round((point.value / max) * ROWS);
            return (
              <div key={point.date} className="flex h-full flex-col-reverse justify-between">
                {Array.from({ length: ROWS }, (_, row) => (
                  <span
                    key={row}
                    className={`size-1.5 rounded-full ${row < filled ? (column === points.length - 1 ? "bg-brand-600" : "bg-brand-400") : "bg-line"}`}
                  />
                ))}
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-subtle">
          {labels.map((point) => (
            <span key={point.date}>{DAY.format(new Date(point.date))}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

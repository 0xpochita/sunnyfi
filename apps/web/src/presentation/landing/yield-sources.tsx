import { BrandLogo } from "../ui/brand-logo";
import { ButtonLink } from "../ui/button-link";
import { Container } from "../ui/container";
import { ArrowRightIcon } from "../ui/icons";
import { Eyebrow } from "../ui/section-heading";
import { YIELD_GRID, YIELD_SOURCES } from "./content";
import type { GridLogo } from "./content";

const cellKey = (row: number, col: number) => `${row}:${col}`;

const logosByCell = new Map<string, GridLogo>(
  YIELD_SOURCES.map((source) => [cellKey(source.row, source.col), source]),
);

const isOutlined = (row: number, col: number) => (row * 7 + col * 3) % 5 === 0;

interface TileProps {
  readonly row: number;
  readonly col: number;
}

function Tile({ row, col }: TileProps) {
  const source = logosByCell.get(cellKey(row, col));

  if (source) {
    return (
      <div className="flex size-12 items-center justify-center rounded-2xl bg-white p-1.5 shadow-float ring-1 ring-line transition-transform duration-300 hover:-translate-y-1">
        <BrandLogo logo={source.logo} size={40} className="size-full rounded-lg" />
      </div>
    );
  }

  return (
    <div
      className={`size-12 rounded-2xl ${isOutlined(row, col) ? "bg-white ring-1 ring-line" : "bg-surface"}`}
    />
  );
}

export function YieldSources() {
  const rows = Array.from({ length: YIELD_GRID.rows }, (_, row) => row);
  const cols = Array.from({ length: YIELD_GRID.cols }, (_, col) => col);

  return (
    <section id="yield" className="bg-[linear-gradient(180deg,#ffffff,var(--color-surface))] pb-4">
      <Container>
        <div className="rounded-[2rem] bg-brand-50 p-3 ring-1 ring-brand-100">
          <div className="relative overflow-hidden rounded-3xl bg-white py-10">
            <div aria-hidden className="flex justify-center">
              <div
                className="grid gap-3"
                style={{ gridTemplateColumns: `repeat(${YIELD_GRID.cols}, 3rem)` }}
              >
                {rows.flatMap((row) =>
                  cols.map((col) => <Tile key={cellKey(row, col)} row={row} col={col} />),
                )}
              </div>
            </div>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#fff,transparent_16%,transparent_84%,#fff),linear-gradient(180deg,#fff,transparent_20%,transparent_80%,#fff)]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_30%_32%_at_center,#fff_62%,transparent_100%)]"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <Eyebrow>Yield sources</Eyebrow>
              <h2 className="mt-5 max-w-md text-4xl leading-[1.04] font-normal tracking-[-0.045em] text-balance text-ink">
                Your savings earn where Stellar DeFi grows
              </h2>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">
                Deposits earn in Blend today, with DeFindex routing next. Lending, liquidity and
                tokenized treasuries keep growing around them.
              </p>
              <div className="mt-5">
                <ButtonLink href="#how" variant="dark" size="sm">
                  See how your yield works
                  <ArrowRightIcon className="size-3.5" />
                </ButtonLink>
              </div>
            </div>
            <ul className="sr-only">
              {YIELD_SOURCES.map((source) => (
                <li key={source.logo.name}>{source.logo.name}</li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}

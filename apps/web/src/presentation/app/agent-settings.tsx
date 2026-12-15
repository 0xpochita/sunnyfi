"use client";

import {
  CalendarBlankIcon,
  CheckCircleIcon,
  CoinsIcon,
  FingerprintIcon,
  HourglassSimpleIcon,
  ProhibitIcon,
  SparkleIcon,
  StackIcon,
  SwordIcon,
  TimerIcon,
} from "@phosphor-icons/react";
import type { Mandate } from "@sunnyfi/core";
import { useState } from "react";
import { BrandLogo } from "../ui/brand-logo";
import { ASSET_LOGOS } from "./assets";
import { Chip } from "./kit";
import { ListGroup, ListRow } from "./list";
import { SettingsTile } from "./settings-tile";
import { TxLink } from "./tx-link";

interface AgentSettingsProps {
  readonly strategy: string;
  readonly mandate: Mandate;
  readonly expiresLabel: string;
  readonly mockTxHash: string;
}

type Phase = "compiling" | "draft" | "approved";

const actionRow =
  "flex min-h-14 w-full items-center gap-3 px-4 text-left text-[15px] transition-colors hover:bg-ink/[0.03] disabled:opacity-40";

export function AgentSettings({ strategy, mandate, expiresLabel, mockTxHash }: AgentSettingsProps) {
  const [text, setText] = useState(strategy);
  const [phase, setPhase] = useState<Phase>("approved");
  const [active, setActive] = useState(mandate.status === "active");

  const compile = () => {
    setPhase("compiling");
    setTimeout(() => setPhase("draft"), 900);
  };

  const status = !active ? (
    <Chip tone="danger">Revoked</Chip>
  ) : phase === "approved" ? (
    <Chip tone="success">Active</Chip>
  ) : (
    <Chip tone="warning">Needs approval</Chip>
  );

  return (
    <div className="space-y-8">
      <ListGroup
        title="Instructions"
        footer="Plain English. The LLM only drafts the mandate, the contract enforces it."
      >
        <li className="p-4">
          <label htmlFor="strategy" className="sr-only">
            Strategy
          </label>
          <textarea
            id="strategy"
            rows={3}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-ink outline-none"
          />
        </li>
        <li>
          <button
            type="button"
            onClick={compile}
            disabled={phase === "compiling"}
            className={`${actionRow} text-brand-600`}
          >
            <SparkleIcon size={18} weight="fill" />
            {phase === "compiling" ? "Compiling mandate…" : "Compile mandate"}
          </button>
        </li>
      </ListGroup>

      <ListGroup
        title="Mandate"
        footer={
          phase === "approved" && active ? (
            <>
              mandate.set · <TxLink hash={mockTxHash} />
            </>
          ) : (
            "Approve to put these limits on-chain."
          )
        }
      >
        <ListRow
          leading={<SettingsTile icon={CheckCircleIcon} tone="green" />}
          label="Status"
          trailing={status}
        />
        <ListRow
          leading={<SettingsTile icon={CoinsIcon} tone="orange" />}
          label="Assets"
          trailing={
            <span className="flex items-center gap-2">
              <span className="flex -space-x-1.5">
                {mandate.assets.map((asset) => (
                  <BrandLogo
                    key={asset}
                    logo={ASSET_LOGOS[asset]}
                    size={22}
                    className="size-5.5 rounded-full ring-2 ring-[#f7f6f4]"
                  />
                ))}
              </span>
              {mandate.assets.join(", ")}
            </span>
          }
        />
        <ListRow
          leading={<SettingsTile icon={SwordIcon} tone="brand" />}
          label="Max per market"
          trailing={`${mandate.maxPerMarket} SV`}
        />
        <ListRow
          leading={<SettingsTile icon={CalendarBlankIcon} tone="purple" />}
          label="Max per day"
          trailing={`${mandate.maxPerDay} SV`}
        />
        <ListRow
          leading={<SettingsTile icon={StackIcon} tone="blue" />}
          label="Open arenas"
          trailing={`up to ${mandate.maxOpenMarkets}`}
        />
        <ListRow
          leading={<SettingsTile icon={TimerIcon} tone="amber" />}
          label="Time to expiry"
          trailing={`at least ${mandate.minHoursToExpiry}h`}
        />
        <ListRow
          leading={<SettingsTile icon={HourglassSimpleIcon} tone="gray" />}
          label="Expires"
          trailing={expiresLabel}
        />
      </ListGroup>

      <ListGroup>
        <li>
          <button
            type="button"
            disabled={phase !== "draft" || !active}
            onClick={() => setPhase("approved")}
            className={`${actionRow} text-ink`}
          >
            <FingerprintIcon size={18} /> Approve with passkey
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => setActive((value) => !value)}
            className={`${actionRow} ${active ? "text-rose-600" : "text-ink"}`}
          >
            <ProhibitIcon size={18} /> {active ? "Revoke Sunny" : "Re-enable Sunny"}
          </button>
        </li>
      </ListGroup>
    </div>
  );
}

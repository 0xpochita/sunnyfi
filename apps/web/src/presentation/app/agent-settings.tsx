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
import { describeDraft } from "@sunnyfi/core";
import type { Mandate, MandateDraft } from "@sunnyfi/core";
import { useState } from "react";
import { approveMandateTask, revokeMandateTask } from "@/wallet/tasks";
import { useChainAction } from "@/wallet/use-chain-action";
import { BrandLogo } from "../ui/brand-logo";
import { ActionStatus } from "./action-status";
import { ASSET_LOGOS } from "./assets";
import { formatDay, formatNumber } from "./format";
import { Chip } from "./kit";
import { ListGroup, ListRow } from "./list";
import { SettingsTile } from "./settings-tile";

interface AgentSettingsProps {
  readonly strategy: string;
  readonly mandate: Mandate | undefined;
  readonly voucherBalance: number;
  readonly compile: (text: string, voucherBalance: number) => Promise<MandateDraft>;
}

interface LimitsView {
  readonly assets: readonly MandateDraft["assets"][number][];
  readonly maxPerMarket: number;
  readonly maxPerDay: number;
  readonly maxOpenMarkets: number;
  readonly minMinutesToExpiry: number;
  readonly expires: string;
}

const actionRow =
  "flex min-h-14 w-full items-center gap-3 px-4 text-left text-[15px] transition-colors hover:bg-ink/[0.03] disabled:opacity-40";

const fromDraft = (draft: MandateDraft): LimitsView => ({
  ...draft,
  expires: `${draft.validDays} days after approval`,
});

const fromMandate = (mandate: Mandate): LimitsView => ({
  ...mandate,
  expires: formatDay(mandate.expiresAt),
});

const STATUS_CHIPS = {
  active: <Chip tone="success">Active</Chip>,
  revoked: <Chip tone="danger">Revoked</Chip>,
  expired: <Chip tone="neutral">Expired</Chip>,
} as const;

export function AgentSettings({ strategy, mandate, voucherBalance, compile }: AgentSettingsProps) {
  const [text, setText] = useState(strategy);
  const [draft, setDraft] = useState<MandateDraft | undefined>(undefined);
  const [compiling, setCompiling] = useState(false);
  const approval = useChainAction();
  const revocation = useChainAction();
  const limits = draft ? fromDraft(draft) : mandate ? fromMandate(mandate) : undefined;
  const active = mandate?.status === "active";

  const compileDraft = async () => {
    setCompiling(true);
    approval.reset();
    setDraft(await compile(text, voucherBalance).finally(() => setCompiling(false)));
  };

  const approve = async () => {
    if (!draft) return;
    if (await approval.run(approveMandateTask(draft))) setDraft(undefined);
  };

  const status = draft ? (
    <Chip tone="warning">Needs approval</Chip>
  ) : mandate ? (
    STATUS_CHIPS[mandate.status]
  ) : (
    <Chip>Not set</Chip>
  );

  return (
    <div className="space-y-8">
      <ListGroup
        title="Instructions"
        footer="Plain English. The compiler only drafts the mandate, the contract enforces it."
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
            onClick={compileDraft}
            disabled={compiling || text.trim().length === 0}
            className={`${actionRow} text-brand-600`}
          >
            <SparkleIcon size={18} weight="fill" />
            {compiling ? "Compiling mandate…" : "Compile mandate"}
          </button>
        </li>
      </ListGroup>

      <ListGroup
        title="Mandate"
        footer={
          draft ? (
            describeDraft(draft)
          ) : approval.state.status !== "idle" ? (
            <ActionStatus state={approval.state} done="mandate.set confirmed" />
          ) : (
            `Caps are clamped to your ${formatNumber(voucherBalance)} SV balance.`
          )
        }
      >
        <ListRow
          leading={<SettingsTile icon={CheckCircleIcon} tone="green" />}
          label="Status"
          trailing={status}
        />
        {limits ? (
          <>
            <ListRow
              leading={<SettingsTile icon={CoinsIcon} tone="orange" />}
              label="Assets"
              trailing={
                <span className="flex items-center gap-2">
                  <span className="flex -space-x-1.5">
                    {limits.assets.map((asset) => (
                      <BrandLogo
                        key={asset}
                        logo={ASSET_LOGOS[asset]}
                        size={22}
                        className="size-5.5 rounded-full ring-2 ring-[#f7f6f4]"
                      />
                    ))}
                  </span>
                  {limits.assets.join(", ")}
                </span>
              }
            />
            <ListRow
              leading={<SettingsTile icon={SwordIcon} tone="brand" />}
              label="Max per arena"
              trailing={`${formatNumber(limits.maxPerMarket)} SV`}
            />
            <ListRow
              leading={<SettingsTile icon={CalendarBlankIcon} tone="purple" />}
              label="Max per day"
              trailing={`${formatNumber(limits.maxPerDay)} SV`}
            />
            <ListRow
              leading={<SettingsTile icon={StackIcon} tone="blue" />}
              label="Open arenas"
              trailing={`up to ${limits.maxOpenMarkets}`}
            />
            <ListRow
              leading={<SettingsTile icon={TimerIcon} tone="amber" />}
              label="Time to expiry"
              trailing={`at least ${limits.minMinutesToExpiry} min`}
            />
            <ListRow
              leading={<SettingsTile icon={HourglassSimpleIcon} tone="gray" />}
              label="Expires"
              trailing={limits.expires}
            />
          </>
        ) : (
          <ListRow label="No mandate yet" detail="Compile your instructions, then approve them." />
        )}
      </ListGroup>

      <ListGroup
        footer={
          revocation.state.status !== "idle" ? (
            <ActionStatus state={revocation.state} done="Sunny revoked" />
          ) : undefined
        }
      >
        <li>
          <button
            type="button"
            disabled={!draft || !approval.ready || approval.state.status === "pending"}
            onClick={approve}
            className={`${actionRow} text-ink`}
          >
            <FingerprintIcon size={18} />
            {approval.state.status === "pending" ? "Approving…" : "Approve and sign"}
          </button>
        </li>
        <li>
          <button
            type="button"
            disabled={!active || !revocation.ready || revocation.state.status === "pending"}
            onClick={() => revocation.run(revokeMandateTask())}
            className={`${actionRow} text-rose-600`}
          >
            <ProhibitIcon size={18} /> Revoke Sunny
          </button>
        </li>
      </ListGroup>
    </div>
  );
}

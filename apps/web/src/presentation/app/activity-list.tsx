import type { AgentActivity } from "@sunnyfi/core";
import {
  CheckCircleIcon,
  CoinsIcon,
  LockKeyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { formatDateTime } from "./format";
import { TxLink } from "./tx-link";

const KIND_STYLES = {
  commit: { icon: LockKeyIcon, tone: "bg-surface text-muted", label: "Rationale committed" },
  prediction: {
    icon: CheckCircleIcon,
    tone: "bg-emerald-50 text-emerald-600",
    label: "Prediction placed",
  },
  rejected: {
    icon: WarningCircleIcon,
    tone: "bg-rose-50 text-rose-600",
    label: "Rejected by contract",
  },
  claim: { icon: CoinsIcon, tone: "bg-brand-50 text-brand-600", label: "Claimed" },
} as const;

interface ActivityListProps {
  readonly items: readonly AgentActivity[];
}

export function ActivityList({ items }: ActivityListProps) {
  return (
    <ol className="space-y-1">
      {items.map((item) => {
        const style = KIND_STYLES[item.kind];
        const KindIcon = style.icon;
        return (
          <li
            key={item.id}
            className="flex items-start gap-3 rounded-2xl p-2.5 transition-colors hover:bg-surface"
          >
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-full ${style.tone}`}
            >
              <KindIcon size={18} weight="duotone" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-ink">{style.label}</span>
                {item.error ? (
                  <code className="rounded-full bg-rose-50 px-2 py-0.5 font-mono text-[11px] text-rose-700">
                    {item.error}
                  </code>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-muted">{item.detail}</p>
              <div className="mt-1 flex items-center gap-3 text-[11px] text-subtle">
                {formatDateTime(item.at)}
                <TxLink hash={item.txHash} />
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

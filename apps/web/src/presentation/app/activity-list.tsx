import type { AgentActivity } from "@sunnyfi/core";
import {
  CheckCircleIcon,
  CoinsIcon,
  LockKeyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { formatDateTime } from "./format";
import { Chip } from "./kit";
import { TxLink } from "./tx-link";

const KIND_STYLES = {
  commit: { icon: LockKeyIcon, tone: "text-muted", label: "Rationale committed" },
  prediction: { icon: CheckCircleIcon, tone: "text-emerald-600", label: "Prediction placed" },
  rejected: { icon: WarningCircleIcon, tone: "text-rose-600", label: "Rejected by contract" },
  claim: { icon: CoinsIcon, tone: "text-brand-600", label: "Claimed" },
} as const;

interface ActivityListProps {
  readonly items: readonly AgentActivity[];
}

export function ActivityList({ items }: ActivityListProps) {
  return (
    <ol className="divide-y divide-ink/[0.06]">
      {items.map((item) => {
        const style = KIND_STYLES[item.kind];
        const KindIcon = style.icon;
        return (
          <li key={item.id} className="flex items-start gap-3 px-4 py-3 text-[13px]">
            <KindIcon size={16} weight="duotone" className={`mt-0.5 shrink-0 ${style.tone}`} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-ink">
                {style.label}
                {item.error ? <Chip tone="danger">{item.error}</Chip> : null}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted">{item.detail}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-xs text-subtle">{formatDateTime(item.at)}</p>
              <TxLink hash={item.txHash} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

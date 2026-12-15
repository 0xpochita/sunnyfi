import type { AgentActivity } from "@sunnyfi/core";
import {
  BankIcon,
  CheckCircleIcon,
  CoinsIcon,
  LockKeyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { explorerTxUrl, formatDateTime } from "./format";
import { Chip } from "./kit";
import { ListRow } from "./list";

const KIND = {
  commit: { icon: LockKeyIcon, tone: "text-muted" },
  prediction: { icon: CheckCircleIcon, tone: "text-emerald-600" },
  rejected: { icon: WarningCircleIcon, tone: "text-rose-500" },
  claim: { icon: CoinsIcon, tone: "text-brand-500" },
  deposit: { icon: BankIcon, tone: "text-sky-600" },
} as const;

interface ActivityRowsProps {
  readonly items: readonly AgentActivity[];
}

export function ActivityRows({ items }: ActivityRowsProps) {
  return items.map((item) => {
    const kind = KIND[item.kind];
    const KindIcon = kind.icon;
    return (
      <ListRow
        key={item.id}
        href={explorerTxUrl(item.txHash)}
        external
        leading={<KindIcon size={20} weight="fill" className={kind.tone} />}
        label={item.detail}
        detail={formatDateTime(item.at)}
        trailing={item.error ? <Chip tone="danger">{item.error}</Chip> : null}
      />
    );
  });
}

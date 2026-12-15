import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { explorerTxUrl, shortHash } from "./format";

interface TxLinkProps {
  readonly hash: string;
}

export function TxLink({ hash }: TxLinkProps) {
  return (
    <a
      href={explorerTxUrl(hash)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 font-mono text-[11px] text-muted transition-colors hover:text-brand-600"
    >
      {shortHash(hash)}
      <CaretRightIcon size={11} />
    </a>
  );
}

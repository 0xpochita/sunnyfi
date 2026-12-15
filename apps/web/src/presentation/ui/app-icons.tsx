import { useId } from "react";
import type { ReactNode } from "react";

interface AppTileProps {
  readonly from: string;
  readonly to: string;
  readonly className?: string;
  readonly children: ReactNode;
}

function AppTile({ from, to, className = "size-6", children }: AppTileProps) {
  const gradient = useId();
  return (
    <svg viewBox="0 0 28 28" aria-hidden className={`shrink-0 ${className}`}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="28" height="28" rx="6.5" fill={`url(#${gradient})`} />
      {children}
    </svg>
  );
}

interface IconProps {
  readonly className?: string;
}

export function NewStakeTile({ className }: IconProps) {
  return (
    <AppTile from="#34D058" to="#20A83E" {...(className ? { className } : {})}>
      <circle cx="14" cy="14" r="7.5" fill="none" stroke="#fff" strokeWidth="2.2" />
      <path
        d="M14 10v8M10 14h8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </AppTile>
  );
}

export function HomeTile({ className }: IconProps) {
  return (
    <AppTile from="#40A9FF" to="#0876E8" {...(className ? { className } : {})}>
      <path
        d="M4.5 13.1 14 5.5l9.5 7.6v9.1a1.3 1.3 0 0 1-1.3 1.3h-5.4v-7h-5.6v7H5.8a1.3 1.3 0 0 1-1.3-1.3z"
        fill="#fff"
        stroke="#fff"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </AppTile>
  );
}

export function ArenasTile({ className }: IconProps) {
  return (
    <AppTile from="#FFB340" to="#F07818" {...(className ? { className } : {})}>
      <path d="M5.1 4.7c4.9 1.1 10.7 7 14.5 13.2l-2.2 2.2C11.2 15.8 5.7 9.9 5.1 4.7Z" fill="#fff" />
      <path
        d="M22.9 4.7c-4.9 1.1-10.7 7-14.5 13.2l2.2 2.2C16.8 15.8 22.3 9.9 22.9 4.7Z"
        fill="#fff"
      />
      <path
        d="m5.2 20.3 2.5-2.5 3 3-2.5 2.5a1.8 1.8 0 0 1-2.5-3Zm17.6 0-2.5-2.5-3 3 2.5 2.5a1.8 1.8 0 0 0 2.5-3Z"
        fill="#fff"
      />
    </AppTile>
  );
}

export function FeedTile({ className }: IconProps) {
  return (
    <AppTile from="#BF83FF" to="#8745D6" {...(className ? { className } : {})}>
      <path
        d="M5 6.5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H12l-5.5 3.7V20.5H5a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2Z"
        fill="#fff"
      />
      <path
        d="M8 11h12M8 14.5h9"
        fill="none"
        stroke="#A15BE8"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </AppTile>
  );
}

export function LeaderboardTile({ className }: IconProps) {
  return (
    <AppTile from="#FFD65A" to="#E9A51B" {...(className ? { className } : {})}>
      <path
        d="M8 5h12v5.2c0 4.1-2.1 6.9-5.2 7.7v2.6h3.8v2.4H9.4v-2.4h3.8v-2.6C10.1 17.1 8 14.3 8 10.2V5Z"
        fill="#fff"
      />
      <path
        d="M8 7H4.5v3.2c0 3.1 1.7 4.8 4.5 5.1M20 7h3.5v3.2c0 3.1-1.7 4.8-4.5 5.1"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </AppTile>
  );
}

export function ReservesTile({ className }: IconProps) {
  return (
    <AppTile from="#4DD8C3" to="#159F91" {...(className ? { className } : {})}>
      <path d="M14 3.8 23 7v6.5c0 5.5-3.8 9.3-9 11.1-5.2-1.8-9-5.6-9-11.1V7l9-3.2Z" fill="#fff" />
      <path
        d="m9.2 13.8 3.1 3.1 6.7-6.8"
        fill="none"
        stroke="#22B6A5"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </AppTile>
  );
}

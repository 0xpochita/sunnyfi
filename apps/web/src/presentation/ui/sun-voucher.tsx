import { useId } from "react";

interface SunVoucherProps {
  readonly className?: string;
}

const S_PATH =
  "M36 21.5C34.5 19.8 32.5 19 30 19C26.5 19 24 21 24 23.8C24 26.5 26 27.8 31 29L33 29.5C36 30.2 37.5 31.5 37.5 34C37.5 37 35 39 31 39C28 39 25.5 37.8 23.5 35.8";
const V_PATH = "M38 20L45 39L52 20";

export function SunVoucher({ className = "size-5" }: SunVoucherProps) {
  const id = useId();
  const fill = `${id}-fill`;
  const shine = `${id}-shine`;

  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="Sun Voucher"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd75e" />
          <stop offset="1" stopColor="#f2682c" />
        </linearGradient>
        <radialGradient id={shine} cx="30%" cy="22%" r="60%">
          <stop offset="0" stopColor="#fff9db" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff9db" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill={`url(#${fill})`} />
      <circle cx="32" cy="32" r="29" fill={`url(#${shine})`} />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <g
        transform="translate(-5.75 3)"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="5"
      >
        <g stroke="#c94f1e" strokeOpacity="0.35" transform="translate(0 1.4)">
          <path d={S_PATH} />
          <path d={V_PATH} />
        </g>
        <g stroke="#fff">
          <path d={S_PATH} />
          <path d={V_PATH} />
        </g>
      </g>
    </svg>
  );
}

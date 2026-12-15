import type { SimpleIcon } from "simple-icons";

interface BrandIconProps {
  readonly icon: SimpleIcon;
  readonly className?: string;
  readonly monochrome?: boolean;
}

export function BrandIcon({ icon, className, monochrome = false }: BrandIconProps) {
  return (
    <svg
      role="img"
      aria-label={icon.title}
      viewBox="0 0 24 24"
      className={className}
      fill={monochrome ? "currentColor" : `#${icon.hex}`}
    >
      <path d={icon.path} />
    </svg>
  );
}

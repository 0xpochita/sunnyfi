import Image from "next/image";
import type { SimpleIcon } from "simple-icons";
import { BrandIcon } from "./brand-icon";

export type Logo =
  | { readonly name: string; readonly icon: SimpleIcon }
  | { readonly name: string; readonly src: string };

interface BrandLogoProps {
  readonly logo: Logo;
  readonly size: number;
  readonly className?: string;
}

export function BrandLogo({ logo, size, className = "" }: BrandLogoProps) {
  if ("icon" in logo) {
    return <BrandIcon icon={logo.icon} className={className} />;
  }
  return (
    <Image
      src={logo.src}
      alt={logo.name}
      width={size}
      height={size}
      className={`rounded-full object-contain ${className}`}
    />
  );
}

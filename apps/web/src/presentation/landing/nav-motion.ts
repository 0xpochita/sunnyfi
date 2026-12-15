import {
  FileTsIcon,
  GaugeIcon,
  PlantIcon,
  PlugsConnectedIcon,
  ShieldCheckIcon,
  SunIcon,
  SwordIcon,
  VaultIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import type { Variants } from "motion/react";
import type { NavIcon } from "./content";

export const NAV_ICONS: Record<NavIcon, Icon> = {
  stake: VaultIcon,
  agent: SunIcon,
  markets: SwordIcon,
  reserves: ShieldCheckIcon,
  sdk: FileTsIcon,
  mcp: PlugsConnectedIcon,
  oracle: GaugeIcon,
  yield: PlantIcon,
};

export const SPRING = { type: "spring", stiffness: 380, damping: 32, mass: 0.8 } as const;

export const PANEL: Variants = {
  hidden: { opacity: 0, y: -10, scale: 0.97, filter: "blur(6px)" },
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { ...SPRING, staggerChildren: 0.035, delayChildren: 0.06 },
  },
  leaving: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    filter: "blur(4px)",
    transition: { duration: 0.16, ease: [0.4, 0, 1, 1] },
  },
};

export const ITEM: Variants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: SPRING },
};

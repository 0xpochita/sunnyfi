import {
  siDiscord,
  siGithub,
  siIpfs,
  siModelcontextprotocol,
  siOpenzeppelin,
  siRust,
  siStellar,
  siTypescript,
  siX,
} from "simple-icons";
import type { SimpleIcon } from "simple-icons";
import type { Logo } from "../ui/brand-logo";

export interface NavLink {
  readonly label: string;
  readonly href: string;
}

export const LOGOS = {
  stellar: { name: "Stellar", icon: siStellar },
  xlm: { name: "XLM", src: "/logos/xlm.png" },
  btc: { name: "Bitcoin", src: "/logos/btc.png" },
  usdc: { name: "USDC", src: "/logos/usdc.png" },
  eurc: { name: "EURC", src: "/logos/eurc.png" },
  blend: { name: "Blend", src: "/logos/blend.png" },
  reflector: { name: "Reflector", src: "/logos/reflector.png" },
  walletsKit: { name: "Stellar Wallets Kit", src: "/logos/stellar-wallets-kit.png" },
  defindex: { name: "DeFindex", src: "/logos/defindex.png" },
  soroswap: { name: "Soroswap", src: "/logos/soroswap.png" },
  aquarius: { name: "Aquarius", src: "/logos/aquarius.png" },
  fxdao: { name: "FxDAO", src: "/logos/fxdao.png" },
  etherfuse: { name: "Etherfuse", src: "/logos/etherfuse.png" },
  ondo: { name: "Ondo", src: "/logos/ondo.png" },
  benji: { name: "Benji by Franklin Templeton", src: "/logos/benji.png" },
  hoops: { name: "Hoops Finance", src: "/logos/hoops.png" },
  openZeppelin: { name: "OpenZeppelin", icon: siOpenzeppelin },
  rust: { name: "Rust", icon: siRust },
  typescript: { name: "TypeScript", icon: siTypescript },
  mcp: { name: "MCP", icon: siModelcontextprotocol },
  ipfs: { name: "IPFS", icon: siIpfs },
} as const satisfies Record<string, Logo>;

export interface GridLogo {
  readonly logo: Logo;
  readonly row: number;
  readonly col: number;
}

export interface Highlight {
  readonly label: string;
  readonly text: string;
}

export interface Row {
  readonly label: string;
  readonly value: string;
}

export interface Step {
  readonly id: string;
  readonly tab: string;
  readonly title: string;
  readonly description: string;
  readonly status: string;
  readonly rows: readonly Row[];
}

export interface Market {
  readonly id: string;
  readonly logo: Logo;
  readonly pair: string;
  readonly question: string;
  readonly yes: number;
  readonly pool: string;
  readonly closesIn: string;
}

export interface Agent {
  readonly name: string;
  readonly role: string;
  readonly description: string;
  readonly limits: readonly string[];
  readonly tint: string;
}

export interface Stat {
  readonly tag: string;
  readonly value: string;
  readonly label: string;
  readonly caption: string;
}

export interface FooterColumn {
  readonly title: string;
  readonly links: readonly string[];
}

export type NavIcon =
  "stake" | "agent" | "markets" | "reserves" | "sdk" | "mcp" | "oracle" | "yield";

export interface NavMenuLink {
  readonly label: string;
  readonly description: string;
  readonly href: string;
  readonly icon: NavIcon;
}

export interface NavGroup {
  readonly title: string;
  readonly links: readonly NavMenuLink[];
}

export const NAV_MENU: readonly NavGroup[] = [
  {
    title: "App",
    links: [
      {
        label: "Stake",
        description: "One click, principal kept safe",
        href: "/app/stake",
        icon: "stake",
      },
      {
        label: "My agent",
        description: "Mandate, rationale and revoke",
        href: "/app/agent",
        icon: "agent",
      },
      {
        label: "Markets",
        description: "Oracle-settled price questions",
        href: "/app/markets",
        icon: "markets",
      },
      {
        label: "Reserves",
        description: "Public reserve and coverage",
        href: "/app/reserves",
        icon: "reserves",
      },
    ],
  },
  {
    title: "Developers",
    links: [
      {
        label: "TypeScript SDK",
        description: "Stake, predict and claim",
        href: "#agents",
        icon: "sdk",
      },
      { label: "MCP server", description: "Bring any LLM agent", href: "#agents", icon: "mcp" },
      {
        label: "Oracle Guard",
        description: "Reusable price guard contract",
        href: "/app/reserves",
        icon: "oracle",
      },
      {
        label: "Yield sources",
        description: "Where your stake earns",
        href: "#yield",
        icon: "yield",
      },
    ],
  },
];

export const NAV_LINKS: readonly NavLink[] = [
  { label: "How it works", href: "#how" },
  { label: "Yield", href: "#yield" },
  { label: "Markets", href: "#markets" },
  { label: "Agents", href: "#agents" },
  { label: "FAQ", href: "#faq" },
];

export const HERO_POINTS = [
  "100% principal back at maturity",
  "AI proposes, the contract decides",
] as const;

export interface AgentCheck {
  readonly title: string;
  readonly detail: string;
  readonly logos: readonly Logo[];
}

export const CONSOLE = {
  agent: "Sunny",
  apy: 0.05,
  termDays: 90,
  defaultAmount: "1000",
  stakeLogo: LOGOS.usdc,
  yieldLogo: LOGOS.blend,
  mandateLogos: [LOGOS.xlm, LOGOS.btc],
  orbit: [LOGOS.blend, LOGOS.usdc, LOGOS.defindex, LOGOS.reflector],
  request: "Put my USDC to work. Keep my principal safe and only play with the yield.",
  checks: [
    {
      title: "Compared yield sources",
      detail: "Blend 5.0% APY · DeFindex next",
      logos: [LOGOS.blend, LOGOS.defindex],
    },
    {
      title: "Matched your mandate",
      detail: "XLM, BTC · max 2 per market",
      logos: [LOGOS.xlm, LOGOS.btc],
    },
    {
      title: "Queued predictions",
      detail: "XLM above $0.42 · YES",
      logos: [LOGOS.xlm, LOGOS.reflector],
    },
  ] satisfies readonly AgentCheck[],
  summary:
    "Your principal sits in Blend and comes back in full at maturity. I only predict with the yield, inside your mandate.",
  suggestions: ["Show my predictions", "Edit mandate"],
} as const;

export const ECOSYSTEM: readonly Logo[] = [
  LOGOS.stellar,
  LOGOS.blend,
  LOGOS.reflector,
  LOGOS.usdc,
  LOGOS.eurc,
  LOGOS.openZeppelin,
  LOGOS.walletsKit,
  LOGOS.rust,
  LOGOS.typescript,
  LOGOS.mcp,
  LOGOS.ipfs,
];

export const YIELD_GRID = { rows: 7, cols: 17 } as const;

export const YIELD_SOURCES: readonly GridLogo[] = [
  { logo: LOGOS.fxdao, row: 0, col: 6 },
  { logo: LOGOS.ondo, row: 0, col: 10 },
  { logo: LOGOS.aquarius, row: 1, col: 3 },
  { logo: LOGOS.soroswap, row: 5, col: 11 },
  { logo: LOGOS.defindex, row: 1, col: 11 },
  { logo: LOGOS.etherfuse, row: 2, col: 13 },
  { logo: LOGOS.hoops, row: 4, col: 12 },
  { logo: LOGOS.benji, row: 4, col: 4 },
  { logo: LOGOS.blend, row: 0, col: 8 },
];

export const PRINCIPAL_POINTS: readonly Highlight[] = [
  {
    label: "Staked, never spent:",
    text: "Your agent routes USDC to Stellar DeFi yield and it returns in full at maturity",
  },
  {
    label: "Out of agents' reach:",
    text: "Session keys can only predict, claim, and log a rationale",
  },
];

export const AUDIT_POINTS: readonly Highlight[] = [
  {
    label: "Rationale before action:",
    text: "Every prediction references a reasoning hash committed on-chain first",
  },
  {
    label: "Oracle-only resolution:",
    text: "Reflector prices with stale and manipulation guards. No AI decides who wins",
  },
];

export const STEPS: readonly Step[] = [
  {
    id: "deposit",
    tab: "Stake",
    title: "Stake once, get Sun Vouchers today",
    description:
      "One click locks USDC for 30 or 90 days. Your agent routes it to yield, and you receive an advance on that interest minus a 20% safety buffer.",
    status: "One click",
    rows: [
      { label: "Principal", value: "1,000 USDC" },
      { label: "Term", value: "90 days" },
      { label: "Expected yield at 5%", value: "12.33 USDC" },
      { label: "Safety buffer", value: "−20%" },
      { label: "Sun Vouchers", value: "9.86" },
    ],
  },
  {
    id: "mandate",
    tab: "Write a mandate",
    title: "Describe your strategy in plain English",
    description:
      "The Mandate Compiler drafts on-chain limits. You approve them with a passkey and can revoke any time.",
    status: "Draft",
    rows: [
      { label: "Assets", value: "XLM, BTC" },
      { label: "Max per market", value: "2 vouchers" },
      { label: "Max per day", value: "5 vouchers" },
      { label: "Min hours to expiry", value: "6h" },
      { label: "Mandate", value: "Ready to sign" },
    ],
  },
  {
    id: "play",
    tab: "Let it play",
    title: "Your agent predicts inside the mandate",
    description:
      "It commits a rationale, then makes its call. Over-limit predictions are rejected by the contract, not by trust.",
    status: "Live",
    rows: [
      { label: "Market", value: "XLM above $0.42" },
      { label: "Side", value: "YES · 2 vouchers" },
      { label: "Rationale", value: "0x8f3c…a91e" },
      { label: "3rd voucher", value: "MandateExceeded" },
      { label: "Prediction", value: "Confirmed" },
    ],
  },
];

export const MARKETS: readonly Market[] = [
  {
    id: "xlm",
    logo: LOGOS.xlm,
    pair: "XLM / USD",
    question: "XLM above $0.42 on Dec 28, 14:00 UTC?",
    yes: 58,
    pool: "312 vouchers",
    closesIn: "Closes in 2d 6h",
  },
  {
    id: "btc",
    logo: LOGOS.btc,
    pair: "BTC / USD",
    question: "BTC above $100,000 on Dec 30, 00:00 UTC?",
    yes: 46,
    pool: "1,084 vouchers",
    closesIn: "Closes in 3d 16h",
  },
  {
    id: "eurc",
    logo: LOGOS.eurc,
    pair: "EURC / USD",
    question: "EURC above $1.05 on Jan 2, 12:00 UTC?",
    yes: 63,
    pool: "158 vouchers",
    closesIn: "Closes in 6d 4h",
  },
];

export const AGENTS: readonly Agent[] = [
  {
    name: "Autopilot Player",
    role: "Plays for you",
    description:
      "Reads open markets, sentiment and price history, then picks YES, NO or skip. It commits a hash of its reasoning on-chain before every prediction.",
    limits: ["Your on-chain mandate", "Voucher-only session key"],
    tint: "from-brand-100 to-brand-300",
  },
  {
    name: "Market Creator",
    role: "Opens markets",
    description:
      "Proposes markets from oracle data with strikes near the current price, so YES and NO start close to 50/50.",
    limits: ["Reflector-fed assets only", "Expiry 1–14 days, strike within ±20%"],
    tint: "from-amber-50 to-amber-200",
  },
  {
    name: "Sun Guard",
    role: "Keeps it honest",
    description:
      "Calls harvest and resolve, watches coverage and oracle health, and pauses new predictions when something looks wrong.",
    limits: ["Permissionless calls only", "Can pause, never withdraw"],
    tint: "from-rose-50 to-rose-200",
  },
  {
    name: "Your agent",
    role: "Joins the arena",
    description:
      "Plug any LLM agent in through the TypeScript SDK or MCP server and compete with humans on one leaderboard.",
    limits: ["Same mandate rules", "Same contracts, same leaderboard"],
    tint: "from-orange-50 to-orange-200",
  },
];

export const STATS: readonly Stat[] = [
  {
    tag: "Vault",
    value: "100%",
    label: "Principal back",
    caption: "Returned at maturity, even if every prediction misses",
  },
  {
    tag: "Reserve",
    value: "1.10×",
    label: "Coverage floor",
    caption: "Minting stops if coverage drops below it",
  },
  {
    tag: "Voucher",
    value: "20%",
    label: "Safety buffer",
    caption: "Held back from every yield advance",
  },
];

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export const FAQS: readonly FaqItem[] = [
  {
    question: "Can I lose my principal?",
    answer:
      "Not to predictions. Your stake earns in a yield vault and returns in full at maturity, even if every prediction misses. Smart-contract and bad-debt risk in the underlying protocol still apply.",
  },
  {
    question: "Where does the yield come from?",
    answer:
      "Your agent supplies USDC to Stellar lending pools, starting with Blend. DeFindex routing across more sources is next.",
  },
  {
    question: "What can my agent actually do?",
    answer:
      "Only predict, claim and log a rationale, inside the mandate you approved. It can never withdraw or move your USDC, and you can revoke it instantly.",
  },
  {
    question: "Who decides how a market resolves?",
    answer:
      "No AI. Markets settle from Reflector oracle prices, checked for stale data, deviation and sudden moves before anything pays out.",
  },
  {
    question: "What are Sun Vouchers?",
    answer:
      "An advance on the interest your stake is expected to earn, minus a 20% safety buffer. Correct predictions redeem for real USDC at maturity.",
  },
  {
    question: "Do I need XLM or a seed phrase?",
    answer: "No. You sign in with a passkey and fees are sponsored, so one click is all it takes.",
  },
];

export const RISK_NOTE =
  "Testnet only and not audited. Your principal never enters a prediction, but Blend smart-contract and bad-debt risk remain. Not financial advice.";

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    title: "App",
    links: ["Stake", "My agent", "Markets", "Rationale feed", "Leaderboard", "Reserves"],
  },
  { title: "Developers", links: ["TypeScript SDK", "MCP server", "Contracts", "Oracle Guard"] },
  { title: "Learn", links: ["How it works", "Risk notes", "Prior art", "FAQ"] },
  { title: "Project", links: ["GitHub", "Stellar Hacks", "Contact"] },
];

export const SOCIALS: readonly SimpleIcon[] = [siX, siGithub, siDiscord];

interface BoneProps {
  readonly className: string;
}

function Bone({ className }: BoneProps) {
  return (
    <span aria-hidden className={`block animate-pulse rounded-full bg-ink/[0.07] ${className}`} />
  );
}

interface IntroProps {
  readonly visual?: boolean;
}

function Intro({ visual = false }: IntroProps) {
  return (
    <div className="flex flex-col items-center gap-3 pb-8">
      {visual ? <Bone className="size-24" /> : null}
      <Bone className="h-7 w-44" />
      <Bone className="h-4 w-72 max-w-full" />
    </div>
  );
}

interface ListProps {
  readonly rows: number;
  readonly title?: boolean;
}

function List({ rows, title = true }: ListProps) {
  return (
    <div className="space-y-2">
      {title ? <Bone className="mx-4 h-3 w-24" /> : null}
      <div className="divide-y divide-ink/[0.06] overflow-hidden rounded-2xl bg-ink/[0.03]">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex min-h-14 items-center gap-3 px-4 py-2.5">
            <Bone className="size-8 shrink-0" />
            <span className="flex-1 space-y-1.5">
              <Bone className="h-3.5 w-2/5" />
              <Bone className="h-3 w-3/5" />
            </span>
            <Bone className="h-3.5 w-14" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MessageBone() {
  return (
    <div className="flex gap-3">
      <Bone className="size-9 shrink-0" />
      <div className="flex-1 space-y-2">
        <Bone className="h-3.5 w-40" />
        <span className="block space-y-2 rounded-3xl bg-ink/[0.03] p-4">
          <Bone className="h-3 w-full" />
          <Bone className="h-3 w-4/5" />
        </span>
        <Bone className="h-2.5 w-32" />
      </div>
    </div>
  );
}

const column = "mx-auto max-w-2xl px-5 py-12 lg:py-16";

export function HomeSkeleton() {
  return (
    <div className={column} aria-busy="true">
      <Intro visual />
      <Bone className="h-12 w-full" />
      <div className="mt-12 space-y-8">
        <List rows={3} />
        <List rows={4} />
      </div>
    </div>
  );
}

export function StakeSkeleton() {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-5" aria-busy="true">
      <div className="flex-1 space-y-8 pt-12">
        <Intro visual />
        <List rows={4} />
        <List rows={3} />
      </div>
      <div className="space-y-3 pb-6">
        <span className="flex justify-center gap-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Bone key={index} className="h-8 w-20" />
          ))}
        </span>
        <Bone className="h-11 w-full" />
      </div>
    </div>
  );
}

export function ArenasSkeleton() {
  return (
    <div className={column} aria-busy="true">
      <Intro />
      <Bone className="h-11 w-full" />
      <span className="mt-4 flex gap-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Bone key={index} className="h-8 w-20" />
        ))}
      </span>
      <div className="mt-6 space-y-3">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-4 rounded-3xl bg-ink/[0.03] p-5">
            <span className="flex items-center gap-3">
              <Bone className="size-10" />
              <span className="flex-1 space-y-1.5">
                <Bone className="h-4 w-1/2" />
                <Bone className="h-3 w-1/3" />
              </span>
            </span>
            <Bone className="h-2 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArenaSkeleton() {
  return (
    <div
      className="mx-auto flex min-h-screen max-w-2xl flex-col px-5 pt-8 lg:pt-12"
      aria-busy="true"
    >
      <Bone className="h-3 w-16" />
      <span className="mt-5 flex items-start gap-3">
        <Bone className="size-11 shrink-0" />
        <span className="flex-1 space-y-2">
          <Bone className="h-7 w-3/4" />
          <Bone className="h-3 w-1/2" />
        </span>
      </span>
      <span className="mt-8 flex justify-between">
        <Bone className="h-8 w-16" />
        <Bone className="h-8 w-16" />
      </span>
      <Bone className="mt-3 h-2 w-full" />
      <div className="mt-10 flex-1 space-y-6">
        <Bone className="mx-auto h-3 w-64" />
        <MessageBone />
        <MessageBone />
        <MessageBone />
      </div>
      <Bone className="mb-6 h-14 w-full" />
    </div>
  );
}

export function AgentSkeleton() {
  return (
    <div className="mx-auto max-w-xl px-5 py-12 lg:py-16" aria-busy="true">
      <Intro visual />
      <div className="space-y-8">
        <div className="space-y-2">
          <Bone className="mx-4 h-3 w-24" />
          <span className="block space-y-2 rounded-2xl bg-ink/[0.03] p-4">
            <Bone className="h-3.5 w-full" />
            <Bone className="h-3.5 w-2/3" />
            <Bone className="mt-4 h-4 w-36" />
          </span>
        </div>
        <List rows={7} />
      </div>
    </div>
  );
}

export function FeedSkeleton() {
  return (
    <div className={column} aria-busy="true">
      <Intro />
      <div className="space-y-7">
        {Array.from({ length: 5 }, (_, index) => (
          <MessageBone key={index} />
        ))}
      </div>
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className={column} aria-busy="true">
      <Intro />
      <List rows={6} title={false} />
    </div>
  );
}

export function ReservesSkeleton() {
  return (
    <div className="mx-auto max-w-xl px-5 py-12 lg:py-16" aria-busy="true">
      <div className="flex flex-col items-center gap-3 pb-10">
        <Bone className="h-4 w-28" />
        <Bone className="h-16 w-48" />
        <Bone className="h-5 w-40" />
        <Bone className="mt-3 h-1.5 w-full max-w-sm" />
      </div>
      <div className="space-y-8">
        <List rows={4} />
        <List rows={3} />
      </div>
    </div>
  );
}

export function SidebarArenasSkeleton() {
  return Array.from({ length: 4 }, (_, index) => (
    <span key={index} className="flex h-9 items-center gap-2.5 px-2.5">
      <Bone className="size-5 shrink-0" />
      <Bone className="h-3 flex-1" />
    </span>
  ));
}

export function SidebarSkeleton() {
  return (
    <aside
      aria-busy="true"
      className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 bg-[#f7f6f4] px-3 py-4 lg:flex"
    >
      <Bone className="mx-2.5 h-6 w-24" />
      <Bone className="h-10 w-full" />
      <span className="space-y-2">
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index} className="flex h-9 items-center gap-2.5 px-2.5">
            <Bone className="size-6 shrink-0" />
            <Bone className="h-3 w-24" />
          </span>
        ))}
      </span>
    </aside>
  );
}

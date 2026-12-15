import { CheckIcon } from "../ui/icons";
import { SunnyMascot } from "../ui/sunny-mascot";

export function MascotPeek() {
  return (
    <div aria-hidden className="pointer-events-none absolute -right-8 -bottom-12 size-48">
      <SunnyMascot className="size-full drop-shadow-[0_24px_40px_rgb(176_63_18/0.35)]" />
      <span className="absolute -top-9 right-12 flex items-center gap-2 rounded-full bg-white py-1.5 pr-3.5 pl-1.5 text-xs font-medium whitespace-nowrap text-ink shadow-float">
        <span className="flex size-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckIcon className="size-3" />
        </span>
        Rationale committed
      </span>
    </div>
  );
}

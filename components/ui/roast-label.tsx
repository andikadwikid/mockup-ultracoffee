import { cx } from "@/lib/cx";
import type { RoastLevel } from "@/lib/types";

const colors: Record<RoastLevel, string> = {
  Light: "bg-cream",
  Medium: "bg-orange",
  Dark: "bg-navy",
};

/** The square uses the same colour as the bag: cream, orange or navy. */
export function RoastLabel({ roast, suffix = "", className }: { roast: RoastLevel; suffix?: string; className?: string }) {
  return (
    <span className={cx("flex items-center gap-2", className)}>
      <span aria-hidden className={cx("size-3 shrink-0 border-[1.5px] border-navy", colors[roast])} />
      {roast}
      {suffix}
    </span>
  );
}

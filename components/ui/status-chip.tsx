import { cx } from "@/lib/cx";
import type { OrderStatus } from "@/lib/types";

const looks: Record<OrderStatus, string> = {
  "Awaiting payment": "bg-white text-navy ring-navy",
  Processing: "bg-orange text-navy ring-orange",
  Shipped: "bg-navy text-cream ring-navy",
  Delivered: "bg-cream text-navy ring-line-cream",
  Cancelled: "bg-disabled text-muted ring-disabled",
};

export const chipClass = "inline-block whitespace-nowrap rounded-sm px-2.5 py-1 font-bold ring-[1.5px] ring-inset";

export function StatusChip({ status, className }: { status: OrderStatus; className?: string }) {
  return <span className={cx(chipClass, looks[status], className)}>{status}</span>;
}

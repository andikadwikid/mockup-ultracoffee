import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** The navy panel with totals, used in the cart and at checkout. */
export function OrderSummary({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section aria-labelledby="order-summary" className={cx("on-dark rounded-sm bg-navy p-8 text-cream", className)}>
      <h2 id="order-summary" className="headline mb-6 text-[40px]">Order summary</h2>
      {children}
    </section>
  );
}

export function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-t border-navy-line py-3">
      <dt>{label}</dt>
      <dd className="text-right font-bold">{children}</dd>
    </div>
  );
}

export function SummaryTotal({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-navy-line pt-5 pb-6">
      <dt className="font-bold">{label}</dt>
      <dd aria-live="polite" className="text-[28px] leading-none font-extrabold whitespace-nowrap">{children}</dd>
    </div>
  );
}

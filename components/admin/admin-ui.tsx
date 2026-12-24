import Link from "next/link";
import type { ReactNode } from "react";
import { ProductImage } from "@/components/ui/product-image";
import { cx } from "@/lib/cx";

export function AdminTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h1 className={cx("headline text-[56px] leading-[0.9]", className)}>{children}</h1>;
}

/** A white block of the admin. */
export function Panel({ title, action, className, children }: { title?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cx("min-w-0 rounded-sm bg-white p-5 md:p-6", className)}>
      {title && (
        <div className="mb-1 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
          <h2 className="text-[22px] font-extrabold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Lets a wide table scroll sideways inside its panel on a small screen. */
export function TableScroll({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto">
      {children}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="mb-2 inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
        <path d="M10 3 5 8l5 5" />
      </svg>
      {children}
    </Link>
  );
}

export function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="flex min-h-11 items-center font-bold underline underline-offset-4">
      {children}
    </Link>
  );
}

/** A product photo beside its name, for table rows. */
export function ProductCell({ image, name, detail }: { image: string; name: string; detail?: string }) {
  return (
    <span className="flex items-center gap-3.5">
      <span className="relative h-[60px] w-12 shrink-0 overflow-hidden rounded-sm">
        <ProductImage src={image} sizes="3rem" />
      </span>
      <span className="font-bold">
        {name}
        {detail && <span className="block font-normal text-muted">{detail}</span>}
      </span>
    </span>
  );
}

/** "1–10 of 33 variants" and the page buttons under a table. */
export function TableFooter({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-3 pt-4">
      <p aria-live="polite">{label}</p>
      {children}
    </div>
  );
}

export function rangeLabel(page: number, pageSize: number, total: number, noun: string) {
  if (total === 0) return `0 ${noun}`;
  return `${page * pageSize + 1}–${Math.min(total, (page + 1) * pageSize)} of ${total} ${noun}`;
}

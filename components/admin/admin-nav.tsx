"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdmin } from "@/components/admin/admin-provider";
import { cx } from "@/lib/cx";
import { stockLevel, stockRows } from "@/lib/inventory";

const linkClass = "flex min-h-11 items-center justify-between gap-3 rounded-sm px-3 text-base font-bold transition-colors duration-150";

export function CurrentAdminNav() {
  return <AdminNav pathname={usePathname()} />;
}

export function AdminNav({ pathname }: { pathname: string | null }) {
  const { orders, products, settings, setNotice } = useAdmin();
  const toShip = orders.filter((order) => order.status === "Processing").length;
  const runningOut = stockRows(products, orders).filter(
    (row) => stockLevel(row.available, settings.lowStockLimit) !== "ok",
  ).length;

  const links = [
    { label: "Overview", href: "/admin" },
    { label: "Products", href: "/admin/products" },
    { label: "Stock", href: "/admin/stock", count: runningOut, countLabel: "running out" },
    { label: "Orders", href: "/admin/orders", count: toShip, countLabel: "to ship" },
    { label: "Settings", href: "/admin/settings" },
  ];

  return (
    <header className="on-dark bg-navy text-cream">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 py-3 md:px-6 xl:sticky xl:top-0 xl:h-dvh xl:flex-col xl:flex-nowrap xl:items-stretch xl:gap-10 xl:overflow-y-auto xl:py-7">
        <Link href="/admin" aria-label="ULTRA COFFEE admin" className="wordmark px-3 py-2 text-[25px]">
          ULTRA COFFEE
        </Link>
        <nav aria-label="Admin" className="flex flex-wrap gap-1 max-lg:order-last max-lg:basis-full xl:flex-col">
          {links.map(({ label, href, count, countLabel }) => {
            const isCurrent = href === "/admin" ? pathname === href : !!pathname?.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setNotice("")}
                aria-current={isCurrent ? "page" : undefined}
                className={cx(linkClass, isCurrent ? "bg-orange text-navy" : "hover:bg-navy-soft")}
              >
                {label}
                {!!count && (
                  <span className="font-extrabold">
                    {count}
                    <span className="sr-only"> {countLabel}</span>
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <Link href="/" className={cx(linkClass, "ml-auto text-[15px] font-semibold text-muted-dark hover:bg-navy-soft hover:text-cream xl:mt-auto xl:ml-0")}>
          View store
        </Link>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { useAdmin } from "@/components/admin/admin-provider";
import { AdminTitle, Panel, PanelLink, ProductCell, TableScroll } from "@/components/admin/admin-ui";
import { StatusChip } from "@/components/ui/status-chip";
import { cx } from "@/lib/cx";
import { formatLongDate, formatRupiah, formatTime, pluralize, toIsoDay } from "@/lib/format";
import { soldPerVariant, stockLevel, stockRows } from "@/lib/inventory";
import { totalOf } from "@/lib/orders";
import { ORDER_STATUSES } from "@/lib/types";

const RECENT_ORDERS = 6;

export function OverviewView() {
  const { orders, products, settings, now } = useAdmin();
  const today = toIsoDay(now);
  const month = formatLongDate(now).split(" ").slice(2).join(" ");

  const perStatus = ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  }));
  const highestCount = Math.max(1, ...perStatus.map(({ count }) => count));
  const toShip = perStatus.find(({ status }) => status === "Processing")?.count ?? 0;

  const runningOut = stockRows(products, orders)
    .filter((row) => stockLevel(row.available, settings.lowStockLimit) !== "ok")
    .sort((a, b) => a.available - b.available);
  const sold = soldPerVariant(orders);

  const figures = [
    { label: "New Orders", value: orders.filter((o) => toIsoDay(o.placedAt) >= today).length, detail: "Placed today", href: `/admin/orders?from=${today}` },
    { label: "Need to Ship", value: toShip, detail: "Paid, waiting for a tracking number", href: "/admin/orders?status=Processing", isUrgent: true },
    { label: "Low Stock", value: runningOut.length, detail: `Variants with ${settings.lowStockLimit} bags or fewer`, href: "/admin/stock" },
    { label: "Total Orders", value: orders.length, detail: month, href: "/admin/orders" },
  ];

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <AdminTitle>Overview</AdminTitle>
        <p className="font-semibold">{formatLongDate(now)}</p>
      </div>

      <ul className="mb-6 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {figures.map(({ label, value, detail, href, isUrgent }) => (
          <li key={label}>
            <Link
              href={href}
              className={cx(
                "flex h-full flex-col gap-2.5 rounded-sm p-4 transition-colors duration-150 hover:bg-navy hover:text-cream md:p-5",
                isUrgent ? "bg-orange" : "bg-white",
              )}
            >
              <span className="text-base font-bold">{label}</span>
              <span className="headline text-[64px] leading-[0.85]">{value}</span>
              <span>{detail}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-[1.75fr_1fr]">
        <Panel title="Recent orders" action={<PanelLink href="/admin/orders">All orders</PanelLink>}>
          <TableScroll label="Recent orders">
            <table className="data-table min-w-[620px]">
              <thead>
                <tr>
                  {["Order", "Customer", "Time", "Total", "Status"].map((heading) => (
                    <th key={heading} scope="col">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, RECENT_ORDERS).map((order) => (
                  <tr key={order.number}>
                    <th scope="row">
                      <Link href={`/admin/orders/${order.number}`} className="font-bold whitespace-nowrap underline underline-offset-3">{order.number}</Link>
                    </th>
                    <td>{order.customer.name}</td>
                    <td>{formatTime(order.placedAt)}</td>
                    <td className="font-bold whitespace-nowrap">{formatRupiah(totalOf(order))}</td>
                    <td><StatusChip status={order.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </Panel>

        <Panel title="Order status overview">
          <p className="mb-4 text-muted">{pluralize(orders.length, "order")} this month</p>
          <ul className="flex flex-col gap-4.5">
            {perStatus.map(({ status, count }) => (
              <li key={status}>
                <p className="mb-1.5 flex justify-between font-semibold">
                  {status} <span className="font-extrabold">{count}</span>
                </p>
                <Bar share={count / highestCount} isHighlighted={status === "Processing"} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Low stock products" action={<PanelLink href="/admin/stock">Manage stock</PanelLink>} className="mt-6">
        {runningOut.length === 0 ? (
          <p className="py-6 text-[17px]">Every variant has more than {settings.lowStockLimit} bags left.</p>
        ) : (
          <TableScroll label="Low stock products">
            <table className="data-table min-w-[640px]">
              <thead>
                <tr>
                  {["Product", "Variant", "Sold this month", "Bags left"].map((heading) => (
                    <th key={heading} scope="col">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {runningOut.map((row) => (
                  <tr key={row.variantId}>
                    <th scope="row"><ProductCell image={row.image} name={row.productName} /></th>
                    <td>{row.label}</td>
                    <td>{sold.get(row.variantId) ?? 0}</td>
                    <td className="w-[30%]">
                      <span className="flex items-center gap-3">
                        <strong className="w-6 text-lg font-extrabold">{row.available}</strong>
                        <Bar share={row.available / Math.max(1, settings.lowStockLimit)} isHighlighted className="max-w-50 flex-1" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        )}
      </Panel>
    </>
  );
}

/** Decorative: the number beside it says the same thing. */
function Bar({ share, isHighlighted, className }: { share: number; isHighlighted: boolean; className?: string }) {
  return (
    <span aria-hidden className={cx("block h-3 bg-neutral", className)}>
      <span className={cx("block h-full", isHighlighted ? "bg-orange" : "bg-navy")} style={{ width: `${share * 100}%` }} />
    </span>
  );
}

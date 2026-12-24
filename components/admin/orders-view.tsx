"use client";

import { useState } from "react";
import { useAdmin } from "@/components/admin/admin-provider";
import { AdminTitle, Panel, TableFooter, TableScroll, rangeLabel } from "@/components/admin/admin-ui";
import { Button, ButtonLink } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Pagination } from "@/components/ui/pagination";
import { StatusChip } from "@/components/ui/status-chip";
import { ToggleButton } from "@/components/ui/toggle-button";
import { formatRupiah, formatShortDateTime, toIsoDay } from "@/lib/format";
import { paymentStatusOf, totalOf } from "@/lib/orders";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";

const PAGE_SIZE = 10;

const columns = {
  number: { label: "Order Number", valueOf: (order: Order) => order.number },
  customer: { label: "Customer", valueOf: (order: Order) => order.customer.name },
  date: { label: "Order Date", valueOf: (order: Order) => Date.parse(order.placedAt) },
  total: { label: "Total", valueOf: totalOf },
};
type Column = keyof typeof columns;

interface Sort {
  column: Column;
  isAscending: boolean;
}

function sortOrders(orders: Order[], { column, isAscending }: Sort) {
  const { valueOf } = columns[column];
  return [...orders].sort((a, b) => {
    const [first, second] = isAscending ? [valueOf(a), valueOf(b)] : [valueOf(b), valueOf(a)];
    return first < second ? -1 : first > second ? 1 : 0;
  });
}

export function OrdersView({ initialStatus, initialFrom = "" }: { initialStatus?: OrderStatus; initialFrom?: string }) {
  const { orders } = useAdmin();
  const [status, setStatus] = useState<OrderStatus | "All">(initialStatus ?? "All");
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<Sort>({ column: "number", isAscending: false });
  const [wantedPage, setPage] = useState(0);

  const words = query.trim().toLowerCase();
  const matching = orders.filter((order) => {
    const day = toIsoDay(order.placedAt);
    return (
      `${order.number} ${order.customer.name}`.toLowerCase().includes(words) &&
      (!from || day >= from) &&
      (!to || day <= to)
    );
  });
  const listed = sortOrders(matching.filter((o) => status === "All" || o.status === status), sort);
  const pageCount = Math.max(1, Math.ceil(listed.length / PAGE_SIZE));
  const page = Math.min(wantedPage, pageCount - 1);
  const shown = listed.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  /** A new filter always starts at the first page. */
  function filter(change: () => void) {
    change();
    setPage(0);
  }

  function clear() {
    setStatus("All");
    setQuery("");
    setFrom("");
    setTo("");
  }

  return (
    <>
      <AdminTitle className="mb-7">Orders</AdminTitle>
      <div role="group" aria-label="Filter by order status" className="mb-5 flex flex-wrap gap-2">
        {(["All", ...ORDER_STATUSES] as const).map((option) => (
          <ToggleButton key={option} isOn={option === status} onClick={() => filter(() => setStatus(option))} className="min-h-11 px-3.5">
            {option} {option === "All" ? matching.length : matching.filter((o) => o.status === option).length}
          </ToggleButton>
        ))}
      </div>
      <div className="mb-5 grid grid-cols-2 items-end gap-3 md:grid-cols-[1fr_10.5rem_10.5rem_auto]">
        <TextField label="Search" type="search" placeholder="Order number or customer" className="max-md:col-span-2" value={query} onChange={(e) => filter(() => setQuery(e.target.value))} />
        <TextField label="From" type="date" value={from} max={to || undefined} onChange={(e) => filter(() => setFrom(e.target.value))} />
        <TextField label="To" type="date" value={to} min={from || undefined} onChange={(e) => filter(() => setTo(e.target.value))} />
        <Button size="sm" className="min-h-12 max-md:col-span-2" onClick={() => filter(clear)}>Clear filters</Button>
      </div>

      <Panel className="px-3! pt-3! pb-4!">
        <TableScroll label="Orders">
          <table className="data-table min-w-[960px] whitespace-nowrap">
            <thead>
              <tr className="[&>th]:py-1">
                {(Object.keys(columns) as Column[]).map((column) => {
                  const isSorted = sort.column === column;
                  return (
                    <th key={column} scope="col" aria-sort={isSorted ? (sort.isAscending ? "ascending" : "descending") : undefined}>
                      <button
                        type="button"
                        onClick={() => filter(() => setSort({ column, isAscending: isSorted ? !sort.isAscending : true }))}
                        className="min-h-11 font-bold hover:underline"
                      >
                        {columns[column].label}
                        <span aria-hidden>{isSorted && (sort.isAscending ? " ↑" : " ↓")}</span>
                      </button>
                    </th>
                  );
                })}
                <th scope="col">Payment Status</th>
                <th scope="col">Order Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((order) => {
                const action = order.status === "Processing" ? "Ship" : "View";
                return (
                  <tr key={order.number} className="hover:bg-cream">
                    <th scope="row" className="font-bold">{order.number}</th>
                    <td>{order.customer.name}</td>
                    <td>{formatShortDateTime(order.placedAt)}</td>
                    <td className="font-bold">{formatRupiah(totalOf(order))}</td>
                    <td className="font-semibold">{paymentStatusOf(order)}</td>
                    <td><StatusChip status={order.status} /></td>
                    <td>
                      <ButtonLink size="sm" href={`/admin/orders/${order.number}`} aria-label={`${action} ${order.number}`}>{action}</ButtonLink>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScroll>
        {listed.length === 0 && (
          <p className="px-3 py-12 text-[17px]">No orders match these filters. Clear them or widen the dates.</p>
        )}
        <TableFooter label={rangeLabel(page, PAGE_SIZE, listed.length, "orders")}>
          <Pagination page={page} pageCount={pageCount} onChange={setPage} />
        </TableFooter>
      </Panel>
    </>
  );
}

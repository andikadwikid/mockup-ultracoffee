import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersView } from "@/components/admin/orders-view";
import { LoadingPreview } from "@/components/ui/loading-preview";
import { ORDER_STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<LoadingPreview><OrdersView /></LoadingPreview>}>
      <OrdersFromUrl searchParams={searchParams} />
    </Suspense>
  );
}

/** The overview links here with a filter set: ?status=Processing or ?from=2026-12-24 */
async function OrdersFromUrl({ searchParams }: Pick<PageProps<"/admin/orders">, "searchParams">) {
  const { status, from } = await searchParams;
  const initialStatus = ORDER_STATUSES.find((name) => name === status);
  const initialFrom = typeof from === "string" && /^\d{4}-\d{2}-\d{2}$/.test(from) ? from : "";
  return (
    <OrdersView
      key={`${initialStatus ?? ""}${initialFrom}`}
      initialStatus={initialStatus}
      initialFrom={initialFrom}
    />
  );
}

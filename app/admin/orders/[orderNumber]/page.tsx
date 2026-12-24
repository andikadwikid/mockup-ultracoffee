import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetailView } from "@/components/admin/order-detail-view";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage({ params }: PageProps<"/admin/orders/[orderNumber]">) {
  return (
    <Suspense>
      <OrderDetailView params={params} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentView } from "@/components/shop/payment-view";

export const metadata: Metadata = { title: "Waiting for payment", robots: { index: false } };

export default function PaymentPage({ params }: PageProps<"/payment/[orderNumber]">) {
  return (
    <Suspense fallback={<div className="min-h-[40rem]" />}>
      <PaymentView params={params} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { CheckoutView } from "@/components/shop/checkout-view";
import { PageTitle } from "@/components/shop/page-title";
import { getActiveCouriers } from "@/lib/services/settings";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const couriers = await getActiveCouriers();
  return (
    <div className="shell pt-8 pb-18 md:pt-14 md:pb-30">
      <PageTitle>Checkout</PageTitle>
      <p className="mt-3 mb-12 text-lg">
        No account needed. We’ll send updates to your WhatsApp and email.
      </p>
      <CheckoutView couriers={couriers} />
    </div>
  );
}

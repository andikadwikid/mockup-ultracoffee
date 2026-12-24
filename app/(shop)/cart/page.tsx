import type { Metadata } from "next";
import { CartView } from "@/components/shop/cart-view";
import { PageTitle } from "@/components/shop/page-title";

export const metadata: Metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <div className="shell pt-8 pb-18 md:pt-14 md:pb-30">
      <PageTitle className="mb-10">Your cart</PageTitle>
      <CartView />
    </div>
  );
}

"use client";

import Link from "next/link";
import { EmptyCart } from "@/components/shop/empty-cart";
import { OrderSummary, SummaryRow, SummaryTotal } from "@/components/shop/order-summary";
import { ButtonLink } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { countBags, subtotalOf } from "@/lib/catalog";
import { formatRupiah, formatWeight } from "@/lib/format";
import { MAX_BAGS, removeFromCart, setCartQuantity, useCart } from "@/lib/stores/cart";
import { useHydrated } from "@/lib/stores/local-store";
import type { CartLine } from "@/lib/types";

export function CartView() {
  const lines = useCart();
  const isHydrated = useHydrated();

  // The cart lives in the browser, so the server can't know what is in it.
  if (!isHydrated) return <div className="min-h-96 border-t-[1.5px] border-navy" />;
  if (lines.length === 0) return <EmptyCart />;

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_25rem] xl:gap-18">
      <ul className="border-t-[1.5px] border-navy">
        {lines.map((line) => (
          <CartRow key={line.id} line={line} />
        ))}
      </ul>
      <OrderSummary>
        <dl>
          <SummaryRow label="Bags">{countBags(lines)}</SummaryRow>
          <SummaryRow label="Shipping"><span className="font-normal">Chosen at checkout</span></SummaryRow>
          <SummaryTotal label="Subtotal">{formatRupiah(subtotalOf(lines))}</SummaryTotal>
        </dl>
        <ButtonLink href="/checkout" variant="primaryOnDark" size="lg" className="w-full">Checkout</ButtonLink>
        <p className="mt-4 text-[15px] text-muted-dark">
          No account needed. You can pay with QRIS or a virtual account.
        </p>
      </OrderSummary>
    </div>
  );
}

function CartRow({ line }: { line: CartLine }) {
  const { id, productName, productSlug, image, weightGrams, grind, unitPrice, quantity } = line;
  return (
    <li className="grid grid-cols-[6rem_1fr] items-start gap-4 border-b border-line-cream py-6 md:grid-cols-[8.5rem_1fr_auto_8.25rem] md:items-center md:gap-7">
      <div className="relative row-span-3 aspect-4/5 overflow-hidden rounded-sm bg-white md:row-span-1">
        <ProductImage src={image} alt={`Bag of ${productName}`} sizes="9rem" />
      </div>
      <div className="flex flex-col items-start gap-1">
        <h2 className="headline mb-1 text-[32px] leading-[0.95]">
          <Link href={`/product/${productSlug}`}>{productName}</Link>
        </h2>
        <p>Weight: {formatWeight(weightGrams)}</p>
        <p>Grind: {grind}</p>
        <p>Price: {formatRupiah(unitPrice)}</p>
        <button
          type="button"
          aria-label={`Remove ${productName}`}
          onClick={() => removeFromCart(id)}
          className="min-h-11 text-[15px] font-semibold underline underline-offset-4 hover:decoration-3"
        >
          Remove
        </button>
      </div>
      <QuantityStepper
        value={quantity}
        max={MAX_BAGS}
        label={`Quantity of ${productName}`}
        onChange={(value) => setCartQuantity(id, value)}
        className="justify-self-start"
      />
      <p className="text-xl font-extrabold whitespace-nowrap md:text-right">{formatRupiah(unitPrice * quantity)}</p>
    </li>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { RoastLabel } from "@/components/ui/roast-label";
import { ToggleButton } from "@/components/ui/toggle-button";
import { findVariant, toCartLine, weightOptions } from "@/lib/catalog";
import { formatRupiah, formatWeight } from "@/lib/format";
import { MAX_BAGS, addToCart } from "@/lib/stores/cart";
import type { Product } from "@/lib/types";

export function ProductPurchase({ product }: { product: Product }) {
  const weights = weightOptions(product);
  const [weightGrams, setWeightGrams] = useState(weights[0].weightGrams);
  const [grind, setGrind] = useState(product.grinds[0]);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  const unitPrice = findVariant(product, weightGrams, grind)?.price ?? 0;

  /** Any new choice hides the "added" message, which is about the old one. */
  function choose(change: () => void) {
    change();
    setIsAdded(false);
  }

  function add() {
    addToCart(toCartLine(product, weightGrams, grind, quantity));
    setIsAdded(true);
  }

  const facts = [
    { term: "Origin", value: product.region },
    { term: "Roast level", value: <RoastLabel roast={product.roast} /> },
    { term: "Processing method", value: product.process },
    { term: "Altitude", value: product.altitude },
  ];

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-4">
        <h1 className="headline -ml-[0.03em] text-[76px] leading-[0.84] tracking-[-0.01em] md:text-[64px] lg:text-[100px] xl:text-[120px]">
          {product.name}
        </h1>
        <p aria-live="polite" className="text-3xl leading-tight font-extrabold">{formatRupiah(unitPrice)}</p>
      </div>
      <p className="text-2xl leading-tight font-bold">{product.tastingNotes.join(", ")}</p>
      <dl className="grid grid-cols-2 gap-x-6 border-t-[1.5px] border-navy">
        {facts.map(({ term, value }) => (
          <div key={term} className="border-b border-line-cream py-3">
            <dt className="text-[15px] text-muted">{term}</dt>
            <dd className="text-[17px] font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <fieldset>
        <legend className="mb-2.5 text-[17px] font-extrabold">Weight</legend>
        <div className="grid grid-cols-3 gap-2">
          {weights.map((option) => (
            <ToggleButton
              key={option.weightGrams}
              isOn={option.weightGrams === weightGrams}
              onClick={() => choose(() => setWeightGrams(option.weightGrams))}
            >
              {formatWeight(option.weightGrams)}
            </ToggleButton>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2.5 text-[17px] font-extrabold">Grind</legend>
        <div className="flex flex-wrap gap-2">
          {product.grinds.map((option) => (
            <ToggleButton key={option} isOn={option === grind} onClick={() => choose(() => setGrind(option))}>
              {option}
            </ToggleButton>
          ))}
        </div>
      </fieldset>
      <div className="flex gap-3">
        <QuantityStepper
          value={quantity}
          max={MAX_BAGS}
          label="Quantity"
          onChange={(value) => choose(() => setQuantity(value))}
          className="h-15!"
        />
        <Button variant="primary" size="lg" className="flex-1" onClick={add}>
          Add to Cart<span className="hidden lg:inline">, {formatRupiah(unitPrice * quantity)}</span>
        </Button>
      </div>
      <p role="status" className="-mt-2 min-h-6 text-[17px]">
        {isAdded && (
          <>
            Added to your cart. <Link href="/cart" className="font-bold underline">View cart</Link>
          </>
        )}
      </p>
    </div>
  );
}

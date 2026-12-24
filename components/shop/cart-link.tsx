"use client";

import Link from "next/link";
import { countBags } from "@/lib/catalog";
import { pluralize } from "@/lib/format";
import { useCart } from "@/lib/stores/cart";

export function CartLink() {
  const count = countBags(useCart());
  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart, ${pluralize(count, "bag")}`}
      className="flex h-11 min-w-11 items-center justify-center gap-2"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
        <path d="M4 8h16l-1.2 12H5.2L4 8Z" />
        <path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" />
      </svg>
      <span className="h-6 min-w-6 rounded-sm bg-orange px-1.5 text-center text-sm leading-6 font-extrabold">{count}</span>
    </Link>
  );
}

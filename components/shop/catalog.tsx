"use client";

import { useEffect, useRef, useState } from "react";
import { FilterPanel } from "@/components/shop/filter-panel";
import { PageTitle } from "@/components/shop/page-title";
import { ProductCard } from "@/components/shop/product-card";
import { Button } from "@/components/ui/button";
import {
  filterProducts,
  noFilters,
  priceBands,
  sortOptions,
  sortProducts,
  type Filters,
  type SortKey,
} from "@/lib/filter-products";
import { pluralize } from "@/lib/format";
import type { OriginName, Product } from "@/lib/types";

export function Catalog({ products, initialOrigin }: { products: Product[]; initialOrigin?: OriginName }) {
  const [filters, setFilters] = useState<Filters>({
    ...noFilters,
    origins: initialOrigin ? [initialOrigin] : [],
  });
  const [sort, setSort] = useState<SortKey>("featured");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const update = (change: Partial<Filters>) => setFilters((current) => ({ ...current, ...change }));
  const clear = () => setFilters(noFilters);

  const visible = sortProducts(filterProducts(products, filters), sort);
  const countLabel = pluralize(visible.length, "coffee");
  const chips = [
    ...filters.origins.map((origin) => ({
      label: origin as string,
      remove: () => update({ origins: filters.origins.filter((o) => o !== origin) }),
    })),
    ...filters.roasts.map((roast) => ({
      label: `${roast} roast`,
      remove: () => update({ roasts: filters.roasts.filter((r) => r !== roast) }),
    })),
    ...(filters.price === "any"
      ? []
      : [{ label: priceBands[filters.price].label as string, remove: () => update({ price: "any" }) }]),
  ];
  const panel = <FilterPanel products={products} filters={filters} onChange={update} onClear={clear} />;

  return (
    <div className="shell pt-8 pb-18 md:pt-14 md:pb-30">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <PageTitle>All coffee</PageTitle>
        <label className="relative block w-full text-[15px] font-semibold md:w-85">
          <span className="mb-1.5 block">Search coffee</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden className="absolute bottom-3.5 left-3.5">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          <input
            type="search"
            value={filters.query}
            onChange={(event) => update({ query: event.target.value })}
            placeholder="Name or tasting note"
            className="h-12 w-full rounded-sm border-[1.5px] border-field bg-white pr-3.5 pl-11 text-base font-medium placeholder:text-[#6b7280]"
          />
        </label>
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t-[1.5px] border-b border-t-navy border-b-line-cream py-3">
        <p aria-live="polite" className="font-bold">{countLabel}</p>
        <div className="flex w-full items-center gap-3 md:w-auto">
          <Button size="sm" className="flex-1 md:hidden" onClick={() => setIsDrawerOpen(true)}>
            {chips.length ? `Filter (${chips.length})` : "Filter"}
          </Button>
          <label className="flex flex-[1.6] items-center gap-2.5 font-semibold">
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="h-11 min-w-0 flex-1 rounded-sm border-[1.5px] border-field bg-white px-2.5 text-[15px] font-medium"
            >
              {sortOptions.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid items-start gap-8 md:grid-cols-[13.25rem_1fr] lg:grid-cols-[15.5rem_1fr] lg:gap-14">
        <aside aria-label="Filters" className="hidden md:block">
          <h2 className="headline mb-3 text-3xl leading-[44px]">Filter</h2>
          {panel}
        </aside>
        <FilterDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} doneLabel={`Show ${countLabel}`}>
          {panel}
        </FilterDrawer>

        <div>
          <h2 className="sr-only">Results</h2>
          {chips.length > 0 && (
            <ul className="mb-7 flex flex-wrap gap-2">
              {chips.map(({ label, remove }) => (
                <li key={label}>
                  <Button size="sm" aria-label={`Remove filter: ${label}`} onClick={remove} className="gap-2.5 bg-white">
                    {label}
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="m1 1 10 10M11 1 1 11" />
                    </svg>
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {visible.length === 0 ? (
            <div className="flex flex-col items-start gap-4 py-14">
              <h2 className="headline text-5xl">No coffee matches</h2>
              <p className="max-w-[44ch]">
                Try a different origin or a wider price range, or clear the filters to see everything again.
              </p>
              <Button variant="primary" onClick={clear}>Clear all filters</Button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-9 md:gap-x-6 md:gap-y-12 lg:grid-cols-3">
              {visible.map((product) => (
                <li key={product.slug}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/** The phone version of the sidebar. Hidden from md up, where the sidebar shows. */
function FilterDrawer({
  isOpen,
  onClose,
  doneLabel,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  doneLabel: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !isOpen) return;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      aria-label="Filters"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="ml-auto h-dvh max-h-none w-[min(20.25rem,88%)] max-w-none bg-cream text-navy backdrop:bg-navy/60 md:hidden"
    >
      {isOpen && (
        <div className="flex min-h-full flex-col px-5 pt-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="headline text-3xl">Filter</h2>
            <button type="button" aria-label="Close filters" onClick={onClose} className="-mr-2.5 flex size-11 items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                <path d="m5 5 14 14M19 5 5 19" />
              </svg>
            </button>
          </div>
          {children}
          <div className="sticky bottom-0 mt-auto bg-cream pt-3 pb-4">
            <Button variant="primary" className="w-full" onClick={onClose}>{doneLabel}</Button>
          </div>
        </div>
      )}
    </dialog>
  );
}

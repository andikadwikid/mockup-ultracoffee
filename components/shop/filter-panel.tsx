import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { RoastLabel } from "@/components/ui/roast-label";
import { priceBands, type Filters, type PriceBand } from "@/lib/filter-products";
import { ORIGIN_NAMES, ROAST_LEVELS, type Product } from "@/lib/types";

const rowClass = "flex min-h-11 cursor-pointer items-center gap-3";
const boxClass = "size-5 shrink-0";

function toggle<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line-cream py-4">
      <legend className="float-left mb-1 w-full font-extrabold">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

export function FilterPanel({
  products,
  filters,
  onChange,
  onClear,
}: {
  products: Product[];
  filters: Filters;
  onChange: (change: Partial<Filters>) => void;
  onClear: () => void;
}) {
  const priceName = useId();
  return (
    <div>
      <Group title="Origin">
        {ORIGIN_NAMES.map((origin) => (
          <label key={origin} className={rowClass}>
            <input
              type="checkbox"
              className={boxClass}
              checked={filters.origins.includes(origin)}
              onChange={() => onChange({ origins: toggle(filters.origins, origin) })}
            />
            <span className="flex-1">{origin}</span>
            <span className="text-muted">{products.filter((p) => p.origin === origin).length}</span>
          </label>
        ))}
      </Group>
      <Group title="Roast level">
        {ROAST_LEVELS.map((roast) => (
          <label key={roast} className={rowClass}>
            <input
              type="checkbox"
              className={boxClass}
              checked={filters.roasts.includes(roast)}
              onChange={() => onChange({ roasts: toggle(filters.roasts, roast) })}
            />
            <RoastLabel roast={roast} className="flex-1" />
            <span className="text-muted">{products.filter((p) => p.roast === roast).length}</span>
          </label>
        ))}
      </Group>
      <Group title="Price range, 250 g">
        {(Object.keys(priceBands) as PriceBand[]).map((band) => (
          <label key={band} className={rowClass}>
            <input
              type="radio"
              name={priceName}
              className={boxClass}
              checked={filters.price === band}
              onChange={() => onChange({ price: band })}
            />
            {priceBands[band].label}
          </label>
        ))}
      </Group>
      <Button className="w-full" onClick={onClear}>Clear all filters</Button>
    </div>
  );
}

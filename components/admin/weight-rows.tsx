import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { formatNumber, parseAmount, parseWeight } from "@/lib/format";
import type { WeightRow } from "@/lib/product-form";

const show = (amount: number) => (amount ? formatNumber(amount) : "");

export function WeightRows({
  weights,
  showErrors,
  onChange,
}: {
  weights: WeightRow[];
  showErrors: boolean;
  onChange: (weights: WeightRow[]) => void;
}) {
  const update = (key: number, change: Partial<WeightRow>) =>
    onChange(weights.map((row) => (row.key === key ? { ...row, ...change } : row)));

  function add() {
    const key = Math.max(0, ...weights.map((row) => row.key)) + 1;
    onChange([...weights, { key, label: "", price: 0, parcelGrams: 0 }]);
  }

  return (
    <>
      <ul className="flex flex-col gap-4 md:gap-3">
        {weights.map(({ key, label, price, parcelGrams }) => (
          <li key={key} className="grid grid-cols-2 items-end gap-3 border-b border-line pb-4 md:grid-cols-[1fr_1.3fr_1.2fr_auto] md:border-0 md:pb-0">
            <TextField label="Weight" placeholder="250 g" value={label} aria-invalid={showErrors && parseWeight(label) === null} onChange={(e) => update(key, { label: e.target.value })} />
            <TextField label="Price" inputMode="numeric" prefix="Rp" value={show(price)} aria-invalid={showErrors && !price} onChange={(e) => update(key, { price: parseAmount(e.target.value) })} />
            <TextField label="Parcel weight" inputMode="numeric" suffix="gram" value={show(parcelGrams)} aria-invalid={showErrors && !parcelGrams} onChange={(e) => update(key, { parcelGrams: parseAmount(e.target.value) })} />
            <button
              type="button"
              aria-label={`Remove ${label || "this weight"}`}
              onClick={() => onChange(weights.filter((row) => row.key !== key))}
              className="min-h-12 justify-self-start px-1 text-[15px] font-semibold underline underline-offset-3"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <Button size="sm" className="mt-4 px-5" onClick={add}>Add Weight</Button>
    </>
  );
}

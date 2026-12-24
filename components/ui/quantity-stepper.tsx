import { cx } from "@/lib/cx";

const stepClass = "h-full w-11 text-xl font-bold disabled:text-[#8b93a1]";

export function QuantityStepper({
  value,
  label,
  max,
  onChange,
  className,
}: {
  value: number;
  label: string;
  max: number;
  onChange: (value: number) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cx("inline-flex h-12 shrink-0 items-center rounded-sm border-[1.5px] border-navy", className)}
    >
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)} className={stepClass}>
        −
      </button>
      <span aria-live="polite" className="min-w-6 text-center font-extrabold">
        {value}
      </span>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className={stepClass}>
        +
      </button>
    </div>
  );
}

import { cx } from "@/lib/cx";

const stepClass =
  "min-h-11 rounded-sm px-3.5 text-[15px] font-bold enabled:hover:bg-navy enabled:hover:text-cream disabled:text-[#6b7280]";

export function Pagination({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (page: number) => void }) {
  if (pageCount <= 1) return null;
  const size = Math.min(5, pageCount);
  const first = Math.max(0, Math.min(page - 2, pageCount - size));
  return (
    <nav aria-label="Pages" className="flex flex-wrap gap-1.5">
      <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)} className={stepClass}>
        Previous
      </button>
      {Array.from({ length: size }, (_, i) => first + i).map((index) => (
        <button
          key={index}
          type="button"
          aria-label={`Page ${index + 1}`}
          aria-current={index === page ? "page" : undefined}
          onClick={() => onChange(index)}
          className={cx("size-11 rounded-sm text-[15px] font-bold", index === page ? "bg-navy text-cream" : "hover:bg-cream")}
        >
          {index + 1}
        </button>
      ))}
      <button type="button" disabled={page >= pageCount - 1} onClick={() => onChange(page + 1)} className={stepClass}>
        Next
      </button>
    </nav>
  );
}

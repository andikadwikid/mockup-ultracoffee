import { cx } from "@/lib/cx";

export function Switch({ isOn, label, onToggle }: { isOn: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={label}
      onClick={onToggle}
      className="flex h-11 items-center rounded-sm"
    >
      <span
        className={cx(
          "flex h-[26px] w-12 items-center rounded-sm border-[1.5px] border-navy p-[3px] transition-colors duration-150",
          isOn ? "bg-navy" : "bg-white",
        )}
      >
        <span
          className={cx(
            "size-[17px] rounded-[2px] transition-transform duration-150",
            isOn ? "translate-x-[22px] bg-orange" : "bg-navy",
          )}
        />
      </span>
    </button>
  );
}

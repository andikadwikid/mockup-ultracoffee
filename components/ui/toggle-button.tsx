import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

/** A choice in a group: navy when chosen, outlined when not. */
export function ToggleButton({
  isOn,
  className,
  ...props
}: ComponentProps<"button"> & { isOn: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={isOn}
      {...props}
      className={cx(
        "min-h-12 rounded-sm border-[1.5px] border-navy px-4 text-[15px] font-bold transition-colors duration-150",
        isOn ? "bg-navy text-cream" : "text-navy hover:bg-cream",
        className,
      )}
    />
  );
}

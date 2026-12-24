import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

const variants = {
  primary: "bg-orange text-navy font-extrabold enabled:hover:bg-navy enabled:hover:text-cream [a&]:hover:bg-navy [a&]:hover:text-cream",
  /** The orange button on a navy panel. */
  primaryOnDark: "bg-orange text-navy font-extrabold hover:bg-cream",
  outline: "border-[1.5px] border-navy font-bold text-navy hover:bg-navy hover:text-cream",
  danger: "bg-danger font-extrabold text-white hover:bg-navy",
  dangerOutline: "border-[1.5px] border-danger font-bold text-danger hover:bg-danger hover:text-white",
  ghost: "font-bold text-navy enabled:hover:bg-navy enabled:hover:text-cream",
};

const sizes = {
  sm: "min-h-11 px-3.5 text-[15px]",
  md: "min-h-[3.25rem] px-5 text-base",
  lg: "min-h-15 px-7 text-[17px]",
};

interface Look {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export function buttonClass({ variant = "outline", size = "md" }: Look = {}, className?: string) {
  return cx(
    "inline-flex items-center justify-center rounded-sm text-center whitespace-nowrap transition-colors duration-150",
    "disabled:border-transparent disabled:bg-disabled disabled:text-muted",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & Look) {
  return <button type="button" {...props} className={buttonClass({ variant, size }, className)} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Look) {
  return <Link {...props} className={buttonClass({ variant, size }, className)} />;
}

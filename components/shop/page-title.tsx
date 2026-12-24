import { cx } from "@/lib/cx";

export function PageTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h1 className={cx("headline -ml-[0.03em] text-[84px] leading-[0.84] tracking-[-0.01em] md:text-[104px] lg:text-[136px]", className)}>
      {children}
    </h1>
  );
}

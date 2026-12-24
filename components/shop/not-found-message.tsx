import { ButtonLink } from "@/components/ui/button";

export function NotFoundMessage() {
  return (
    <div className="shell flex min-h-[70dvh] flex-col items-start justify-center gap-6 py-16">
      <h1 className="headline text-[84px] md:text-[136px]">Page not found</h1>
      <p className="max-w-[44ch] text-lg">This page doesn’t exist, or the coffee is no longer on sale.</p>
      <ButtonLink href="/shop" variant="primary" size="lg">Explore Coffee</ButtonLink>
    </div>
  );
}

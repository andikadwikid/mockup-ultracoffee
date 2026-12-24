import { ButtonLink } from "@/components/ui/button";

export function EmptyCart() {
  return (
    <div className="flex flex-col items-start gap-5 border-t-[1.5px] border-navy pt-10 pb-20">
      <p className="text-xl">Nothing in here yet. Pick an origin and we’ll roast it for you.</p>
      <ButtonLink href="/shop" variant="primary" size="lg">Explore Coffee</ButtonLink>
    </div>
  );
}

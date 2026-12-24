import Link from "next/link";
import { Suspense } from "react";
import { CartLink } from "@/components/shop/cart-link";
import { CurrentDesktopLinks, DesktopLinks, MobileMenu } from "@/components/shop/site-nav";

export function SiteHeader() {
  return (
    <header className="relative border-b border-line-cream bg-cream">
      <div className="shell flex h-16 items-center justify-between gap-6 md:h-18">
        {/* Stand-in for the real logo. Replace the text with the logo file. */}
        <Link href="/" aria-label="ULTRA COFFEE, home" className="wordmark py-2.5 text-[27px]">
          ULTRA COFFEE
        </Link>
        <Suspense fallback={<DesktopLinks pathname={null} />}>
          <CurrentDesktopLinks />
        </Suspense>
        <div className="flex items-center gap-1">
          <CartLink />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

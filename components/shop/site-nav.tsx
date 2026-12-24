"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cx } from "@/lib/cx";

const links = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/#story" },
  { label: "Contact", href: "#contact" },
];

const isCurrent = (href: string, pathname: string | null) =>
  href === "/shop"
    ? pathname === "/shop" || !!pathname?.startsWith("/product/")
    : href === pathname;

export function DesktopLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Main" className="hidden gap-9 md:flex">
      {links.map(({ label, href }) => {
        const current = isCurrent(href, pathname);
        return (
          <Link
            key={label}
            href={href}
            aria-current={current ? "page" : undefined}
            className={cx(
              "flex h-11 items-center border-y-[3px] border-t-transparent text-[15px] font-semibold",
              current ? "border-b-navy" : "border-b-transparent hover:border-b-orange",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function CurrentDesktopLinks() {
  return <DesktopLinks pathname={usePathname()} />;
}

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="Menu"
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        onClick={() => setIsOpen(!isOpen)}
        className="-mr-2.5 flex size-11 items-center justify-center md:hidden"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
          <path d={isOpen ? "m5 5 14 14M19 5 5 19" : "M3 8h18M3 16h18"} />
        </svg>
      </button>
      {isOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile menu"
          className="absolute inset-x-0 top-full z-20 flex flex-col border-b border-line-cream bg-cream px-5 pt-1 pb-5 md:hidden"
        >
          {links.map(({ label, href }) => (
            <Link key={label} href={href} onClick={() => setIsOpen(false)} className="headline py-3 text-[34px]">
              {label}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}

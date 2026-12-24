import Link from "next/link";
import type { ReactNode } from "react";
import { getStoreSettings } from "@/lib/services/settings";

const linkClass = "flex min-h-11 items-center hover:text-orange";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 text-[15px] font-bold text-orange">{title}</h2>
      {children}
    </div>
  );
}

export async function SiteFooter() {
  const { contact, origin } = await getStoreSettings();
  const social = [
    { label: "Instagram", href: contact.instagram },
    { label: "TikTok", href: contact.tiktok },
    { label: "Tokopedia", href: contact.tokopedia },
  ].filter((link) => link.href);

  return (
    <footer id="contact" className="on-dark bg-navy text-cream">
      <div className="shell grid grid-cols-2 gap-x-5 gap-y-8 pt-12 pb-7 md:grid-cols-3 md:gap-10 md:pt-14 lg:grid-cols-[2.2fr_1fr_1fr_1fr] lg:pt-18 lg:pb-10">
        <div className="col-span-full flex flex-col gap-5 lg:col-span-1">
          <p className="wordmark text-[72px] leading-[0.86] tracking-[-0.02em] md:text-[88px]">
            ULTRA
            <br />
            COFFEE
          </p>
          <p className="max-w-[30ch] text-muted-dark">
            Indonesian coffee, roasted and sent across the country.
          </p>
        </div>
        <Column title="Browse">
          <Link href="/" className={linkClass}>Home</Link>
          <Link href="/shop" className={linkClass}>Shop</Link>
          <Link href="/#story" className={linkClass}>About</Link>
          <Link href="/track" className={linkClass}>Track an order</Link>
        </Column>
        <Column title="Contact">
          {contact.whatsapp && <p className="py-2.5">{contact.whatsapp}</p>}
          {contact.email && (
            <a href={`mailto:${contact.email}`} className={`${linkClass} break-all`}>{contact.email}</a>
          )}
          {origin.showOnWebsite && (
            <address className="py-2.5 not-italic">
              {origin.street}, {origin.district}, {origin.city} {origin.postalCode}
            </address>
          )}
        </Column>
        {social.length > 0 && (
          <Column title="Follow">
            {social.map(({ label, href }) => (
              <a key={label} href={href} className={linkClass}>{label}</a>
            ))}
          </Column>
        )}
        <p className="col-span-full border-t border-navy-line pt-6 text-sm text-muted-dark">
          © 2026 ULTRA COFFEE
        </p>
      </div>
    </footer>
  );
}

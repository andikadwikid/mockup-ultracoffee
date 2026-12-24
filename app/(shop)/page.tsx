import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { ButtonLink } from "@/components/ui/button";
import { cx } from "@/lib/cx";
import { formatNumber } from "@/lib/format";
import { getFeaturedProducts, getOrigins } from "@/lib/services/products";
import type { Origin } from "@/lib/types";

const sectionTitle = "headline text-[52px] md:text-[72px] lg:text-[88px]";

export default async function HomePage() {
  const [featured, origins] = await Promise.all([getFeaturedProducts(), getOrigins()]);
  return (
    <>
      <Hero />
      <section className="border-t border-line-cream">
        <div className="shell pt-16 pb-20 lg:pt-22 lg:pb-28">
          <div className="mb-11 flex flex-wrap items-end justify-between gap-5">
            <h2 className={sectionTitle}>Start with these</h2>
            <Link
              href="/shop"
              className="flex min-h-11 items-center font-bold underline decoration-orange decoration-3 underline-offset-6"
            >
              See all coffee
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            {featured.map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Origins origins={origins} />
      <Story />
    </>
  );
}

function Hero() {
  return (
    <section className="shell @container pt-11 pb-20 lg:pb-24">
      {/* Each line fills the page width: 6.65 is the longest line in ems. */}
      <h1 className="headline mb-9 -ml-[0.03em] text-[17.6cqi] leading-[0.84] tracking-[-0.012em] md:text-[min(calc(100cqi/6.65),206px)] md:whitespace-nowrap">
        <span className="block">
          Good <span className="block md:inline">coffee.</span>
        </span>
        <span className="block">
          No <span className="block md:inline">compromise.</span>
        </span>
      </h1>
      <div className="grid gap-7 md:gap-10 lg:grid-cols-[1fr_2fr]">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end lg:flex-col lg:items-start">
          <p className="max-w-[34ch] text-xl text-pretty">
            ULTRA COFFEE roasts single-origin beans from five Indonesian highlands. Pick an origin,
            pick a roast, and we send it whole or ground for the way you brew.
          </p>
          <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row lg:flex-wrap">
            <ButtonLink href="/shop" variant="primary" size="lg">Explore Coffee</ButtonLink>
            <ButtonLink href="#story" size="lg">Discover Our Story</ButtonLink>
          </div>
        </div>
        <Image
          src="/images/hero.webp"
          alt="Three bags of ULTRA COFFEE, Mandailing, Gayo and Toraja, on an orange surface with scattered beans"
          width={1840}
          height={920}
          preload
          sizes="(min-width: 63rem) 60rem, 100vw"
          className="aspect-2/1 w-full rounded-sm bg-orange object-cover"
        />
      </div>
    </section>
  );
}

function Origins({ origins }: { origins: Origin[] }) {
  const highest = Math.max(...origins.map((origin) => origin.altitude.max));
  const sorted = [...origins].sort((a, b) => a.altitude.max - b.altitude.max);
  return (
    <section className="on-dark bg-navy text-cream">
      <div className="shell py-20 lg:py-26">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 className={sectionTitle}>
            Five origins,
            <br />
            by altitude
          </h2>
          <p className="max-w-[40ch] text-[17px] text-muted-dark">
            The higher it grows, the slower the cherry ripens. Bigger blocks mean higher farms, and
            usually a brighter cup.
          </p>
        </div>
        {/* The block size is the altitude: width on a phone, height from md up. */}
        <ul className="flex flex-col gap-2 md:h-[31rem] md:flex-row md:items-end lg:gap-3">
          {sorted.map((origin) => (
            <li
              key={origin.name}
              style={{ "--size": `${(origin.altitude.max / highest) * 100}%` } as React.CSSProperties}
              className="w-(--size) md:h-(--size) md:w-auto md:min-w-0 md:flex-1"
            >
              <Link
                href={`/shop?origin=${origin.name}`}
                className={cx(
                  "flex h-full min-h-28 flex-col justify-between gap-4 rounded-sm p-5 text-navy transition-colors duration-150 hover:bg-orange md:px-3 md:py-3.5 lg:p-5",
                  origin.altitude.max === highest ? "bg-orange" : "bg-cream",
                )}
              >
                <span className="headline text-[40px] md:text-[26px] lg:text-[clamp(32px,3.2vw,46px)]">{origin.name}</span>
                <span className="text-[15px] leading-[1.45]">
                  <strong className="block font-extrabold">
                    {formatNumber(origin.altitude.min)}–{formatNumber(origin.altitude.max)} masl
                  </strong>
                  {origin.summary}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Story() {
  return (
    <section id="story" className="grid scroll-mt-4 bg-white md:grid-cols-2">
      <div className="relative min-h-90 max-md:aspect-square md:min-h-[45rem]">
        <Image
          src="/images/story.webp"
          alt="A cup of black coffee seen from above on an orange surface"
          fill
          sizes="(min-width: 44rem) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex max-w-180 flex-col justify-center gap-7 px-5 py-14 text-[19px] md:p-10 lg:px-10 lg:py-24">
        <h2 className={sectionTitle}>
          One bag.
          <br />
          One origin.
          <br />
          One roast.
        </h2>
        <p className="max-w-[52ch] text-pretty">
          ULTRA COFFEE sells Indonesian coffee the plain way. Each bag holds beans from a single
          origin, and the front says what they are in letters you can read from across the kitchen.
        </p>
        <p className="max-w-[52ch] text-pretty">
          The color tells you the roast before you read a word: cream is light, orange is medium,
          navy is dark. The higher the circle sits on the bag, the higher the farm.
        </p>
      </div>
    </section>
  );
}

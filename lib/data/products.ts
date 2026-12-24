import { origins } from "@/lib/data/origins";
import {
  GRINDS,
  type BrewRecipe,
  type Grind,
  type OriginName,
  type Process,
  type Product,
  type RoastLevel,
  type Variant,
} from "@/lib/types";

const WEIGHTS = [250, 500, 1000] as const;
const PARCEL_GRAMS: Record<number, number> = { 250: 270, 500: 530, 1000: 1040 };

type PerWeight = [w250: number, w500: number, w1000: number];

/** One variant per weight: all grinds share the same bags. */
function byWeight(slug: string, prices: PerWeight, shelf: PerWeight): Variant[] {
  return WEIGHTS.map((weightGrams, i) => ({
    id: `${slug}-${weightGrams}`,
    weightGrams,
    parcelGrams: PARCEL_GRAMS[weightGrams],
    price: prices[i],
    stockOnShelf: shelf[i],
  }));
}

/** One variant per weight and grind: ground coffee is kept ready on the shelf. */
function byWeightAndGrind(
  slug: string,
  prices: PerWeight,
  shelf: Partial<Record<Grind, PerWeight>>,
): Variant[] {
  return Object.entries(shelf).flatMap(([grind, bags]) =>
    byWeight(slug, prices, bags).map((variant) => ({
      ...variant,
      id: `${variant.id}-${grind.toLowerCase().replaceAll(" ", "-")}`,
      grind: grind as Grind,
    })),
  );
}

const recipe = (
  method: string,
  coffeeGrams: number,
  waterMl: number,
  temperatureC: number,
  time: string,
): BrewRecipe => ({ method, coffeeGrams, waterMl, temperatureC, time });

// Darker roasts give up their flavour faster, so the water gets cooler.
const brewingByRoast: Record<RoastLevel, BrewRecipe[]> = {
  Light: [
    recipe("V60", 15, 240, 92, "2:45"),
    recipe("French press", 30, 450, 93, "4:00"),
    recipe("Aeropress", 16, 220, 88, "1:45"),
    recipe("Tubruk", 12, 180, 94, "4:00"),
  ],
  Medium: [
    recipe("V60", 15, 240, 90, "2:40"),
    recipe("French press", 30, 450, 92, "4:00"),
    recipe("Aeropress", 16, 220, 85, "1:40"),
    recipe("Tubruk", 12, 180, 93, "4:00"),
  ],
  Dark: [
    recipe("V60", 15, 225, 87, "2:30"),
    recipe("French press", 30, 450, 90, "4:00"),
    recipe("Aeropress", 16, 220, 82, "1:30"),
    recipe("Tubruk", 12, 180, 92, "3:30"),
  ],
};

interface ProductSeed {
  slug: string;
  name: string;
  origin: OriginName;
  roast: RoastLevel;
  process: Process;
  tastingNotes: string[];
  headline: string;
  description: string[];
  variants: Variant[];
  grinds?: Grind[];
  photo?: string;
  extraImages?: Product["images"];
}

function product(seed: ProductSeed): Product {
  const origin = origins.find((o) => o.name === seed.origin)!;
  const { photo = seed.slug, extraImages, grinds, ...rest } = seed;
  const thousands = (n: number) => `${Math.floor(n / 1000)}.${String(n % 1000).padStart(3, "0")}`;
  return {
    ...rest,
    region: origin.region,
    altitude: `${thousands(origin.altitude.min)}–${thousands(origin.altitude.max)} masl`,
    brewing: brewingByRoast[seed.roast],
    grinds: grinds ?? [...GRINDS],
    isVisible: true,
    images: [
      { src: `/images/pack-${photo}.webp`, alt: `Front of the ${seed.name} bag`, fit: "contain" },
      ...(extraImages ?? []),
      { src: "/images/story.webp", alt: "Cup of black coffee seen from above on an orange surface", fit: "cover" },
    ],
  };
}

export const products: Product[] = [
  product({
    slug: "gayo-natural",
    name: "Gayo Natural",
    origin: "Gayo",
    roast: "Light",
    process: "Natural",
    tastingNotes: ["Strawberry", "cacao nib", "brown sugar"],
    headline: "Dried whole, tastes like fruit",
    description: [
      "The cherries dry in the sun with the fruit still on, so the bean takes on its sweetness. Expect ripe strawberry up front, cacao nib in the middle, and brown sugar as the cup cools.",
      "We keep the roast light so the fruit stays clear. If you usually add milk, try Mandailing or Toraja Kalosi instead.",
    ],
    variants: byWeight("gayo-natural", [118000, 225000, 430000], [9, 31, 18]),
    extraImages: [
      { src: "/images/angle.webp", alt: "Gayo Natural bag at an angle beside an orange cup of coffee", fit: "cover" },
      { src: "/images/beans.webp", alt: "Close-up of light-roasted coffee beans", fit: "cover" },
    ],
  }),
  product({
    slug: "toraja-sapan",
    name: "Toraja Sapan",
    origin: "Toraja",
    roast: "Medium",
    process: "Washed",
    tastingNotes: ["Clove", "stone fruit", "dark chocolate"],
    headline: "Clean first, spice after",
    description: [
      "Washing takes the fruit off before drying, so the cup starts clean. Stone fruit comes first, then clove, then a dark chocolate finish that stays a while.",
      "The medium roast works black or with a little milk. It is the bag to pick when you brew for people with different tastes.",
    ],
    variants: byWeight("toraja-sapan", [112000, 212000, 405000], [46, 9, 14]),
  }),
  product({
    slug: "mandailing-grade-1",
    name: "Mandailing Grade 1",
    origin: "Mandailing",
    roast: "Dark",
    process: "Wet-hulled",
    tastingNotes: ["Dark chocolate", "cedar", "tobacco"],
    headline: "Heavy, dark and low in acid",
    description: [
      "Wet-hulling removes the husk while the bean is still damp. It gives Sumatran coffee its thick body and gentle acidity.",
      "Expect dark chocolate, cedar and a little tobacco. It holds up well to milk, palm sugar and a long steep in a French press.",
    ],
    variants: byWeightAndGrind("mandailing-grade-1", [95000, 180000, 345000], {
      "Whole bean": [38, 24, 16],
      "French press": [22, 15, 12],
      Tubruk: [41, 19, 17],
    }),
    grinds: ["Whole bean", "French press", "Tubruk"],
    photo: "mandailing-g1",
  }),
  product({
    slug: "flores-bajawa",
    name: "Flores Bajawa",
    origin: "Flores",
    roast: "Medium",
    process: "Washed",
    tastingNotes: ["Hazelnut", "cocoa", "orange blossom"],
    headline: "Nutty, round, easy to like",
    description: [
      "Bajawa sits on volcanic soil in the middle of Flores. The coffee tastes of hazelnut and cocoa, with a light floral note when it is hot.",
      "It forgives small mistakes in grind and timing, so it suits a first bag of single-origin coffee.",
    ],
    variants: byWeight("flores-bajawa", [102000, 194000, 372000], [52, 27, 13]),
  }),
  product({
    slug: "kintamani-honey",
    name: "Kintamani Honey",
    origin: "Kintamani",
    roast: "Light",
    process: "Honey",
    tastingNotes: ["Mandarin", "honey", "jasmine"],
    headline: "Citrus with a soft landing",
    description: [
      "Honey is a process, not an ingredient. Some of the sticky fruit stays on the bean while it dries, which softens the bright citrus Kintamani is known for.",
      "Brew it a little cooler if the mandarin feels sharp. Iced, it tastes close to tea.",
    ],
    variants: byWeight("kintamani-honey", [109000, 207000, 398000], [34, 20, 3]),
  }),
  product({
    slug: "toraja-kalosi",
    name: "Toraja Kalosi",
    origin: "Toraja",
    roast: "Dark",
    process: "Wet-hulled",
    tastingNotes: ["Black cherry", "spice", "molasses"],
    headline: "Dark roast that keeps its fruit",
    description: [
      "Kalosi is rich and a little wild. Black cherry sits under the roast, with warm spice and molasses behind it.",
      "Good as espresso and good with milk. For a softer cup, use a French press and stop at four minutes.",
    ],
    variants: byWeight("toraja-kalosi", [105000, 199000, 382000], [40, 22, 15]),
  }),
  product({
    slug: "gayo-washed",
    name: "Gayo Washed",
    origin: "Gayo",
    roast: "Medium",
    process: "Washed",
    tastingNotes: ["Caramel", "lime", "black tea"],
    headline: "The everyday Gayo",
    description: [
      "Same highland as our Gayo Natural, different process. Washing swaps the strawberry for caramel, a squeeze of lime and a finish like black tea.",
      "Balanced enough to drink every morning, and one of our lowest prices per cup.",
    ],
    variants: byWeight("gayo-washed", [98000, 186000, 356000], [61, 33, 20]),
  }),
  product({
    slug: "kintamani-natural",
    name: "Kintamani Natural",
    origin: "Kintamani",
    roast: "Medium",
    process: "Natural",
    tastingNotes: ["Blackberry", "mandarin", "cocoa"],
    headline: "Berries first, citrus second",
    description: [
      "Drying the whole cherry gives this Kintamani a deep blackberry note on top of its usual mandarin. Cocoa rounds it off.",
      "The medium roast keeps it from getting too sharp. Try it as a V60, then try the same recipe over ice.",
    ],
    variants: byWeight("kintamani-natural", [115000, 218000, 418000], [29, 18, 12]),
  }),
  product({
    slug: "flores-manggarai",
    name: "Flores Manggarai",
    origin: "Flores",
    roast: "Dark",
    process: "Natural",
    tastingNotes: ["Walnut", "dark chocolate", "raisin"],
    headline: "Built for milk",
    description: [
      "Manggarai lies in the west of Flores. Roasted dark, it turns to walnut and dark chocolate with a raisin sweetness from the natural process.",
      "It keeps its flavour under milk and sugar, so it is an easy choice for iced coffee at home.",
    ],
    variants: byWeight("flores-manggarai", [99000, 188000, 360000], [10, 25, 14]),
  }),
];

export const FEATURED_SLUGS = [
  "gayo-natural",
  "toraja-sapan",
  "mandailing-grade-1",
  "flores-bajawa",
];

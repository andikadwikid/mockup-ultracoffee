import { variantIdOf, weightOptions } from "@/lib/catalog";
import { brewingByRoast } from "@/lib/data/brewing";
import { formatWeight, parseWeight } from "@/lib/format";
import {
  GRINDS,
  type Grind,
  type Origin,
  type OriginName,
  type Process,
  type Product,
  type ProductImage,
  type RoastLevel,
  type Variant,
} from "@/lib/types";

export interface WeightRow {
  key: number;
  /** As typed: "250 g" or "1 kg". */
  label: string;
  price: number;
  parcelGrams: number;
}

/** What the product form edits. It turns into a Product when it is saved. */
export interface ProductForm {
  name: string;
  origin: OriginName;
  roast: RoastLevel;
  process: Process;
  altitude: string;
  tastingNotes: string;
  description: string;
  images: ProductImage[];
  weights: WeightRow[];
  grinds: Grind[];
  /** True when every grind has its own stock. */
  countsPerGrind: boolean;
  /** Bags on the shelf, by stockKey. */
  stock: Record<string, number>;
  isVisible: boolean;
}

export const emptyProductForm: ProductForm = {
  name: "",
  origin: "Gayo",
  roast: "Medium",
  process: "Washed",
  altitude: "",
  tastingNotes: "",
  description: "",
  images: [],
  weights: [{ key: 1, label: "250 g", price: 0, parcelGrams: 270 }],
  grinds: ["Whole bean"],
  countsPerGrind: false,
  stock: {},
  isVisible: false,
};

export const stockKey = (weightKey: number, grind?: Grind) => (grind ? `${weightKey}|${grind}` : String(weightKey));

export function toProductForm(product: Product): ProductForm {
  const weights = weightOptions(product).map((variant, index) => ({
    key: index + 1,
    label: formatWeight(variant.weightGrams),
    price: variant.price,
    parcelGrams: variant.parcelGrams,
  }));
  const keyOf = (variant: Variant) => {
    const label = formatWeight(variant.weightGrams);
    return stockKey(weights.find((weight) => weight.label === label)!.key, variant.grind);
  };
  return {
    name: product.name,
    origin: product.origin,
    roast: product.roast,
    process: product.process,
    altitude: product.altitude,
    tastingNotes: product.tastingNotes.join(", "),
    description: product.description.join("\n\n"),
    images: product.images,
    weights,
    grinds: product.grinds,
    countsPerGrind: product.variants.some((variant) => variant.grind !== undefined),
    stock: Object.fromEntries(product.variants.map((variant) => [keyOf(variant), variant.stockOnShelf])),
    isVisible: product.isVisible,
  };
}

/** The stock fields to show: one per weight, or one per weight and grind. */
export function stockFields({ weights, grinds, countsPerGrind }: ProductForm) {
  return weights.flatMap(({ key, label }) => {
    const weight = label.trim() || "New weight";
    return countsPerGrind
      ? GRINDS.filter((grind) => grinds.includes(grind)).map((grind) => ({ key: stockKey(key, grind), label: `${weight}, ${grind}` }))
      : [{ key: stockKey(key), label: weight }];
  });
}

export function validateProductForm({ name, weights, grinds }: ProductForm) {
  const grams = weights.map((weight) => parseWeight(weight.label));
  const hasBadWeight = !weights.length || grams.includes(null) || weights.some((weight) => !weight.price || !weight.parcelGrams);
  return {
    name: !name.trim() && "Enter a product name",
    weights: hasBadWeight
      ? "Add at least one weight, such as 250 g or 1 kg. Give each one a price and a parcel weight."
      : new Set(grams).size < grams.length && "Two rows have the same weight. Change or remove one.",
    grinds: !grinds.length && "Turn on at least one grind.",
  };
}

const splitList = (text: string, separator: string | RegExp) =>
  text.split(separator).map((part) => part.trim()).filter(Boolean);

export function slugify(name: string) {
  const slug = name.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug || "product";
}

/** `original` is the product being edited, if there is one. */
export function toProduct(form: ProductForm, slug: string, origins: Origin[], original?: Product): Product {
  const notes = splitList(form.tastingNotes, ",");
  const grinds = GRINDS.filter((grind) => form.grinds.includes(grind));
  const variants = form.weights.flatMap(({ key, label, price, parcelGrams }) => {
    const weightGrams = parseWeight(label) ?? 0;
    const variant = (grind?: Grind): Variant => ({
      id: variantIdOf(slug, weightGrams, grind),
      weightGrams,
      parcelGrams,
      price,
      grind,
      stockOnShelf: form.stock[stockKey(key, grind)] ?? 0,
    });
    return form.countsPerGrind ? grinds.map(variant) : [variant()];
  });
  return {
    slug,
    name: form.name.trim(),
    origin: form.origin,
    region: origins.find((origin) => origin.name === form.origin)?.region ?? form.origin,
    roast: form.roast,
    process: form.process,
    altitude: form.altitude.trim(),
    tastingNotes: notes,
    headline: original?.headline ?? (notes.join(", ") || form.name.trim()),
    description: splitList(form.description, /\n\s*\n/),
    brewing: original?.brewing ?? brewingByRoast[form.roast],
    images: form.images,
    grinds,
    variants,
    isVisible: form.isVisible,
  };
}

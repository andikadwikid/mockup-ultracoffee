export const ROAST_LEVELS = ["Light", "Medium", "Dark"] as const;
export type RoastLevel = (typeof ROAST_LEVELS)[number];

export const PROCESSES = ["Natural", "Washed", "Honey", "Wet-hulled"] as const;
export type Process = (typeof PROCESSES)[number];

export const GRINDS = [
  "Whole bean",
  "V60",
  "French press",
  "Espresso",
  "Tubruk",
] as const;
export type Grind = (typeof GRINDS)[number];

export const ORIGIN_NAMES = [
  "Gayo",
  "Toraja",
  "Kintamani",
  "Flores",
  "Mandailing",
] as const;
export type OriginName = (typeof ORIGIN_NAMES)[number];

export interface Origin {
  name: OriginName;
  region: string;
  /** Metres above sea level. */
  altitude: { min: number; max: number };
  /** One line for the origins section on the homepage. */
  summary: string;
}

export interface ProductImage {
  src: string;
  alt: string;
  /** Bag photos have a transparent background and must not be cropped. */
  fit: "contain" | "cover";
}

export interface Variant {
  id: string;
  weightGrams: number;
  /** Weight of the packed bag. Couriers charge by this. */
  parcelGrams: number;
  /** Whole rupiah. */
  price: number;
  /**
   * Set only when each grind has its own stock. Left out, every grind of this
   * weight shares the same bags because the coffee is ground when it is packed.
   */
  grind?: Grind;
  /** Bags physically in the store room, including bags promised to open orders. */
  stockOnShelf: number;
}

export interface BrewRecipe {
  method: string;
  coffeeGrams: number;
  waterMl: number;
  temperatureC: number;
  time: string;
}

export interface Product {
  slug: string;
  name: string;
  origin: OriginName;
  region: string;
  roast: RoastLevel;
  process: Process;
  altitude: string;
  tastingNotes: string[];
  headline: string;
  description: string[];
  brewing: BrewRecipe[];
  images: ProductImage[];
  grinds: Grind[];
  variants: Variant[];
  isVisible: boolean;
}

export interface CartLine {
  id: string;
  variantId: string;
  productSlug: string;
  productName: string;
  image: string;
  weightGrams: number;
  parcelGrams: number;
  grind: Grind;
  unitPrice: number;
  quantity: number;
}

export const ORDER_STATUSES = [
  "Awaiting payment",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type PaymentStatus = "Unpaid" | "Paid" | "Expired";

export interface Customer {
  name: string;
  whatsapp: string;
  email: string;
}

export interface Address {
  province: string;
  city: string;
  district: string;
  postalCode: string;
  street: string;
}

export interface OrderShipping {
  courier: string;
  service: string;
  eta: string;
  cost: number;
  trackingNumber?: string;
}

export interface Order {
  number: string;
  customer: Customer;
  address: Address;
  lines: CartLine[];
  shipping: OrderShipping;
  paymentMethod?: string;
  status: OrderStatus;
  /** ISO dates. */
  placedAt: string;
  payBefore: string;
  paidAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
}

export interface CourierService {
  name: string;
  eta: string;
  pricePerKg: number;
  isActive: boolean;
}

export interface Courier {
  name: string;
  isActive: boolean;
  /** Same-day couriers need map coordinates for the pickup point. */
  needsCoordinates: boolean;
  services: CourierService[];
}

export interface StoreSettings {
  origin: Address & {
    senderName: string;
    phone: string;
    pickupNote: string;
    coordinates: string;
    showOnWebsite: boolean;
  };
  contact: {
    whatsapp: string;
    email: string;
    instagram: string;
    tiktok: string;
    tokopedia: string;
  };
  couriers: Courier[];
  lowStockLimit: number;
}

/** A stock count changed by hand in the admin. */
export interface StockAdjustment {
  variantId: string;
  change: number;
  at: string;
}

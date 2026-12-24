import { parcelGramsOf, toCartLine } from "@/lib/catalog";
import { products } from "@/lib/data/products";
import { regions } from "@/lib/data/regions";
import { settings } from "@/lib/data/settings";
import { PAYMENT_WINDOW_MS } from "@/lib/orders";
import { shippingCost } from "@/lib/shipping";
import type { Address, CartLine, Grind, Order, OrderStatus } from "@/lib/types";

// 187 dummy orders for December 2026, always generated the same way.
const TOTAL = 187;
const HOUR = 60 * 60 * 1000;

const names = [
  "Rani Prasetyo", "Bagas Wirawan", "Dewi Lestariani", "Kopi Sudut, Bandung",
  "Made Artawan", "Sinta Halim", "Yusuf Ramadhan", "Clara Wijaya",
  "Andre Siregar", "Nadia Putri", "Warung Pagi, Depok", "Fajar Nugroho",
  "Maria Tandi", "Rizky Hakim", "Ayu Kartika", "Hendra Gunawan",
  "Lala Simatupang", "Dimas Arya", "Putu Sekar", "Kantor Lantai 3",
  "Intan Maharani", "Joko Susilo", "Tasya Amelia", "Reno Mahendra",
  "Gina Saputri", "Oscar Tanuwijaya", "Nurul Aini", "Bima Satria",
];

type LineSeed = [slug: string, grams: number, grind: Grind, quantity?: number];

// Orders still waiting to ship are written out by hand, because they decide how
// much stock is reserved. The key is the position, counted from the newest.
const openOrders: Record<number, LineSeed[]> = {
  0: [["gayo-natural", 250, "Whole bean"], ["toraja-sapan", 500, "V60"], ["mandailing-grade-1", 250, "French press"]],
  1: [["gayo-natural", 250, "V60"]],
  2: [["gayo-natural", 250, "Whole bean"], ["toraja-sapan", 250, "Tubruk"]],
  3: [["mandailing-grade-1", 1000, "Whole bean", 2], ["gayo-washed", 1000, "Espresso"], ["kintamani-honey", 1000, "Espresso"], ["toraja-sapan", 500, "Espresso"]],
  6: [["toraja-sapan", 250, "V60"], ["toraja-kalosi", 250, "French press"]],
  7: [["gayo-washed", 250, "Whole bean"]],
  9: [["mandailing-grade-1", 250, "Whole bean"]],
  11: [["gayo-natural", 500, "V60"], ["flores-bajawa", 250, "V60"], ["kintamani-honey", 250, "V60"]],
  13: [["gayo-natural", 250, "Tubruk"], ["mandailing-grade-1", 500, "Tubruk"], ["gayo-washed", 250, "Tubruk"], ["kintamani-natural", 500, "V60"], ["flores-manggarai", 250, "Tubruk"]],
};
const AWAITING_PAYMENT = 1;
const cancelled = new Set([19, 47, 83, 120, 160]);
const timesToday = ["15:42", "15:10", "13:27", "11:55", "10:18", "09:02", "08:51", "08:40", "08:12", "07:35", "07:20", "06:48"];
const timesBefore = ["19:26", "17:20", "15:03", "13:41", "11:18", "10:05", "08:47", "07:32"];
const paymentMethods = ["QRIS", "BCA virtual account", "QRIS", "Mandiri virtual account", "BNI virtual account"];

const addresses: Omit<Address, "street">[] = Object.entries(regions).flatMap(
  ([province, cities]) =>
    Object.entries(cities).flatMap(([city, districts]) =>
      districts.map((district, i) => ({ province, city, district, postalCode: String(12130 + i * 40 + city.length * 100) })),
    ),
);

function toLine([slug, grams, grind, quantity = 1]: LineSeed): CartLine {
  return toCartLine(products.find((p) => p.slug === slug)!, grams, grind, quantity);
}

function generatedLines(index: number): CartLine[] {
  const count = 1 + (index % 5 === 0 ? 2 : index % 2);
  return Array.from({ length: count }, (_, n) => {
    const product = products[(index * 7 + n * 4) % products.length];
    const grams = [250, 250, 500, 250, 1000][(index + n * 3) % 5];
    const grind = product.grinds[(index + n) % product.grinds.length];
    return toCartLine(product, grams, grind, index % 11 === 0 && n === 0 ? 2 : 1);
  });
}

function placedAt(index: number) {
  if (index < timesToday.length) return `2026-12-24T${timesToday[index]}:00+07:00`;
  const older = index - timesToday.length;
  const day = String(23 - Math.floor(older / 8)).padStart(2, "0");
  return `2026-12-${day}T${timesBefore[older % 8]}:00+07:00`;
}

const later = (iso: string, ms: number) =>
  new Date(Date.parse(iso) + ms).toISOString();

let shippedSoFar = 0;

function statusAt(index: number): OrderStatus {
  if (index === AWAITING_PAYMENT) return "Awaiting payment";
  if (index in openOrders) return "Processing";
  if (cancelled.has(index)) return "Cancelled";
  if (shippedSoFar < 31 && (index < 14 || index % 4 !== 3)) {
    shippedSoFar += 1;
    return "Shipped";
  }
  return "Delivered";
}

export const orders: Order[] = Array.from({ length: TOTAL }, (_, index) => {
  const sequence = TOTAL - index;
  const person = index < names.length ? index : (index * 11) % names.length;
  const name = names[person];
  const placed = placedAt(index);
  const day = placed.slice(2, 10).replaceAll("-", "");
  const status = statusAt(index);
  const lines = openOrders[index]?.map(toLine) ?? generatedLines(index);

  const courier = settings.couriers[index % 4];
  const service = courier.services[0];
  const isPaid = status !== "Awaiting payment" && status !== "Cancelled";
  const hasShipped = status === "Shipped" || status === "Delivered";
  const shippedAt = hasShipped ? later(placed, (index < 12 ? 2 : 17) * HOUR) : undefined;

  return {
    number: `UC-${day}-${String(sequence).padStart(4, "0")}`,
    customer: {
      name,
      whatsapp: `0812 0000 ${String(TOTAL - person).padStart(4, "0")}`,
      email: `${name.split(/[ ,]/)[0].toLowerCase()}@example.com`,
    },
    address: { ...addresses[person % addresses.length], street: `Jl. Contoh No. ${18 + person}, RT 04/RW 02` },
    lines,
    shipping: {
      courier: courier.name,
      service: service.name,
      eta: service.eta,
      cost: shippingCost(service, parcelGramsOf(lines)),
      trackingNumber: hasShipped
        ? `${courier.name.replace(/\W/g, "").toUpperCase()}0000${day}${String(sequence).padStart(3, "0")}`
        : undefined,
    },
    paymentMethod: isPaid ? paymentMethods[index % paymentMethods.length] : undefined,
    status,
    placedAt: placed,
    payBefore: later(placed, PAYMENT_WINDOW_MS),
    paidAt: isPaid ? later(placed, 9 * 60 * 1000) : undefined,
    shippedAt,
    deliveredAt: status === "Delivered" && shippedAt ? later(shippedAt, 52 * HOUR) : undefined,
    cancelledAt: status === "Cancelled" ? later(placed, PAYMENT_WINDOW_MS) : undefined,
  };
});

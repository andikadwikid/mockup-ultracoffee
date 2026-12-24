import type { Courier, StoreSettings } from "@/lib/types";

function courier(
  name: string,
  isActive: boolean,
  services: [name: string, eta: string, pricePerKg: number][],
  needsCoordinates = false,
): Courier {
  return {
    name,
    isActive,
    needsCoordinates,
    services: services.map(([service, eta, pricePerKg]) => ({
      name: service,
      eta,
      pricePerKg,
      isActive: true,
    })),
  };
}

const TWO_TO_THREE = "Arrives in 2 to 3 days";
const TOMORROW = "Arrives tomorrow";

export const settings: StoreSettings = {
  origin: {
    senderName: "ULTRA COFFEE",
    phone: "0812 0000 0000",
    province: "DKI Jakarta",
    city: "Jakarta Selatan",
    district: "Tebet",
    postalCode: "12810",
    street: "Jl. Contoh Raya No. 7",
    pickupNote: "",
    coordinates: "",
    showOnWebsite: true,
  },
  contact: {
    whatsapp: "0812 0000 0000",
    email: "hello@example.com",
    instagram: "https://example.com/instagram",
    tiktok: "https://example.com/tiktok",
    tokopedia: "https://example.com/tokopedia",
  },
  // Sample prices. Real ones will come from Biteship.
  couriers: [
    courier("JNE", true, [["REG", TWO_TO_THREE, 18000], ["YES", TOMORROW, 32000]]),
    courier("J&T", true, [["EZ", TWO_TO_THREE, 17000]]),
    courier("SiCepat", true, [["REG", TWO_TO_THREE, 16000], ["BEST", TOMORROW, 29000]]),
    courier("AnterAja", true, [["Regular", "Arrives in 2 to 4 days", 15000], ["Next Day", TOMORROW, 27000]]),
    courier("TIKI", false, [["REG", TWO_TO_THREE, 18000], ["ONS", TOMORROW, 31000]]),
    courier("Ninja Xpress", false, [["Standard", TWO_TO_THREE, 17000]]),
    courier("Pos Indonesia", false, [["Reguler", "Arrives in 3 to 5 days", 14000]]),
    courier("GoSend", false, [["Instant", "Arrives in 3 hours", 35000], ["Same Day", "Arrives today", 25000]], true),
    courier("GrabExpress", false, [["Instant", "Arrives in 3 hours", 35000], ["Same Day", "Arrives today", 25000]], true),
  ],
  lowStockLimit: 10,
};

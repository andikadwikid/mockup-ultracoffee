import { settings } from "@/lib/data/settings";

export async function getStoreSettings() {
  return settings;
}

/** Couriers and services customers can choose at checkout. */
export async function getActiveCouriers() {
  return settings.couriers
    .filter((courier) => courier.isActive)
    .map((courier) => ({
      ...courier,
      services: courier.services.filter((service) => service.isActive),
    }))
    .filter((courier) => courier.services.length > 0);
}

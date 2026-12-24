import type { CourierService } from "@/lib/types";

/** Couriers round up to whole kilos but forgive the first 300 g over. */
export function billableKilos(parcelGrams: number) {
  return Math.max(1, Math.ceil((parcelGrams - 300) / 1000));
}

export function shippingCost(service: CourierService, parcelGrams: number) {
  return service.pricePerKg * billableKilos(parcelGrams);
}

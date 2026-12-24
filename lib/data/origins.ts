import type { Origin } from "@/lib/types";

// Altitudes are typical ranges for each region. Check them with the supplier.
export const origins: Origin[] = [
  { name: "Mandailing", region: "Mandailing, North Sumatra", altitude: { min: 1000, max: 1500 }, summary: "North Sumatra. Dark chocolate, cedar." },
  { name: "Kintamani", region: "Kintamani, Bali", altitude: { min: 1100, max: 1600 }, summary: "Bali. Mandarin, honey." },
  { name: "Flores", region: "Flores, East Nusa Tenggara", altitude: { min: 1200, max: 1700 }, summary: "Bajawa. Hazelnut, cocoa." },
  { name: "Gayo", region: "Gayo, Aceh", altitude: { min: 1200, max: 1750 }, summary: "Aceh. Strawberry, brown sugar." },
  { name: "Toraja", region: "Toraja, South Sulawesi", altitude: { min: 1400, max: 1900 }, summary: "South Sulawesi. Clove, stone fruit." },
];

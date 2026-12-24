import type { BrewRecipe, RoastLevel } from "@/lib/types";

const recipe = (
  method: string,
  coffeeGrams: number,
  waterMl: number,
  temperatureC: number,
  time: string,
): BrewRecipe => ({ method, coffeeGrams, waterMl, temperatureC, time });

// Darker roasts give up their flavour faster, so the water gets cooler.
export const brewingByRoast: Record<RoastLevel, BrewRecipe[]> = {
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

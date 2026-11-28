export const BIKE_TYPES = [
  "Mountain Bike",
  "Road Bike",
  "Gravel Bike",
  "BMX",
] as const;

export type BikeType = (typeof BIKE_TYPES)[number];

export type ServiceMode = "drop_off" | "home_service";
export type PaymentMethod = "cash" | "gcash_bank";

export interface ServiceOption {
  id: string;
  name: string;
  price: number;
  copy?: string;
}

export interface SelectedService {
  id: string;
  name: string;
  price: number;
}

export const HOME_SERVICE_FEE = 150;

export const SERVICE_OPTIONS: readonly ServiceOption[] = [
  { id: "basic-tune-up", name: "Basic Tune-Up", price: 100, copy: "Clean, lubricate, and adjust" },
  { id: "brake-adjustment", name: "Brake Adjustment", price: 50, copy: "Check pads and brake balance" },
  { id: "tire-replacement", name: "Tire Replacement", price: 50, copy: "Install and pressure check" },
  { id: "full-bike-service", name: "Full Bike Service", price: 1000, copy: "Complete inspection and tune-up" },
  { id: "chain-cleaning", name: "Chain Cleaning", price: 50, copy: "Degrease, scrub, and relubricate chain" },
  { id: "gear-adjustment", name: "Gear Adjustment", price: 100, copy: "Derailleur indexing and cable tuning" },
  { id: "wheel-alignment", name: "Wheel Alignment", price: 100, copy: "Rim truing and spoke tension check" },
];

export function normalizeSelectedServices(
  raw: unknown,
  fallbackName: string,
  fallbackPrice: number
): SelectedService[] {
  if (Array.isArray(raw) && raw.length > 0) {
    return raw
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map((item, idx) => ({
        id: String(item.id ?? `service-${idx}`),
        name: String(item.name ?? fallbackName),
        price: Number(item.price ?? 0),
      }));
  }
  return [{ id: "legacy-service", name: fallbackName, price: Number(fallbackPrice) }];
}

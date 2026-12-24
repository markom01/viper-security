/**
 * Booking regions from `site.booking_data`.
 *
 * Slots keep their historical names (`spain`, `italy`) because both sites' CMS
 * configs write them; `switzerland` is the third slot, added when VIPER
 * collapsed to a single Lugano region. Slots are read in REGION_ORDER, so
 * `{location1}` is the first region a site actually fills in and
 * `{location2}` the second. A site that fills one slot gets `{location2}`
 * resolved to an empty string, and every consumer below renders one region.
 */

export const REGION_ORDER = ["spain", "italy", "switzerland"] as const;

export type RegionKey = (typeof REGION_ORDER)[number];

/** Country used for JSON-LD PostalAddress when the region sets no `country`. */
export const REGION_COUNTRY: Record<RegionKey, string> = {
  spain: "ES",
  italy: "IT",
  switzerland: "CH",
};

export interface RegionRoute {
  route: string;
  price?: string;
}

export interface RegionService {
  name: string;
  routes: RegionRoute[];
}

export interface RegionData {
  label?: string;
  short_label?: string;
  region?: string;
  /** ISO 3166-1 alpha-2. Overrides REGION_COUNTRY for this slot. */
  country?: string;
  /** Contact number for this region; falls back to the page phone props. */
  phone?: string;
  services?: RegionService[];
}

export type BookingDataLike =
  | (Partial<Record<RegionKey, RegionData>> & {
      service_fields?: { name: string; form_fields?: unknown[] }[];
    })
  | null
  | undefined;

export interface PresentRegion {
  key: RegionKey;
  data: RegionData;
}

/** Regions a site actually fills in, in canonical order. */
export function bookingRegionList(bd: BookingDataLike): PresentRegion[] {
  if (!bd) return [];
  const out: PresentRegion[] = [];
  for (const key of REGION_ORDER) {
    const data = bd[key];
    if (!data) continue;
    if (!data.label && !data.short_label && !data.services?.length) continue;
    out.push({ key, data });
  }
  return out;
}

/** Country for JSON-LD, honouring an explicit `country` on the region. */
export function regionCountry(key: RegionKey, data?: RegionData): string {
  return data?.country || REGION_COUNTRY[key];
}

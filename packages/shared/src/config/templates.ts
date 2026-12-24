/**
 * Template string resolver for location and site name placeholders.
 *
 * Location placeholders come from booking_data, read in REGION_ORDER so a site
 * that fills one region slot resolves `{location1}` to it and `{location2}` to
 * an empty string:
 *   {location1}      → first region short_label   (e.g. "Lugano")
 *   {location2}      → second region short_label  (e.g. "Milano")
 *   {location1_full} → first region label         (e.g. "Switzerland — Lugano")
 *   {location2_full} → second region label        (e.g. "Northern Italy & Alps — Milano")
 *   {location1_name} → first region region        (e.g. "Ticino")
 *   {location2_name} → second region region       (e.g. "Northern Italy & Alps")
 *
 * Site name:
 *   {site_name}     → siteName parameter   (e.g. "VIPER Security")
 *
 * Vehicle name:
 *   {vehicle}       → vehicleName parameter (e.g. "Mercedes-Benz S-Class")
 */

import {
  bookingRegionList,
  type BookingDataLike,
} from "../lib/booking-regions";

export type BookingData = BookingDataLike;

/** Resolve {placeholder} tokens in `str` from booking_data + name params. */
export function resolveTemplates(
  str: string,
  bd: BookingData,
  siteName?: string,
  vehicleName?: string,
): string {
  if (!str) return "";
  // No placeholder present — skip the replaceAll loop entirely (avoids 8
  // string allocations per field for plain prose).
  if (!str.includes("{")) return str;
  const regions = bookingRegionList(bd);
  const s = regions[0]?.data || {};
  const i = regions[1]?.data || {};
  const map: Record<string, string> = {
    "{location1}": s.short_label || "",
    "{location2}": i.short_label || "",
    "{location1_full}": s.label || "",
    "{location2_full}": i.label || "",
    "{location1_name}": s.region || "",
    "{location2_name}": i.region || "",
    "{site_name}": siteName || "",
    "{vehicle}": vehicleName || "",
  };
  let result = str;
  for (const [key, value] of Object.entries(map)) {
    result = result.replaceAll(key, value);
  }
  return result;
}

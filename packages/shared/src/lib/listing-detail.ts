import type { FleetEntry, FleetVehicleData, PageContent } from "../types";
import { listingAnchorId } from "./listing-anchor";
import { vehicleTitle } from "./vehicle-title";
import { cleanPhone } from "./phone";

/** A listing plus the service page that owns its back link. */
export interface ListingDetailSource {
  vehicle: FleetEntry;
  /** Service route slug (e.g. "auction"); used to build the back link. */
  serviceSlug: string;
}

/** Props shared by every site's per-listing detail page. */
export interface ListingDetailRouteProps {
  vehicle: FleetEntry;
  title: string;
  slug: string;
  backHref: string;
}

/**
 * Static paths for per-listing detail pages. Uses the same title + entry-id
 * anchor as the Fleet/Selling card links so `detailBase` hrefs always resolve.
 */
export function buildListingDetailPaths(sources: ListingDetailSource[]) {
  return sources.map(({ vehicle, serviceSlug }) => {
    const title = vehicleTitle(vehicle.data);
    const slug = listingAnchorId(title, vehicle.id);
    const backHref = `/services/${serviceSlug}/#${slug}`;
    return {
      params: { slug },
      props: { vehicle, title, slug, backHref } satisfies ListingDetailRouteProps,
    };
  });
}

/** Site page content with per-listing SEO overrides merged over site globals. */
export function listingDetailPageContent(
  siteGlobals: PageContent,
  options: {
    vehicle: FleetVehicleData;
    title: string;
    siteName: string;
    defaultThemeColor?: string;
  },
): PageContent {
  const { vehicle: d, title, siteName, defaultThemeColor } = options;
  return {
    ...siteGlobals,
    seo: {
      ...(siteGlobals.seo ?? {}),
      title: `${title} — ${siteName}`,
      description:
        d.description?.trim().slice(0, 155) ||
        `${title} available from ${siteName}.`,
      image:
        d.images?.[0] ??
        (typeof d.image === "string" ? d.image : undefined) ??
        siteGlobals.seo?.image,
      theme_color: siteGlobals.seo?.theme_color ?? defaultThemeColor,
    },
  };
}

/**
 * WhatsApp inquiry link for a listing detail page. Returns undefined when no
 * phone is configured, so callers omit the inquiry button instead of linking
 * to an empty `wa.me/` target.
 */
export function listingWhatsAppHref(options: {
  phone?: string;
  title: string;
  url: string;
  greeting?: string;
}): string | undefined {
  const digits = cleanPhone(options.phone);
  if (!digits) return undefined;
  const greeting = options.greeting ?? "Hello";
  return `https://wa.me/${digits}?text=${encodeURIComponent(
    `${greeting}, I'm interested in ${options.title}: ${options.url}`,
  )}`;
}

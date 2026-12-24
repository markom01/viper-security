// VIPER navigation — home sections plus service + gallery pages.
// A page passes `pageContent.labels`.

import type { NavLink } from "@garage/shared/types";

// ONE source of truth for nav + footer. `buildNav` returns the tree as-is
// (items with `children` render as hover dropdowns in shared Nav.astro);
// `buildFooterNav` flattens the same tree so the two can never drift.
function navTree(labels: Record<string, string>): NavLink[] {
  // CMS saves untouched optional label fields as "". Treat those like an
  // absent override (same rule as resolveLabels) so the defaults render.
  const label = (key: string, fallback: string): string =>
    labels[key] || fallback;

  return [
    {
      label: label("nav.home", "Home"),
      href: "/",
      children: [
        { label: label("nav.stats", "Why VIPER"), href: "/#stats" },
        {
          label: label("nav.membership", "Membership"),
          href: "/#membership",
        },
        {
          label: label("nav.ctaBanner", "First Experience"),
          href: "/#first-experience",
        },
        { label: label("nav.contact", "Contact Us"), href: "/#contact" },
        {
          label: label("nav.bottomCta", "Begin Your Journey"),
          href: "/#begin-your-journey",
        },
      ],
    },
    {
      label: label("nav.services", "Services"),
      href: "/services/armored-vehicles",
      children: [
        {
          label: label("nav.armoredVehicles", "Vehicle Armoring"),
          href: "/services/armored-vehicles",
        },
        {
          label: label("nav.luxuryCarsSale", "Sale of Luxury Cars"),
          href: "/services/luxury-cars-sale",
        },
      ],
    },
    {
      label: label("nav.gallery", "Gallery"),
      href: "/gallery",
    },
    {
      label: label("nav.isiSecurity", "ISI Security"),
      href: "/services/isi-security",
    },
  ];
}

export function buildNav(labels: Record<string, string>): NavLink[] {
  return navTree(labels);
}

// Footer mirror of the nav — one flat list. The shared Footer renders a
// single column with no dropdown support, so the tree above is flattened:
// a plain item stays as-is, "/" keeps itself plus its sections, and any
// other dropdown trigger contributes only its children. Everything comes
// from navTree, never duplicated.
export function buildFooterNav(labels: Record<string, string>): NavLink[] {
  const flat: NavLink[] = [];
  const seen = new Set<string>();
  const push = (link: NavLink): void => {
    if (!seen.has(link.href)) {
      seen.add(link.href);
      flat.push({ label: link.label, href: link.href });
    }
  };
  for (const item of navTree(labels)) {
    if (!item.children) {
      push(item);
      continue;
    }
    if (item.href === "/") push(item);
    item.children.forEach(push);
  }
  return flat;
}

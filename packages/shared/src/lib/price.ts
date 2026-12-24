/**
 * Format a EUR amount for display. CMS edits store plain numbers (e.g. 350),
 * so the euro symbol and thousands separators are added at render time.
 * Existing strings that already include €/commas stay valid (idempotent).
 */
export function formatEuro(value?: string | number): string {
  if (value === undefined || value === null) return "";
  const raw = String(value).trim();
  if (!raw) return "";
  const normalized = raw.replace(/[€\s]/g, "").replace(/,/g, "");
  const amount = Number(normalized);
  if (!Number.isFinite(amount)) return raw;
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `€${formatted}`;
}

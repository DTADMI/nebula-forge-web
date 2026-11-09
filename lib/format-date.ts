/**
 * One way to show a publication date, everywhere (NF-UX-012).
 *
 * WHY THIS EXISTS
 * The blog formatted dates with `new Date(iso).toLocaleDateString(locale, options)`
 * twice, without a time zone. The server rendering the page and the browser
 * reading it therefore disagreed whenever a date fell near midnight: the
 * prerender produced "17 septembre 2026" (build machine in UTC) and the browser
 * produced "16 septembre 2026" (America/Toronto). React reported it as a
 * hydration error on every note (measured in production on 2026-11-09: React
 * error #418 on www.nebulaforge.ca, never on the local build whose machine is in
 * the same zone as the browser).
 *
 * A publication date is a calendar day, not an instant: it is stored as ISO and
 * read in UTC, which makes the rendered text identical on the server and on the
 * client, in every time zone.
 */

const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
};

/** Locale used for display; the site speaks Canadian French and English. */
export type DateLocale = 'fr' | 'en';

/**
 * Format an ISO publication date for display. Invalid input returns an empty
 * string rather than "Invalid Date", which would leak a technical string into a
 * user surface.
 */
export function formatPostDate(iso: string | Date | null | undefined, locale: DateLocale): string {
  if (!iso) return '';
  const date = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(locale === 'fr' ? 'fr-CA' : 'en-CA', DATE_OPTIONS);
}

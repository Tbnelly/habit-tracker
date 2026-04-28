/**
 * Converts a habit name into a stable URL/test-id slug.
 * - lowercase
 * - trim leading/trailing spaces
 * - collapse internal spaces to single hyphen
 * - remove non-alphanumeric characters except hyphens
 */
export function getHabitSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')  // remove non-alphanumeric except spaces and hyphens
    .replace(/\s+/g, '-')           // collapse whitespace to single hyphen
    .replace(/-+/g, '-')            // collapse consecutive hyphens
    .replace(/^-|-$/g, '');         // strip leading/trailing hyphens
}
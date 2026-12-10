/**
 * URL-safe slug generation used for products, categories, and Sheet-driven
 * content. Keeps slugs stable, ASCII-only, and within a sensible length.
 */
export function slugify(input: string, maxLength = 80): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

/**
 * Ensures a slug is unique within a set, appending -2, -3, … when needed.
 * The generated suffix keeps slugs stable for a given input order.
 */
export function uniqueSlug(base: string, taken: Set<string>): string {
  const safeBase = slugify(base) || "item";
  if (!taken.has(safeBase)) {
    taken.add(safeBase);
    return safeBase;
  }

  let counter = 2;
  while (taken.has(`${safeBase}-${counter}`)) {
    counter += 1;
  }
  const next = `${safeBase}-${counter}`;
  taken.add(next);
  return next;
}

export function isValidSlug(value: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 100;
}

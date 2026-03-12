/**
 * Strips SQL LIKE metacharacters (% and _) from user input.
 *
 * SQLite's LIKE operator treats % as "any sequence of characters" and
 * _ as "any single character". If user input is interpolated into a
 * LIKE pattern without escaping, these characters alter query semantics.
 *
 * We strip rather than escape because SQLite LIKE escaping requires an
 * ESCAPE clause that Drizzle's like() helper does not support.
 */
export function escapeLikeInput(input: string): string {
  return input.replace(/%/g, "").replace(/_/g, "");
}

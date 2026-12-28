import { JSON2JSON } from "./JSON2JSON.js";

/**
 * Columnar JSON Reader
 * ----------
 * Public API for parsing NDJSON from string.
 *
 * Supports reading Columnar JSON from string
 *
 * Usage:
 * ```js
 * const data = COLUMNARJSON2JSON.from(raw).load();
 * ```
 */
export class COLUMNARJSON2JSON extends JSON2JSON {
  /**
   * Converts {col: [v1, v2]} to [{col: v1}, {col: v2}].
   * @returns {object[]} One object per row
   * @throws Error if JSON is invalid or not columnar
   */
  load(key) {
    const parsed = super.load();
    const columnar = key === undefined ? parsed : key.split(".").reduce((acc, k) => acc = acc?.[k], parsed);

    if (columnar === null || typeof columnar !== "object" || Array.isArray(columnar))
      throw new Error("Invalid columnar JSON: expected object of arrays");

    const entries = Object.entries(columnar);
    if (entries.length === 0) return [];

    const rowCount = entries[0][1]?.length;
    for (const [name, values] of entries)
      if (!Array.isArray(values) || values.length !== rowCount)
        throw new Error(`Invalid columnar JSON: column "${name}" must be array of length ${rowCount}`);

    return Array.from({ length: rowCount }, (_, i) =>
      Object.fromEntries(entries.map(([name, values]) => [name, values[i]]))
    );
  }
}
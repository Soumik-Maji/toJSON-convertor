import { JSON2JSON } from "./JSON2JSON.js";

/**
 * Newline Delimited JSON Reader
 * ----------
 * Public API for parsing NDJSON from string.
 *
 * Supports reading NDJSON from string
 *
 * Usage:
 * ```js
 * const data = NDJSON2JSON.from(raw).load();
 * ```
 */
export class NDJSON2JSON extends JSON2JSON {
  /**
   * @returns {object[]} One parsed value per non-blank line
   * @throws Error if any line is invalid JSON
   */
  load() {
    return this.data.split("\n").flatMap((line, i) => {
      if (line.trim() === "") return [];
      try {
        return [JSON.parse(line)];
      } catch (e) {
        throw new Error(`Invalid NDJSON at line ${i + 1}: ${e.message}`);
      }
    });
  }
}
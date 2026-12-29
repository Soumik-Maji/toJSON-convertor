import { ParserValidator } from "../ParserValidator.js";

const constructorKey = Symbol("FIXEDWIDTH2JSON");
/**
 * FIXEDWIDTH2JSON
 * --------
 * Public API for parsing JSON from FIXED WIDTH like string.
 *
 * Supports reading from String data type only
 *
 * Features:
 * - Detects headers (default) or generates them if missing
 *
 * Example:
 * ```js
 * const parser = FIXEDWIDTH2JSON.from(str, widths[]);
 * const { data, rejects } = parser.load();
 * const { data, rejects } = parser.hasNoHeader().load();
 * ```
 */
export class FIXEDWIDTH2JSON {

  // updated when file is read
  #data = null;
  #columnWidths = null;
  // set by user
  #hasHeader;
  #skipFirstNLines;

  constructor(passedKey) {
    if (passedKey !== constructorKey)
      throw new Error("Cannot call FIXEDWIDTH2JSON with 'new'. Call static function from().");
    return this;
  }

  //  SETTERS
  #resetConfig() {
    this.#hasHeader = true;  // by default header is present
    this.#skipFirstNLines = 0;
  }

  /**
   * Disable header detection.
   * Instead, auto-generate headers (`c0`, `c1`, …).
   * @returns {FIXEDWIDTH2JSON} this (for chaining)
   */
  hasNoHeader() {
    this.#hasHeader = false;
    return this;
  }

  /**
   * Skip a fixed number of lines before parsing.
   * @note **skipping** is done after **ROW separation**
   * @param {number} value - number of lines to skip (must be >= 0)
   * @returns {FIXEDWIDTH2JSON} this (for chaining)
   */
  setSkipFirstNLines(value) {
    ParserValidator.validateDataType(value, ParserValidator.dataTypes.number);
    ParserValidator.customValidator(value < 0, "Can not skip negative lines");
    this.#skipFirstNLines = value;
    return this;
  }

  // MAIN CODE STARTS HERE
  /**
   * Initializes instance & takes a string for conversion.
   * @param {string} fwStr
   * @param {int[]} colwds
   * @returns {FIXEDWIDTH2JSON} A configured parser instance.
   * @throws Error if input is not a string.
   */
  static from(fwStr, colwds) {
    ParserValidator.validateDataType(fwStr, ParserValidator.dataTypes.string);
    ParserValidator.customValidator(
      !(Array.isArray(colwds) && colwds.length > 0 && colwds.every(c => Number.isInteger(c) && c > 0)),
      "Column Widths has to be an array of >0 integers"
    );
    const tmpObj = new FIXEDWIDTH2JSON(constructorKey);
    tmpObj.#resetConfig();  // initializing the configs for newly created objects
    tmpObj.#data = fwStr;
    tmpObj.#columnWidths = [...colwds];
    return tmpObj;
  }

  #extractHeaderRow(rows) {
    let headerRow = [];
    if (this.#hasHeader) {
      headerRow = this.#splitByWidth(rows[0]) // read first element
        .map(item => {    // check for empty headers & convert to lowercase
          if (item === "") {
            console.warn("Column name is empty. Changed it to 'missing_header'")
            return "missing_header";
          }
          return item
        });

      // handling duplicates in header row [keys of objects]
      const seen = {};
      headerRow.forEach(item => seen[item] = false);
      headerRow.forEach((item, index) => {
        let suffix = 0;
        if (seen.hasOwnProperty(item)) {
          if (seen[item] === true) {
            let newColName = `${item}_${suffix}`;
            while (seen.hasOwnProperty(newColName)) {
              suffix++;
              newColName = `${item}_${suffix}`;
            }
            console.warn(`Column name '${item}' in column-${index + 1} already exists changed it to ${newColName}`);
            headerRow[index] = newColName;
            seen[newColName] = true;
          }
          seen[item] = true;
        }
      });
    }
    else {
      const headerLength = this.#splitByWidth(rows[0]).length;     // count length
      headerRow = Array.from({ length: headerLength }, (_, index) => `c${index}`);    // create array as c0, c1, ...
    }
    return headerRow;
  }

  // NOTE: handles column separator within text qualifiers & escape text qualifiers
  // TOOK FROM CHATGPT. UNDERSTOOD ONLY A LITTLE BIT.
  #splitByWidth(row) {
    let start = 0;
    return this.#columnWidths.map(width => {
      const value = row.slice(start, start + width).trim();
      start += width;
      return value;
    });
  }

  /**
   * Parses the loaded string data into JSON.
   *
   * Behavior:
   * - If headers are enabled, uses first row as keys.
   * - Empty headers become `"missing_header"`.
   * - Duplicate headers are renamed (`header`, `header_0`, …).
   * - If headers are disabled, columns are named `c0`, `c1`, …
   * - Malformed rows (width not matching) are skipped and stored in `rejects`.
   *
   * After parsing, configuration resets to defaults incase another load is required.
   * @returns {{ data: Object[], rejects: string[] }}
   *   - `data`: Array of parsed row objects
   *   - `rejects`: Array of Strings containing skipped malformed rows
   */
  load() {
    let rows = this.#data
      .replace(/^\uFEFF/, "")   // removes BOM only
      .replace(/\r\n|\r/g, '\n')
      .split("\n")
      .slice(this.#skipFirstNLines)
      .filter(row => row.trim() !== "");

    if (rows.length === 0) {
      this.#resetConfig();
      return { rejects: [], data: [] };
    }

    // taking out headers for keys
    const headerRow = this.#extractHeaderRow(rows); // as reference is passed, so .shift() affects here as well; not good way to write but OK for this.
    const totalWidth = this.#columnWidths.reduce((sum, w) => sum + w, 0);

    // remove the first row if header present
    if (this.#hasHeader)
      rows = rows.slice(1);

    // CREATING OBJECT ARRAY USING headerRow AS KEYS
    const result = [];
    let rejects = [];
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (row.length === 0)  // skip if row is empty
        continue;

      const rowElms = this.#splitByWidth(row);
      if (row.trimEnd().length > totalWidth) {
        console.warn(`Row ${i} has extra data beyond total width ${totalWidth}`);
        rejects.push(row);
        continue;
      }
      const objElm = {};
      for (let index = 0; index < headerRow.length; index++)
        objElm[headerRow[index]] = rowElms[index];      // put row elements in respective object keys

      result.push(objElm);
    }

    this.#resetConfig();    // reset configurations for reading csv with different configs

    return {
      rejects,
      data: result
    };
  }
}

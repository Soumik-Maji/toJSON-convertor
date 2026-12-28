import { NDJSON2JSON } from "../../scripts/json/NDJSON2JSON.js";

export async function ndjsontest() {
  try {
    const raw = `
    {"Serial Number":3,"Job Name":"child psychotherapist","Frequency":null,"Status":null}
    {"Serial Number":4,"Job Name":"software engineer","Frequency":"weekly","Status":"in progress"}
    {"Serial Number":null,"Job Name":"chartered loss adjuster","Frequency":"hourly","Status":"in progress"}`;

    console.log("Actual ndjson data");
    console.log(raw);

    const data = NDJSON2JSON.from(raw).load();
    console.table(data);

    const match = `[{"Serial Number":3,"Job Name":"child psychotherapist","Frequency":null,"Status":null},{"Serial Number":4,"Job Name":"software engineer","Frequency":"weekly","Status":"in progress"},{"Serial Number":null,"Job Name":"chartered loss adjuster","Frequency":"hourly","Status":"in progress"}]`;
    if (match === JSON.stringify(data))
      console.log("Match OK");
    else
      console.log("Match Failed");

  } catch (error) { console.error(error); }
}
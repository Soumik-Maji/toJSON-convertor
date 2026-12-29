import { FIXEDWIDTH2JSON } from "../../scripts/csv/FIXEDWIDTH2JSON.js";

export async function fwtest() {
  test1();
  test2();
}

function test1() {
  const testStr = "\uFEFF" + [
    "# junk line to skip\r\n",
    "id   name    id  \r\n",        // duplicate header
    "1    alice   NY  \n",          // exact width
    "2    bob     LA\r",            // trailing padding stripped
    "3    carol\n",                 // last column missing
    "4    dave    SF          \n",  // extra padding only
    "\n",                           // empty
    "                         \n",  // spaces only, longer than width
    "5    erin    TXXXXX\n",        // extra data: reject
    "6    frank   CA     Z\n",      // data after padding: reject
    "     grace   WA  \n",          // blank first column
    "8    mary ann OH  \n",         // space inside value
    "9    ivan    NV  \t"           // trailing tab, end of file
  ].join("");

  const { data, rejects } = FIXEDWIDTH2JSON.from(testStr, [5, 8, 4])
    .setSkipFirstNLines(1)
    .load();

  console.table(data);
  console.log(rejects);
}

function test2() {
  const testStr = "\uFEFF" + [
    "# junk line to skip\r\n",
    "id   name        \r\n",        // MISSING header
    "1    alice   NY  \n",          // exact width
    "2    bob     LA\r",            // trailing padding stripped
    "3    carol\n",                 // last column missing
    "4    dave    SF          \n",  // extra padding only
    "\n",                           // empty
    "                         \n",  // spaces only, longer than width
    "5    erin    TXXX\n",          // MY EDIT TO TEST no reject
    "6    frank   CA Z\n",          // MY EDIT TO TEST no reject
    "     grace   WA  \n",          // blank first column
    "8    mary ann OH  \n",         // space inside value
    "9    ivan    NV  \t"           // trailing tab, end of file
  ].join("");

  const { data, rejects } = FIXEDWIDTH2JSON.from(testStr, [5, 8, 4])
    .setSkipFirstNLines(1)
    .load();

  console.table(data);
  console.log(rejects);
}

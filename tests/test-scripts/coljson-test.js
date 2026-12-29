import { COLUMNARJSON2JSON } from "../../scripts/json/COLUMNARJSON2JSON.js";
import { JSON2JSON } from "../../scripts/json/JSON2JSON.js";

export async function columnarjsontest() {
  // test0();
  matchCheck(test1);
  matchCheck(test2);
  matchCheck(test3);
  matchCheck(test4);
}

function test0() { new COLUMNARJSON2JSON(Symbol("JSON2JSON")); }

function matchCheck(fn) {
  const match = `[{"Serial Number":3,"Job Name":"child psychotherapist","Frequency":null,"Status":null},{"Serial Number":4,"Job Name":"software engineer","Frequency":"weekly","Status":"in progress"},{"Serial Number":null,"Job Name":"chartered loss adjuster","Frequency":"hourly","Status":"in progress"}]`;
  if (match === JSON.stringify(fn()))
    console.log("Match OK");
  else
    console.log("Match Failed");
  console.log();
}

function test1() {
  try {
    const raw = `{"Serial Number":[3,4,null],"Job Name":["child psychotherapist","software engineer","chartered loss adjuster"],"Frequency":[null,"weekly","hourly"],"Status":[null,"in progress","in progress"]}`;
    const data = COLUMNARJSON2JSON.from(raw).load();
    // console.table(data);
    return data;
  } catch (error) { console.error(error); }
}

function test2() {
  try {
    const raw = `{"users":{"Serial Number":[3,4,null],"Job Name":["child psychotherapist","software engineer","chartered loss adjuster"],"Frequency":[null,"weekly","hourly"],"Status":[null,"in progress","in progress"]}}`;
    const data = COLUMNARJSON2JSON.from(raw).load("users");
    // console.table(data);
    return data;
  } catch (error) { console.error(error); }
}

function test3() {
  try {
    const raw = `{"users":{"Serial Number":[3,4,null],"Job Name":["child psychotherapist","software engineer","chartered loss adjuster"],"Frequency":[null,"weekly","hourly"],"Status":[null,"in progress","in progress"]}}`;
    let data = JSON2JSON.from(raw).load();
    data = JSON.stringify(data.users);
    data = COLUMNARJSON2JSON.from(data).load();
    return data;
  } catch (error) { console.error(error); }
}


function test4() {
  try {
    const raw = `{"users": {"list": {"Serial Number": [3,4,null],"Job Name": ["child psychotherapist","software engineer","chartered loss adjuster"],"Frequency": [null,"weekly","hourly"],"Status": [null,"in progress","in progress"]}}}`;
    const data = COLUMNARJSON2JSON.from(raw).load("users.list");
    // console.table(data);
    return data;
  } catch (error) { console.error(error); }
}

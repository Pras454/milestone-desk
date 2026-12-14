// Live lifecycle test for MilestoneDesk backend contract.
// Evidence = small public JSON documents hosted in this repo.
//  dispute 0: all criteria met before deadline   -> release_full
//  dispute 1: core delivered, email missing      -> release_partial
//  dispute 2: nothing delivered past deadline    -> withhold
//  dispute 3: terms only, no delivery evidence   -> inconclusive
//  dispute 4: created then cancelled by creator  -> cancelled
import { client, write } from "./client.mjs";
import { readFileSync } from "fs";
const addr = process.argv[2] || readFileSync("contract-address.txt", "utf8").trim();
const BASE = "https://pras454.github.io/milestone-desk/evidence";
const TERMS = `${BASE}/milestone-terms.json`;
async function readRetry(functionName, args) {
  for (let i = 0; i < 12; i++) {
    try { return await client.readContract({ address: addr, functionName, args }); }
    catch (e) { console.log("read retry", i, String(e.message || e).slice(0, 120)); await new Promise((r) => setTimeout(r, 8000)); }
  }
  throw new Error("read failed after retries: " + functionName);
}
console.log("contract", addr);
console.log("total before", await readRetry("total_disputes", []));
await write(addr, "create_dispute", ["KopiKu online store milestone 2", TERMS, "work_delivered"]);
await write(addr, "create_dispute", ["KopiKu online store milestone 2", TERMS, "partial_delivery"]);
await write(addr, "create_dispute", ["KopiKu online store milestone 2", TERMS, "no_delivery"]);
await write(addr, "create_dispute", ["KopiKu online store milestone 2", TERMS, "quality"]);
await write(addr, "create_dispute", ["KopiKu online store milestone 2", TERMS, "late_delivery"]);
await write(addr, "add_evidence", [0, `${BASE}/delivery-complete.json`]);
await write(addr, "add_evidence", [1, `${BASE}/delivery-partial.json`]);
await write(addr, "add_evidence", [2, `${BASE}/delivery-missing.json`]);
for (const id of [0, 1, 2, 3]) {
  await write(addr, "resolve_dispute", [id]);
  console.log("dispute" + id, await readRetry("get_dispute", [id]));
}
await write(addr, "cancel_dispute", [4]);
console.log("dispute4", await readRetry("get_dispute", [4]));
console.log("total after", await readRetry("total_disputes", []));

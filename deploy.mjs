import { client, account } from "./client.mjs";
import { readFileSync, writeFileSync } from "fs";
console.log("deployer", account.address);
const code = readFileSync("contracts/milestone_dispute_judge.py", "utf8");
const est = await client.estimateTransactionFees();
console.log("fee", est.feeValue?.toString());
const hash = await client.deployContract({ code, args: [], fees: { distribution: est.distribution, feeValue: est.feeValue } });
console.log("deploy tx", hash);
const receipt = await client.waitForTransactionReceipt({ hash, status: "FINALIZED", retries: 90, interval: 5000 });
const text = JSON.stringify(receipt, (k, v) => typeof v === "bigint" ? v.toString() : v);
console.log(text.slice(0, 6000));
writeFileSync("deploy-receipt.json", text);
const addr = receipt?.data?.contract_address || receipt?.contractAddress || receipt?.txDataDecoded?.contractAddress || "";
if (addr) { writeFileSync("contract-address.txt", addr + "\n"); console.log("contract", addr); }

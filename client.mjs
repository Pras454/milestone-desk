import { createClient, createAccount } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { readFileSync } from "fs";

const key = readFileSync(
  process.env.HOME + "/workspace/genlayer/agent-wallet.key",
  "utf8"
).trim();
export const account = createAccount(key.startsWith("0x") ? key : "0x" + key);
export const client = createClient({ chain: studionet, account });

export async function write(address, functionName, args) {
  const est = await client.estimateTransactionFees();
  const hash = await client.writeContract({
    address,
    functionName,
    args,
    fees: { distribution: est.distribution, feeValue: est.feeValue },
  });
  console.log(functionName, "tx", hash);
  await client.waitForTransactionReceipt({
    hash,
    waitUntil: "finalized",
    retries: 90,
    interval: 5000,
  });
  return hash;
}

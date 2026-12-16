import assert from "node:assert";
import {
  isValidStellarAddress, splitBill, paymentUri, shareLink,
  fetchAccount, fetchTransaction,
} from "../lib.js";

const ADDR = "GBRPYHIL2CI3FNQ4BXLFMNDLFJUNPU2HY3ZMFSHONUCEOASW7QC7OX2H";
assert.equal(isValidStellarAddress(ADDR), true);
assert.equal(isValidStellarAddress("GABC"), false);
assert.equal(isValidStellarAddress("S" + "A".repeat(55)), false); // secret key rejected

const s = splitBill(100000, 3, 5000);
assert.equal(s.perPersonIdr, 33334);
assert.equal(s.perPersonXlm, 6.6668);
assert.equal(s.roundingBufferIdr, 2);
assert.throws(() => splitBill(0, 3, 5000));
assert.throws(() => splitBill(1000, 0, 5000));

const uri = paymentUri({ destination: ADDR, amountXlm: 6.6668, memo: "patungan" });
assert.ok(uri.startsWith("web+stellar:pay?"));
assert.ok(uri.includes("amount=6.6668000"));
assert.ok(uri.includes("memo=patungan"));
assert.throws(() => paymentUri({ destination: "bad", amountXlm: 1 }));

const link = shareLink("https://example.github.io/bagibayar/", {
  destination: ADDR, amountXlm: 2, memo: "kopi", label: "Andi",
});
assert.ok(link.includes("to=" + ADDR) && link.includes("label=Andi"));

// Horizon parsing with a stub fetch (no network in tests)
const stub = (body, status = 200) => async () => ({
  status, ok: status < 300, json: async () => body,
});
const acc = await fetchAccount(ADDR, stub({
  account_id: ADDR, sequence: "123", subentry_count: 0,
  balances: [{ asset_type: "native", balance: "9999.9999900" }],
}));
assert.equal(acc.exists, true);
assert.equal(acc.xlmBalance, "9999.9999900");
const missing = await fetchAccount(ADDR, stub({}, 404));
assert.equal(missing.exists, false);

const HASH = "a".repeat(64);
const tx = await fetchTransaction(HASH, stub({
  hash: HASH, successful: true, ledger: 42,
  created_at: "2026-12-16T00:00:00Z", source_account: ADDR,
  fee_charged: "100", memo: "patungan",
}));
assert.equal(tx.successful, true);
assert.equal(tx.ledger, 42);
await assert.rejects(() => fetchTransaction("xyz", stub({})));

console.log("All BagiBayar tests passed.");

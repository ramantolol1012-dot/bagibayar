// BagiBayar core logic — pure functions, testable in Node and the browser.
export function isValidStellarAddress(addr) {
  return typeof addr === "string" && /^G[A-Z2-7]{55}$/.test(addr.trim());
}

export function splitBill(totalIdr, people, idrPerXlm) {
  if (!(totalIdr > 0)) throw new Error("totalIdr must be > 0");
  if (!Number.isInteger(people) || people < 1 || people > 1000)
    throw new Error("people must be an integer 1..1000");
  if (!(idrPerXlm > 0)) throw new Error("idrPerXlm must be > 0");
  const perPersonIdr = Math.ceil(totalIdr / people);
  const perPersonXlm = perPersonIdr / idrPerXlm;
  return {
    totalIdr,
    people,
    idrPerXlm,
    perPersonIdr,
    perPersonXlm: Number(perPersonXlm.toFixed(7)),
    collectedIdr: perPersonIdr * people,
    roundingBufferIdr: perPersonIdr * people - totalIdr,
  };
}

// SEP-0007 style payment request URI (web+stellar:pay)
export function paymentUri({ destination, amountXlm, memo }) {
  if (!isValidStellarAddress(destination))
    throw new Error("destination is not a valid Stellar public key");
  if (!(amountXlm > 0)) throw new Error("amountXlm must be > 0");
  const params = new URLSearchParams({
    destination: destination.trim(),
    amount: Number(amountXlm).toFixed(7),
  });
  if (memo) {
    params.set("memo", String(memo).slice(0, 28));
    params.set("memo_type", "MEMO_TEXT");
  }
  return `web+stellar:pay?${params.toString()}`;
}

export function shareLink(baseUrl, { destination, amountXlm, memo, label }) {
  const u = new URL(baseUrl);
  u.searchParams.set("to", destination.trim());
  u.searchParams.set("amount", Number(amountXlm).toFixed(7));
  if (memo) u.searchParams.set("memo", String(memo).slice(0, 28));
  if (label) u.searchParams.set("label", String(label).slice(0, 60));
  return u.toString();
}

export const HORIZON_TESTNET = "https://horizon-testnet.stellar.org";

export async function fetchAccount(address, fetchFn = fetch) {
  if (!isValidStellarAddress(address)) throw new Error("invalid address");
  const res = await fetchFn(`${HORIZON_TESTNET}/accounts/${address.trim()}`);
  if (res.status === 404) return { exists: false, address: address.trim() };
  if (!res.ok) throw new Error(`Horizon error ${res.status}`);
  const data = await res.json();
  const native = (data.balances || []).find((b) => b.asset_type === "native");
  return {
    exists: true,
    address: data.account_id,
    sequence: data.sequence,
    xlmBalance: native ? native.balance : "0",
    subentryCount: data.subentry_count,
  };
}

export async function fetchTransaction(hash, fetchFn = fetch) {
  if (!/^[0-9a-fA-F]{64}$/.test(hash || "")) throw new Error("invalid tx hash");
  const res = await fetchFn(`${HORIZON_TESTNET}/transactions/${hash}`);
  if (res.status === 404) return { exists: false, hash };
  if (!res.ok) throw new Error(`Horizon error ${res.status}`);
  const data = await res.json();
  return {
    exists: true,
    hash: data.hash,
    successful: data.successful,
    ledger: data.ledger,
    createdAt: data.created_at,
    sourceAccount: data.source_account,
    feeCharged: data.fee_charged,
    memo: data.memo || null,
  };
}

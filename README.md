# BagiBayar — Split Bills & Payment Links on Stellar

BagiBayar helps Indonesian micro-merchants, workshops, and communities split a
bill in rupiah and collect each share as a Stellar payment. It turns
"Rp150.000 patungan berempat" into a per-person amount, a SEP-0007 payment
URI (`web+stellar:pay`), and a shareable link — then lets anyone verify the
receiving account and the payment transaction on Horizon.

Built for **Stellar Hacks: Full Orbit** (December 2026). Runs on **Stellar
Testnet**; no real funds, and the app never asks for or stores secret keys.

## Who it is for

- Small workshops, food stalls, and community groups in Indonesia that split
  shared costs (parts, meals, transport) and want a verifiable payment trail.
- Anyone who wants a simple, no-custody Stellar payment link with a memo.

## What it does

1. **Split a bill** — total in IDR, number of people, and a manual IDR/XLM
   reference rate produce the per-person IDR and XLM amounts (rounding buffer
   shown explicitly).
2. **Payment link** — generates a SEP-0007 `web+stellar:pay` URI with
   destination, amount, and memo, plus a shareable BagiBayar link that
   pre-fills the recipient.
3. **Verify on Horizon** — look up any account's testnet XLM balance and
   verify any transaction hash (success, ledger, fee, memo) directly against
   `horizon-testnet.stellar.org`.

## How to run

No build step, no dependencies for the web app:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Run the unit tests (Node 18+):

```bash
node test/lib.test.mjs
```

Run the live testnet demo (creates two ephemeral testnet accounts, funds them
via Friendbot, sends a 7.5 XLM split-bill payment with memo
"patungan bengkel"; secret keys exist only in memory and are never printed):

```bash
pip install stellar-sdk requests
python3 demo_testnet.py
```

## On-chain proof (Stellar Testnet)

A real payment produced by `demo_testnet.py`:

- Tx hash: `6187f48236384bcfd42b7caf79217ea0e88083a8018c0ffdd29b369efd3427c5`
- Ledger: `6273770`, successful: `true`
- Payer: `GDOKT5BJHMEVJ4GZVFL5EQJG6FMHJDHFINXPSE7BW3KVJU3ZPPFACIJ3`
- Merchant: `GCUPMRRSPTVTSRMCJBZVDP2D5AQ5SUIAAVCN667URO7XA5WD2BVLIKNF`
- Amount: 7.5000000 XLM (testnet), memo: `patungan bengkel`
- Verify: https://horizon-testnet.stellar.org/transactions/6187f48236384bcfd42b7caf79217ea0e88083a8018c0ffdd29b369efd3427c5

## Tech

- Vanilla HTML/JS (`index.html`, `lib.js`) — pure, unit-tested core logic.
- Horizon Testnet REST API for account/transaction verification.
- SEP-0007 payment URIs; Python `stellar-sdk` for the testnet demo.

## Honest limitations

- The IDR/XLM rate is entered manually (no price oracle yet).
- Testnet only in this hackathon build; mainnet would need wallet-connect
  integration and rate sourcing.
- No custody, no secret-key handling anywhere in the app by design.

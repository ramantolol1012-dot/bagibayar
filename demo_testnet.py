"""BagiBayar testnet demo: creates two ephemeral Stellar TESTNET accounts,
funds them via Friendbot, and sends a split-bill payment with a memo.
Secret keys are generated in memory only and never printed or saved.
Testnet XLM has no monetary value.
"""
import json
import requests
from stellar_sdk import Asset, Keypair, Network, Server, TransactionBuilder
from stellar_sdk.client.requests_client import RequestsClient

HORIZON = "https://horizon-testnet.stellar.org"
server = Server(HORIZON, client=RequestsClient(request_timeout=30, post_timeout=90))

payer = Keypair.random()
merchant = Keypair.random()
for kp in (payer, merchant):
    r = requests.get(f"https://friendbot.stellar.org/?addr={kp.public_key}", timeout=30)
    r.raise_for_status()

account = server.load_account(payer.public_key)
tx = (
    TransactionBuilder(account, Network.TESTNET_NETWORK_PASSPHRASE, base_fee=100)
    .append_payment_op(destination=merchant.public_key, asset=Asset.native(), amount="7.5000000")
    .add_text_memo("patungan bengkel")
    .set_timeout(60)
    .build()
)
tx.sign(payer)
print("pending_tx_hash:", tx.hash().hex(), "payer:", payer.public_key,
      "merchant:", merchant.public_key, flush=True)
resp = server.submit_transaction(tx)
print(json.dumps({
    "network": "stellar-testnet",
    "payer": payer.public_key,
    "merchant": merchant.public_key,
    "amount_xlm": "7.5000000",
    "memo": "patungan bengkel",
    "tx_hash": resp["hash"],
    "ledger": resp["ledger"],
    "successful": resp["successful"],
}, indent=2))

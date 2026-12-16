import { test } from "node:test";
import assert from "node:assert/strict";
import { walletGuard } from "./wallet-guards.js";

const base = { action: "buy", stake: 10, inFlight: false };

test("in-flight market blocks before any wallet check", () => {
  const msg = walletGuard({ ...base, inFlight: true, walletState: null });
  assert.equal(msg,
    "A transaction is already in flight for this market. Please wait for confirmation.");
});

test("missing address asks to connect a funded wallet", () => {
  for (const walletState of [null, undefined, {}, { balance: 50 }]) {
    assert.equal(walletGuard({ ...base, walletState }),
      "Connect a funded Freighter Testnet wallet first.");
  }
});

test("zero balance asks to fund the wallet", () => {
  const msg = walletGuard({ ...base,
    walletState: { address: "GABC", balance: 0 } });
  assert.equal(msg, "Fund your Testnet wallet before placing a position.");
});

test("balance equal to stake leaves nothing for reserves", () => {
  const msg = walletGuard({ ...base,
    walletState: { address: "GABC", balance: 10 } });
  assert.equal(msg,
    "Leave at least 1 test XLM available for account reserves and fees.");
});

test("balance just above stake but under stake + 1 still blocks", () => {
  const msg = walletGuard({ ...base,
    walletState: { address: "GABC", balance: 10.5 } });
  assert.equal(msg,
    "Leave at least 1 test XLM available for account reserves and fees.");
});

test("balance of stake + 1 exactly passes", () => {
  const msg = walletGuard({ ...base,
    walletState: { address: "GABC", balance: 11 } });
  assert.equal(msg, null);
});

test("sell skips the balance guards", () => {
  const msg = walletGuard({ ...base, action: "sell",
    walletState: { address: "GABC", balance: 0 } });
  assert.equal(msg, null);
});

// Guards del submit de orden, extraídos de script.js para poder
// testearlos con node --test sin navegador. Devuelve el mensaje de
// aviso exacto o null si la orden puede seguir.
export function walletGuard({ action, stake, walletState, inFlight }) {
  if (inFlight) {
    return "A transaction is already in flight for this market. Please wait for confirmation.";
  }
  if (!walletState?.address) {
    return "Connect a funded Freighter Testnet wallet first.";
  }
  if (action === "buy" && walletState.balance === 0) {
    return "Fund your Testnet wallet before placing a position.";
  }
  if (action === "buy" && Number.isFinite(walletState.balance)
      && stake + 1 > walletState.balance) {
    return "Leave at least 1 test XLM available for account reserves and fees.";
  }
  return null;
}

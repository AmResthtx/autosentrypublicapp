/* X-ray 7.3 store: unlocks the truck builder after a Stripe payment.
   Fill in PAY_LINK with the Stripe Payment Link. In Stripe, set the link's
   "After the payment" to redirect to this page's address + ?paid={CHECKOUT_SESSION_ID}
   Leave VERIFY_URL empty for the simple lock, or set it to the Cloudflare Worker
   address (worker.js) for the checked lock. */
const PAY_LINK = 'https://buy.stripe.com/dRm8wPeLN78JeFWbqvf7i02';
const VERIFY_URL = '';
const KEY = 'x73paid';
const say = t => { const e = document.getElementById('say'); if (e) e.textContent = t; };
const unlock = quiet => { try { localStorage.setItem(KEY, '1') } catch (e) {} ; window.xrayUnlock?.(quiet) };
window.XrayStore = {
  buy() {
    if (!PAY_LINK) return say('The store isn\'t hooked up yet.');
    location.href = PAY_LINK;
  }
};
(async () => {
  let saved = false;
  try { saved = localStorage.getItem(KEY) === '1' } catch (e) {}
  if (saved) return unlock(true);
  const u = new URL(location.href), id = u.searchParams.get('paid');
  if (!id) return;
  u.searchParams.delete('paid');
  history.replaceState(null, '', u.pathname + u.search + u.hash);
  if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(id)) return say('That payment link didn\'t look right. Tap Build to try again.');
  if (!VERIFY_URL) return unlock(false);
  say('Checking your payment…');
  try {
    const r = await fetch(VERIFY_URL + '?session_id=' + encodeURIComponent(id));
    const j = await r.json();
    if (j.paid) { unlock(false); say('Paid. The builder is yours.'); }
    else say('Stripe hasn\'t marked that payment as paid. If you were charged, send us your receipt.');
  } catch (e) { say('Couldn\'t check the payment just now. Reload the page to try again.'); }
})();

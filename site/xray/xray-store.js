/* AutoSentry X-ray 7.3 store: the whole X-ray unlocks after a one-time Stripe payment.
   Stripe sends buyers back to this page with ?paid={CHECKOUT_SESSION_ID}.
   Leave VERIFY_URL empty for the simple lock, or set it to the Cloudflare Worker
   address (worker.js) for the checked lock. */
const PAY_LINK = 'https://buy.stripe.com/dRm8wPeLN78JeFWbqvf7i02';
const VERIFY_URL = 'https://autosentry-xray-check.huntersdecoy.workers.dev/';
const KEY = 'x73paid';
const say = t => { for (const i of ['say', 'xpwmsg']) { const e = document.getElementById(i); if (e) e.textContent = t; } };
const saved = () => { try { return localStorage.getItem(KEY) === '1' } catch (e) { return false } };
const css = `#xpw{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:16px;background:#0c1e22cc;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow:auto}
#xpw .c{max-width:440px;width:100%;background:#0c1e22;border:1px solid #2f5058;border-radius:16px;padding:22px 20px;color:#f3f1ea;font:16px/1.45 Barlow,Roboto,system-ui,sans-serif;box-shadow:0 12px 40px #0008}
#xpw .t{color:#6fdc9a;font-size:13px;letter-spacing:.08em;text-transform:uppercase;margin:0}
#xpw h2{font:600 30px/1.1 "Barlow Condensed",Roboto,sans-serif;margin:6px 0 6px}
#xpw p{margin:0 0 10px}#xpw ul{margin:4px 0 16px;padding-left:20px}#xpw li+li{margin-top:6px}
#xpw a.b{display:grid;place-items:center;min-height:54px;border-radius:12px;background:#6fdc9a;color:#0c1e22;font-weight:700;font-size:19px;text-decoration:none}
#xpw .m{color:#ffd84a;font-weight:600}#xpw .m:empty{display:none}#xpw .s{color:#a9bfc2;font-size:13px;text-align:center;margin:10px 0 0}#xpw .s a{color:#a9bfc2}`;
function wall() {
  if (document.getElementById('xpw')) return;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const d = document.createElement('div'); d.id = 'xpw'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'xpwh');
  d.innerHTML = `<div class="c"><p class="t">Part of AutoSentry</p><h2 id="xpwh">See inside a running 7.3 Power Stroke</h2>
<p>Pull a part, turn the key, and watch what the engine does. Unplug the cam sensor and it cranks with RPM stuck at 0. Take out the HPOP and ICP never builds.</p>
<ul><li>Break, unplug or wear out parts, from injectors to the HPOP</li><li>Set the weather, block heater and batteries, then try a cold start</li><li>Noise finder, and yes, you can throw a rod</li><li>Truck builder and dyno: build your truck and your dream truck, swap the tune, injectors and turbo, and compare</li></ul>
<p class="m" id="xpwmsg" aria-live="polite"></p><a class="b" id="xpwbuy" href="${PAY_LINK}">Unlock everything, $10 once</a>
<p class="s">No account. Unlocks on the device you pay from. <a href="../">Back to AutoSentry</a></p></div>`;
  document.body.appendChild(d);
}
const open = () => { document.getElementById('xpw')?.remove(); window.xrayUnlock?.(true) };
const unlock = () => { try { localStorage.setItem(KEY, '1') } catch (e) {} ; open() };
window.XrayStore = { buy() { location.href = PAY_LINK } };
(async () => {
  if (saved()) return open();
  const u = new URL(location.href), id = u.searchParams.get('paid');
  if (!id) return wall();
  u.searchParams.delete('paid');
  history.replaceState(null, '', u.pathname + u.search + u.hash);
  if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(id)) return wall();
  if (!VERIFY_URL) { unlock(); return say('Paid. Everything is unlocked. Thanks!'); }
  wall(); say('Checking your payment…');
  try {
    const j = await (await fetch(VERIFY_URL + '?session_id=' + encodeURIComponent(id))).json();
    /* not_set_up: the checker has no Stripe key yet, so it can't say no. Fall back to the plain unlock until it does. */
    if (j.paid || j.why === 'not_set_up') { unlock(); say('Paid. Everything is unlocked. Thanks!'); }
    else if (j.why === 'old') say('That payment link has expired here. If you paid, send us your Stripe receipt and we\'ll sort it out.');
    else say('Stripe hasn\'t marked that payment as paid. If you were charged, send us your Stripe receipt.');
  } catch (e) { say('Couldn\'t check the payment just now. Reload the page to try again.'); }
})();

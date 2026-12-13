(() => {
  const el = id => document.getElementById(id);
  const upi = SUPPORT.upiId.trim();
  const amount = () => Math.max(1, Math.round(+el('amount').value) || 1);
  const update = () => {
    el('upiPay').href = 'upi://pay?' + new URLSearchParams({ pa: upi, pn: 'Piyush', am: amount(), cu: 'INR' }).toString().replace(/\+/g, '%20');
  };
  el('upi').hidden = !upi;
  el('copyUpi').textContent = 'Copy UPI ID: ' + upi;
  el('copyUpi').onclick = async () => {
    try { await navigator.clipboard.writeText(upi); el('copyUpi').textContent = 'Copied: ' + upi; }
    catch (e) { el('copyUpi').textContent = upi; }
  };
  el('qr').onerror = () => { el('qr').hidden = true; };
  if (el('qr').complete && !el('qr').naturalWidth) el('qr').hidden = true;
  el('amount').oninput = update;
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { el('amount').value = b.dataset.a; update(); });
  let any = !!upi;
  for (const [id, url] of [['india', SUPPORT.indiaLink], ['world', SUPPORT.worldLink]]) {
    if (url.startsWith('https://')) { el(id).href = url; el(id).hidden = false; any = true; }
  }
  el('none').hidden = any;
  el('support').onclick = () => el('tip').showModal();
  el('close').onclick = () => el('tip').close();
  update();
})();
// GitHub Pages cannot send anti-framing headers, so hide the app if another site embeds it
if (window.top !== window.self) document.body.hidden = true;

(() => {
  const el = id => document.getElementById(id);
  // Wired first, so the panel still opens if config.js has a mistake
  el('support').onclick = () => el('tip').showModal();
  el('close').onclick = () => el('tip').close();
  const cfg = typeof SUPPORT === 'object' ? SUPPORT : {};
  // Encoding only stops simple scrapers; anyone who inspects the site can still decode it
  let upi = '';
  try { upi = atob((cfg.upiCode || '').trim()); } catch (e) {}
  const [name, bank] = upi.split('@');
  const masked = name.slice(0, 2) + '••••' + (bank ? '@' + bank : '');
  const amount = () => Math.max(1, Math.round(+el('amount').value) || 1);
  el('upi').hidden = !upi;
  el('upiPay').onclick = () => {
    location.href = 'upi://pay?' + new URLSearchParams({ pa: upi, pn: 'Piyush', am: amount(), cu: 'INR' }).toString().replace(/\+/g, '%20');
  };
  el('copyUpi').textContent = 'Copy UPI ID (' + masked + ')';
  el('copyUpi').onclick = async () => {
    try { await navigator.clipboard.writeText(upi); el('copyUpi').textContent = 'Copied (' + masked + ')'; }
    catch (e) { el('copyUpi').textContent = upi; }
  };
  el('showQr').onclick = () => {
    el('qr').onerror = () => { el('qr').hidden = true; el('showQr').textContent = 'QR code not available'; };
    el('qr').src = el('qr').dataset.src;
    el('qr').hidden = false;
  };
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { el('amount').value = b.dataset.a; });
  let any = !!upi;
  for (const [id, url] of [['india', cfg.indiaLink || ''], ['world', cfg.worldLink || '']]) {
    if (url.startsWith('https://')) { el(id).href = url; el(id).hidden = false; any = true; }
  }
  el('none').hidden = any;
})();
// GitHub Pages cannot send anti-framing headers, so hide the app if another site embeds it
if (window.top !== window.self) document.body.hidden = true;

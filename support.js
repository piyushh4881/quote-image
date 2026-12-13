(() => {
  const el = id => document.getElementById(id);
  // Wired first, so the panel still opens if config.js has a mistake
  el('support').onclick = () => el('tip').showModal();
  el('close').onclick = () => el('tip').close();
  // Two taps to reset. Removes only this app's keys, then reloads a clean page
  el('reset').onclick = () => {
    const b = el('reset');
    if (b.textContent !== 'Tap to confirm') {
      b.textContent = 'Tap to confirm';
      setTimeout(() => { b.textContent = 'Reset'; }, 3000);
      return;
    }
    try { localStorage.removeItem('quotes'); localStorage.removeItem('author'); } catch (e) {}
    document.querySelectorAll('input, textarea, select').forEach(f => {
      if (f.type === 'file') f.value = '';
      else if (f.tagName === 'SELECT') f.selectedIndex = [...f.options].findIndex(o => o.defaultSelected || o.value === 'minimal' || o.value === '1350');
      else f.value = f.defaultValue;
    });
    location.reload();
  };
  const cfg = typeof SUPPORT === 'object' ? SUPPORT : {};
  // Encoding only stops simple scrapers; anyone who inspects the site can still decode it
  let upi = '';
  try { upi = atob((cfg.upiCode || '').trim()); } catch (e) {}
  const [name, bank] = upi.split('@');
  const masked = name.slice(0, 2) + '••••' + (bank ? '@' + bank : '');
  const amount = () => Math.max(1, Math.round(+el('amount').value) || 1);
  const mark = () => document.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === amount()));
  mark();
  el('upi').hidden = !upi;
  const link = base => base + '?' + new URLSearchParams({ pa: upi, pn: 'Piyush', am: amount(), cu: 'INR' }).toString().replace(/\+/g, '%20');
  // App buttons only on phones and tablets; computers use the QR code
  el('apps').hidden = !matchMedia('(pointer: coarse)').matches;
  document.querySelectorAll('[data-app]').forEach(b => b.onclick = () => { location.href = link(b.dataset.app); });
  el('copyUpi').textContent = 'Copy UPI ID (' + masked + ')';
  el('copyUpi').onclick = async () => {
    try { await navigator.clipboard.writeText(upi); el('copyUpi').textContent = 'Copied (' + masked + ')'; }
    catch (e) { el('copyUpi').textContent = upi; }
  };
  const drawQr = () => {
    if (typeof qrcode !== 'function') { el('qrNote').textContent = 'qrcode.js is missing. Upload it next to index.html.'; return; }
    const code = qrcode(0, 'M');
    code.addData(link('upi://pay'));
    code.make();
    el('qr').src = code.createDataURL(6, 24);
    el('qr').hidden = false;
    el('qrNote').textContent = 'Scan with any UPI app to pay ₹' + amount();
    el('qr').scrollIntoView({ block: 'nearest' });
  };
  el('showQr').onclick = drawQr;
  const changed = () => { mark(); if (!el('qr').hidden) drawQr(); };
  el('amount').oninput = changed;
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { el('amount').value = b.dataset.a; changed(); });
  let any = !!upi;
  for (const [id, url] of [['india', cfg.indiaLink || ''], ['world', cfg.worldLink || '']]) {
    if (url.startsWith('https://')) { el(id).href = url; el(id).hidden = false; any = true; }
  }
  el('none').hidden = any;
})();
// GitHub Pages cannot send anti-framing headers, so hide the app if another site embeds it
if (window.top !== window.self) document.body.hidden = true;

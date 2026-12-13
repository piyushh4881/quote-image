// Visitor stats through GoatCounter. Does nothing until statsCode is set in config.js
(() => {
  const code = typeof SUPPORT === 'object' ? (SUPPORT.statsCode || '').trim() : '';
  if (!/^[a-z0-9-]+$/i.test(code)) return;
  const site = 'https://' + code + '.goatcounter.com';
  const tag = document.createElement('script');
  tag.src = 'https://gc.zgo.at/count.js';
  tag.async = true;
  tag.dataset.goatcounter = site + '/count';
  document.head.append(tag);

  // Count which actions are used. Quote text and images are never sent
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const name = { add: 'add-card', dl: 'download-preview', all: 'download-all', support: 'open-support' }[b.id]
      || { 'Download PNG': 'download-card', 'Copy and open Substack': 'copy-for-substack' }[b.textContent];
    if (name && window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, event: true });
  }, true);

  // Public total in the footer; stays hidden if the counter is switched off
  const out = document.getElementById('hits');
  if (out) fetch(site + '/counter/TOTAL.json')
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(d => { out.textContent = d.count + ' visits'; })
    .catch(() => {});
})();

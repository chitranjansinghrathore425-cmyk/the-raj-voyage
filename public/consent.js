(() => {
  const KEY = 'rv-consent-2026-12-28';
  const box = document.getElementById('consent');
  const message = document.getElementById('consent-message');
  let agreed = false;
  try { agreed = localStorage.getItem(KEY) === 'yes'; } catch {}
  if (agreed) return;

  const open = () => { if (!box.open) box.showModal(); };
  box.addEventListener('cancel', (e) => e.preventDefault());
  box.addEventListener('close', () => { if (!agreed) open(); });

  document.getElementById('consent-agree').addEventListener('click', () => {
    agreed = true;
    try { localStorage.setItem(KEY, 'yes'); } catch {}
    box.close();
    if (location.pathname !== '/') location.assign('/');
  });
  document.getElementById('consent-disagree').addEventListener('click', () => {
    message.textContent = 'You need to agree to our policies to use this website.';
  });
  open();
})();
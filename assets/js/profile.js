/* Profile: who is signed in, their match stats and account actions (demo) */
(() => {
  const $ = x => document.getElementById(x);
  const email = (UI.store.get('email') || '').trim();
  const fromEmail = email.split('@')[0];
  const name = (UI.store.get('name') || '').trim() || fromEmail.charAt(0).toUpperCase() + fromEmail.slice(1) || 'Guest player';
  $('name').textContent = name;
  $('email').textContent = email || 'Not signed in';
  $('avatar').textContent = name.charAt(0).toUpperCase();

  // Demo values: real match history needs a backend
  const stats = { played: 24, kills: 138 };
  $('played').textContent = stats.played;
  $('kills').textContent = stats.kills;

  // Shares the app's home page, or copies the link where sharing is not available
  $('shareApp').addEventListener('click', async () => {
    const url = new URL('../events/index.html', location.href).href;
    try {
      if (navigator.share) await navigator.share({ title: 'Tournaments', text: 'Join tournaments with me', url });
      else { await navigator.clipboard.writeText(url); UI.toast('Link copied', 'success'); }
    } catch (error) {
      if (error.name !== 'AbortError') UI.toast('Could not share the app', 'error');
    }
  });

  // Message left by the edit page
  const flash = UI.store.get('flash');
  if (flash) {
    UI.store.set('flash', '');
    UI.toast(flash, 'success');
  }
  // A page restored with the back button must show the latest details
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  $('logout').addEventListener('click', () => {
    UI.store.set('name', '');
    UI.store.set('email', '');
    UI.store.set('gender', '');
    location.replace('../auth/login.html');
  });
})();

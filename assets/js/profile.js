/* Profile: who is signed in, their registration counts and account actions (demo) */
(() => {
  const $ = x => document.getElementById(x);
  const email = (UI.store.get('email') || '').trim();
  const fromEmail = email.split('@')[0];
  const name = (UI.store.get('name') || '').trim() || fromEmail.charAt(0).toUpperCase() + fromEmail.slice(1) || 'Guest player';
  $('name').textContent = name;
  $('email').textContent = email || 'Not signed in';
  $('avatar').textContent = name.charAt(0).toUpperCase();

  const mine = EVENTS.map(event => ({ event, entry: EventUI.registration(event) })).filter(item => item.entry);
  $('total').textContent = mine.length;
  $('upcoming').textContent = mine.filter(item => item.event.status === 'Upcoming').length;
  $('live').textContent = mine.filter(item => item.event.status === 'Ongoing').length;

  $('logout').addEventListener('click', () => {
    UI.store.set('name', '');
    UI.store.set('email', '');
    location.replace('../auth/login.html');
  });

  // A page restored with the back button must show the latest registrations
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

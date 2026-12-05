/* Shared by every admin panel page: the log in check, who is logged in, the side menu and log out.
   This only hides pages in the browser. Real protection needs a server */
const Admin = (() => {
  const $ = x => document.getElementById(x);
  const login = new URL('../../admin/login.html', document.currentScript.src).href;
  const email = UI.store.get('adminEmail');
  if (!email) location.replace(login);
  // Coming back with the Back button after logging out must not show the panel again
  window.addEventListener('pageshow', () => { if (!UI.store.get('adminEmail')) location.replace(login); });

  $('adminEmail').textContent = email || '';
  $('avatar').textContent = (email || '').charAt(0).toUpperCase();

  // Side menu: always visible on wide screens, slides in on small ones
  const menu = open => {
    $('side').classList.toggle('open', open);
    $('scrim').hidden = !open;
    $('menu').setAttribute('aria-expanded', String(open));
  };
  $('menu').addEventListener('click', () => menu(true));
  $('scrim').addEventListener('click', () => menu(false));
  $('side').addEventListener('click', e => { if (e.target.closest('[data-soon]')) menu(false); });

  $('logout').addEventListener('click', () => {
    UI.store.set('adminEmail', '');
    location.replace(login);
  });

  // A new element with a class and plain text (never HTML)
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  // Draws a switch and the word beside it. Off reads "Inactive" unless another word is given
  const paint = (button, active, off = 'Inactive') => {
    button.setAttribute('aria-checked', String(active));
    button.querySelector('.switch-text').textContent = active ? 'Active' : off;
  };
  return { email, make, paint };
})();

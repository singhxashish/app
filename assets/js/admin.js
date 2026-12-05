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
  // Artwork: an uploaded picture is stored as data, the starting items use the app's own art
  const art = image => image.startsWith('data:image/') ? image : EventUI.art({ image: image || 'cup' });

  // The image box on a form: choose, crop to 2:1, shrink, preview
  const picker = (form, start = '') => {
    let image = start;
    const show = () => {
      $('preview').hidden = !image;
      $('coverEmpty').hidden = Boolean(image);
      $('change').hidden = !image;
      if (image) $('preview').src = art(image);
      $('pick').setAttribute('aria-label', image ? 'Change image' : 'Choose image');
    };
    [$('pick'), $('change')].forEach(b => b.addEventListener('click', () => $('file').click()));
    $('file').addEventListener('change', () => {
      const file = $('file').files[0];
      $('file').value = '';
      if (!file) return;
      const url = URL.createObjectURL(file);
      const picture = new Image();
      picture.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 320;
        const scale = Math.max(640 / picture.width, 320 / picture.height);
        const pen = canvas.getContext('2d');
        pen.fillStyle = '#FFFFFF';
        pen.fillRect(0, 0, 640, 320);
        pen.drawImage(picture, (640 - picture.width * scale) / 2, (320 - picture.height * scale) / 2, picture.width * scale, picture.height * scale);
        URL.revokeObjectURL(url);
        image = canvas.toDataURL('image/jpeg', .82);
        show();
        form.dispatchEvent(new Event('input'));
      };
      picture.onerror = () => {
        URL.revokeObjectURL(url);
        UI.toast('This image could not be opened', 'error');
      };
      picture.src = url;
    });
    show();
    return () => image;
  };

  // After saving on a form: back to the list, which shows the message
  const toList = (key, message) => {
    UI.store.set(key, message);
    const from = document.referrer.split(/[?#]/)[0];
    if (['index.html', 'detail.html'].some(page => from === new URL(page, location.href).href)) history.back();
    else location.replace('index.html');
  };
  // Shows a message left by a form, once
  const flash = key => {
    const message = UI.store.get(key);
    if (!message) return;
    UI.store.set(key, '');
    UI.toast(message, 'success');
  };
  return { email, make, paint, art, picker, toList, flash };
})();

/* Edit profile: name and email (demo, kept in this browser tab) */
(() => {
  const form = document.getElementById('editForm');
  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const old = { name: (UI.store.get('name') || '').trim(), email: (UI.store.get('email') || '').trim() };
  name.value = old.name;
  email.value = old.email;

  // "Save changes" works only when something is different and everything is valid
  Validate.watch(form, () => name.value.trim() !== old.name || email.value.trim() !== old.email);

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!Validate.form(form)) return;
    document.activeElement.blur();
    UI.load(form.querySelector('[type=submit]'), () => {
      UI.store.set('name', name.value.trim());
      UI.store.set('email', email.value.trim());
      UI.store.set('flash', 'Profile updated (demo)');
      location.replace('index.html');
    });
  });
})();

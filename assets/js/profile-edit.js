/* Edit profile: name, email, gender and password (demo, nothing leaves this browser tab) */
(() => {
  const form = document.getElementById('editForm');
  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const old = { name: (UI.store.get('name') || '').trim(), email: (UI.store.get('email') || '').trim(), gender: UI.store.get('gender') || '' };
  name.value = old.name;
  email.value = old.email;

  const segments = [...form.querySelectorAll('.segment')];
  let gender = old.gender;
  const paint = () => segments.forEach(s => s.setAttribute('aria-checked', s.textContent === gender));
  segments.forEach(s => s.addEventListener('click', () => { gender = s.textContent; paint(); }));
  paint();

  // "Save changes" works only when something is different and everything is valid
  Validate.watch(form, () => name.value.trim() !== old.name || email.value.trim() !== old.email || gender !== old.gender);

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!Validate.form(form)) return;
    document.activeElement.blur();
    UI.load(form.querySelector('[type=submit]'), () => {
      UI.store.set('name', name.value.trim());
      UI.store.set('email', email.value.trim());
      UI.store.set('gender', gender);
      UI.store.set('flash', 'Profile updated (demo)');
      location.replace('index.html');
    });
  });

  // Change password. Demo: the password is only checked, never stored
  const passwordForm = document.getElementById('passwordForm');
  const current = document.getElementById('current');
  Object.assign(Validate, {
    current: v => v ? '' : 'Enter your current password',
    newPassword: v => Validate.password(v) || (v === current.value ? 'Choose a password different from the current one' : '')
  });
  Validate.watch(passwordForm);

  passwordForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!Validate.form(passwordForm)) return;
    document.activeElement.blur();
    UI.load(passwordForm.querySelector('[type=submit]'), () => {
      passwordForm.reset();
      UI.toast('Password updated (demo)', 'success');
    });
  });
})();

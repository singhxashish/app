/* Admin: own profile and password (demo, nothing is sent anywhere) */
(() => {
  const $ = x => document.getElementById(x);
  const form = $('detailsForm');
  const name = $('name');
  const email = $('email');
  const old = { name: (UI.keep.get('admin-name') || '').trim(), email: UI.store.get('adminEmail') || '' };
  const show = () => {
    $('shownName').textContent = old.name || 'Admin';
    $('shownEmail').textContent = old.email;
    $('bigAvatar').textContent = (old.name || old.email).charAt(0).toUpperCase();
  };
  name.value = old.name;
  email.value = old.email;
  show();

  // "Update" works only when something is different and everything is valid
  Validate.watch(form, () => name.value.trim() !== old.name || email.value.trim() !== old.email);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if ($('saveDetails').disabled || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('saveDetails'), () => {
      old.name = name.value = name.value.trim();
      old.email = email.value = email.value.trim();
      UI.keep.set('admin-name', old.name);
      UI.store.set('adminEmail', old.email);
      show();
      Admin.who();
      form.dispatchEvent(new Event('input'));
      UI.toast('Profile updated (demo)', 'success');
    });
  });

  // Change password. Demo: the password is only checked, never stored
  const passwordForm = $('passwordForm');
  Object.assign(Validate, {
    current: v => v ? '' : 'Enter your current password',
    newPassword: v => Validate.password(v) || (v === $('current').value ? 'Choose a password different from the current one' : '')
  });
  Validate.watch(passwordForm);
  passwordForm.addEventListener('submit', e => {
    e.preventDefault();
    if ($('savePassword').disabled || !Validate.form(passwordForm)) return;
    document.activeElement.blur();
    UI.load($('savePassword'), () => {
      passwordForm.reset();
      passwordForm.dispatchEvent(new Event('input'));
      UI.toast('Password updated (demo)', 'success');
    });
  });
})();

/* Admin log in (demo). A static site cannot protect anything: real log in needs a server */
(() => {
  if (UI.store.get('adminEmail')) return location.replace('dashboard.html');
  const form = document.getElementById('loginForm');
  Validate.watch(form);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!Validate.form(form)) return;
    document.activeElement.blur();
    UI.load(form.querySelector('[type=submit]'), () => {
      UI.store.set('adminEmail', form.elements.email.value.trim());
      location.replace('dashboard.html');
    });
  });
})();

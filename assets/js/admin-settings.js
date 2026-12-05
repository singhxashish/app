/* Admin: app settings (demo). Saved in this browser only; the user app does not read them yet */
(() => {
  const $ = x => document.getElementById(x);
  const form = $('settingsForm');
  const start = { appName: 'Tournament App', signups: true, registrations: true, maintenance: false, roomMinutes: 15 };
  let old;
  try { old = { ...start, ...JSON.parse(UI.keep.get('admin-settings')) }; } catch (error) { old = start; }

  $('appName').value = old.appName;
  $('roomMinutes').value = old.roomMinutes;
  const switches = {};
  ['signups', 'registrations', 'maintenance'].forEach(key => { switches[key] = Admin.statusSwitch($(key), old[key]); });
  $('roomMinutes').addEventListener('input', () => { $('roomMinutes').value = $('roomMinutes').value.replace(/\D/g, '').slice(0, 3); });

  const read = () => ({
    appName: $('appName').value.trim(), signups: switches.signups(), registrations: switches.registrations(),
    maintenance: switches.maintenance(), roomMinutes: Number($('roomMinutes').value)
  });
  let before = JSON.stringify(read());

  Object.assign(Validate, {
    appName: v => v.trim().length >= 2 ? '' : 'Enter the app name',
    roomMinutes: v => Number(v) >= 1 && Number(v) <= 120 ? '' : 'Enter 1 to 120 minutes'
  });
  // "Update" works only when something is different and everything is valid
  Validate.watch(form, () => JSON.stringify(read()) !== before);

  form.addEventListener('submit', e => {
    e.preventDefault();
    if ($('save').disabled || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('save'), () => {
      const next = JSON.stringify(read());
      UI.keep.set('admin-settings', next);
      if (UI.keep.get('admin-settings') !== next) return UI.toast('Could not save', 'error');
      before = next;
      $('appName').value = read().appName;
      form.dispatchEvent(new Event('input'));
      UI.toast('Settings updated (demo)', 'success');
    });
  });
})();

/* Admin: one form to add an announcement (form.html) and to update one (form.html?id=A-1) */
(() => {
  const $ = x => document.getElementById(x);
  const id = new URLSearchParams(location.search).get('id');
  const item = id ? Announcements.all().find(other => other.id === id) : null;
  if (id && !item) return location.replace('index.html');

  const form = $('itemForm');
  const field = name => form.elements.namedItem(name);
  const image = Admin.picker(form, item ? item.image : '');
  const active = Admin.statusSwitch($('status'), item ? item.active : true);

  if (item) {
    document.title = $('heading').textContent = 'Edit announcement';
    $('save').textContent = 'Save changes';
    field('title').value = item.title;
    field('text').value = item.text;
  }
  const read = () => ({ title: field('title').value.trim(), text: field('text').value.trim(), image: image(), active: active() });
  const before = JSON.stringify(read());

  Object.assign(Validate, {
    noticeTitle: v => v.trim().length >= 3 ? '' : 'Enter the title'
  });
  // Needs a picture and a message; an update also needs something changed
  Validate.watch(form, () => Boolean(image()) && field('text').value.trim().length >= 5 && (!item || JSON.stringify(read()) !== before));

  let saved = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (saved || $('save').disabled || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('save'), () => {
      const next = { id: item ? item.id : 'A-' + Date.now(), time: item ? item.time : new Date().toISOString(), ...read() };
      if (!Announcements.save(next)) return UI.toast('Could not save. Try a different image', 'error');
      saved = true;
      Admin.toList('announcementFlash', item ? 'Announcement updated (demo)' : 'Announcement published (demo)');
    });
  });
  // Coming back to a form that was already saved starts it fresh
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

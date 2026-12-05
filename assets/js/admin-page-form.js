/* Admin: one form to add a page (form.html) and to update one (form.html?id=P-1) */
(() => {
  const $ = x => document.getElementById(x);
  const id = new URLSearchParams(location.search).get('id');
  const item = id ? Pages.all().find(other => other.id === id) : null;
  if (id && !item) return location.replace('index.html');

  const form = $('itemForm');
  const field = name => form.elements.namedItem(name);
  const active = Admin.statusSwitch($('status'), item ? item.active : true);

  if (item) {
    document.title = $('heading').textContent = 'Update page';
    $('save').textContent = 'Update';
    field('title').value = item.title;
    field('content').value = item.content;
  }
  const read = () => ({ title: field('title').value.trim(), content: field('content').value.trim(), active: active() });
  const before = JSON.stringify(read());

  Object.assign(Validate, {
    pageTitle: v => {
      const text = v.trim().toLowerCase();
      if (text.length < 3) return 'Enter the title';
      return Pages.all().some(p => p.id !== id && p.title.toLowerCase() === text) ? 'This page is already added' : '';
    }
  });
  // Needs some content; an update also needs something changed
  Validate.watch(form, () => field('content').value.trim().length >= 10 && (!item || JSON.stringify(read()) !== before));

  let saved = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (saved || $('save').disabled || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('save'), () => {
      const next = { id: item ? item.id : 'P-' + Date.now(), ...read(), updated: new Date().toISOString() };
      if (!Pages.save(next)) return UI.toast('Could not save', 'error');
      saved = true;
      Admin.toList('pageFlash', item ? 'Page updated (demo)' : 'Page created (demo)');
    });
  });
  // Coming back to a form that was already saved starts it fresh
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

/* Admin: one form to add a banner (form.html) and to update one (form.html?id=B-1) */
(() => {
  const $ = x => document.getElementById(x);
  const id = new URLSearchParams(location.search).get('id');
  const item = id ? Banners.all().find(other => other.id === id) : null;
  if (id && !item) return location.replace('index.html');

  const form = $('itemForm');
  const field = name => form.elements.namedItem(name);
  const image = Admin.picker(form, item ? item.image : '');
  const active = Admin.statusSwitch($('status'), item ? item.active : true);

  // Where a tap on the banner goes. Tapping the chosen chip again clears it
  let target = item ? item.target : '';
  $('targets').append(...BANNER_TARGETS.map(name => {
    const button = Admin.make('button', 'filter', name);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(target === name));
    button.addEventListener('click', () => {
      target = target === name ? '' : name;
      [...$('targets').children].forEach(other => other.setAttribute('aria-pressed', String(other.textContent === target)));
    });
    return button;
  }));

  if (item) {
    document.title = $('heading').textContent = 'Edit banner';
    $('save').textContent = 'Save changes';
    field('title').value = item.title;
    field('text').value = item.text;
  }
  const read = () => ({ title: field('title').value.trim(), text: field('text').value.trim(), image: image(), target, active: active() });
  const before = JSON.stringify(read());

  Object.assign(Validate, {
    bannerTitle: v => v.trim().length >= 3 ? '' : 'Enter the title'
  });
  // Needs a picture; an update also needs something changed
  Validate.watch(form, () => Boolean(image()) && (!item || JSON.stringify(read()) !== before));

  let saved = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (saved || $('save').disabled || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('save'), () => {
      const next = { id: item ? item.id : 'B-' + Date.now(), ...read() };
      if (!Banners.save(next)) return UI.toast('Could not save. Try a different image', 'error');
      saved = true;
      Admin.toList('bannerFlash', item ? 'Banner updated (demo)' : 'Banner created (demo)');
    });
  });
  // Coming back to a form that was already saved starts it fresh
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

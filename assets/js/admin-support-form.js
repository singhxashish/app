/* Admin: one form to add a platform's link (form.html) and to update one (form.html?id=whatsapp) */
(() => {
  const $ = x => document.getElementById(x);
  const id = new URLSearchParams(location.search).get('id');
  const list = SupportLinks.all();
  const item = id ? list.find(other => other.id === id) : null;
  const free = PLATFORMS.filter(p => !list.some(other => other.id === p.id));
  if (id ? !item : !free.length) return location.replace('index.html');

  const form = $('itemForm');
  const input = form.elements.namedItem('link');
  const active = Admin.statusSwitch($('status'), item ? item.active : true);
  let platform = item ? item.id : '';

  // A new link chooses its platform; an update keeps the one it has
  const choices = item ? [SupportLinks.platform(item.id)] : free;
  $('platforms').append(...choices.map(p => {
    const button = Admin.make('button', 'filter', p.name);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(platform === p.id));
    button.addEventListener('click', () => {
      platform = p.id;
      [...$('platforms').children].forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      label();
      if (input.value) UI.setError(input, Validate.supportLink(input.value));
    });
    return button;
  }));
  const label = () => {
    const email = platform === 'email';
    form.querySelector('label[for=link]').textContent = email ? 'Email address' : 'Link (https://)';
    input.inputMode = email ? 'email' : 'url';
  };

  if (item) {
    const title = `${item.url ? 'Edit' : 'Add'} ${SupportLinks.platform(item.id).name} link`;
    document.title = $('heading').textContent = title;
    $('save').textContent = item.url ? 'Save changes' : 'Add link';
    input.value = item.url.replace(/^mailto:/, '');
  }
  label();

  // Only full https links, or an email address for Email
  const clean = value => {
    const text = value.trim();
    if (platform === 'email') {
      const address = text.replace(/^mailto:/i, '');
      return Validate.email(address) ? '' : 'mailto:' + address;
    }
    if (/\s/.test(text)) return '';
    try {
      const url = new URL(text);
      return url.protocol === 'https:' && url.hostname.includes('.') ? url.href : '';
    } catch (error) { return ''; }
  };
  Object.assign(Validate, {
    supportLink: v => clean(v) ? '' : platform === 'email' ? 'Enter a valid email address' : 'Enter a full link starting with https://'
  });

  const read = () => ({ id: platform, url: clean(input.value), active: active() });
  const before = JSON.stringify(read());
  // Needs a platform; an update also needs something changed
  Validate.watch(form, () => Boolean(platform) && (!item || JSON.stringify(read()) !== before));

  let saved = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (saved || $('save').disabled || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('save'), () => {
      if (!SupportLinks.save(read())) return UI.toast('Could not save', 'error');
      saved = true;
      Admin.toList('supportFlash', item && item.url ? 'Link updated (demo)' : 'Link added (demo)');
    });
  });
  // Coming back to a form that was already saved starts it fresh
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

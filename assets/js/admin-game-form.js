/* Admin: one form to add a game (form.html) and to update one (form.html?id=G-1) */
(() => {
  const $ = x => document.getElementById(x);
  const id = new URLSearchParams(location.search).get('id');
  const game = id ? Games.all().find(g => g.id === id) : null;
  if (id && !game) return location.replace('index.html');

  const form = $('gameForm');
  const status = $('status');
  const image = Admin.picker(form, game ? game.image : '');
  let active = game ? game.active : true;

  // Team roles. Empty boxes are left out; the same role cannot be added twice
  const roles = game && game.roles.length ? game.roles.slice() : [''];
  const maxRoles = 10;
  const filled = () => roles.map(r => r.trim()).filter(Boolean);
  const repeated = () => filled().find((r, i, all) => all.findIndex(o => o.toLowerCase() === r.toLowerCase()) !== i);
  const showRepeated = () => {
    const name = repeated();
    $('roleError').hidden = !name;
    $('roleError').textContent = name ? `${name} is added twice` : '';
  };
  const showRoles = () => {
    $('roles').replaceChildren(...roles.map((value, i) => {
      const row = Admin.make('li', 'role');
      const input = Admin.make('input', 'role-input');
      Object.assign(input, { type: 'text', maxLength: 20, autocomplete: 'off', autocapitalize: 'words', spellcheck: false, enterKeyHint: 'done', placeholder: 'Role name', value });
      input.setAttribute('aria-label', `Role ${i + 1}`);
      input.addEventListener('input', () => { roles[i] = input.value; });
      // The keyboard's Done key only closes the keyboard
      input.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        input.blur();
      });
      const remove = Admin.make('button', 'role-remove');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Remove role ${i + 1}`);
      remove.append(Admin.make('span', 'icon icon-x-mark'));
      remove.addEventListener('click', () => {
        roles.splice(i, 1);
        showRoles();
      });
      row.append(input, remove);
      return row;
    }));
    $('addRole').hidden = roles.length >= maxRoles;
  };
  $('addRole').addEventListener('click', () => {
    roles.push('');
    showRoles();
    $('roles').lastElementChild.querySelector('input').focus();
  });
  showRoles();
  form.addEventListener('input', showRepeated);
  form.addEventListener('click', showRepeated);

  const read = () => ({ name: form.elements.gameName.value.trim(), image: image(), roles: filled(), active });

  if (game) {
    document.title = $('heading').textContent = 'Edit game';
    $('save').textContent = 'Update';
    form.elements.gameName.value = game.name;
  }
  Admin.paint(status, active);
  const before = JSON.stringify(read());

  // The form's click listener (Validate.watch) runs after this and updates the button
  status.addEventListener('click', () => {
    active = !active;
    Admin.paint(status, active);
  });

  Object.assign(Validate, {
    gameName: v => {
      const name = v.trim().toLowerCase();
      if (name.length < 2) return 'Enter the title';
      return Games.all().some(g => g.id !== id && g.name.toLowerCase() === name) ? 'This title is already added' : '';
    }
  });
  // A new game needs a picture; an update also needs something changed
  Validate.watch(form, () => Boolean(image()) && !repeated() && (!game || JSON.stringify(read()) !== before));

  let saved = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (saved || $('save').disabled || repeated() || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('save'), () => {
      const next = { id: game ? game.id : 'G-' + Date.now(), ...read() };
      if (!Games.save(next)) return UI.toast('Could not save. Try a different image', 'error');
      saved = true;
      Admin.toList('gameFlash', game ? 'Game updated (demo)' : 'Game created (demo)');
    });
  });
  // Coming back to a form that was already saved starts it fresh
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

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

  const read = () => ({ name: form.elements.gameName.value.trim(), image: image(), active });

  if (game) {
    document.title = $('heading').textContent = 'Edit game';
    $('save').textContent = 'Save changes';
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
  Validate.watch(form, () => Boolean(image()) && (!game || JSON.stringify(read()) !== before));

  let saved = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (saved || $('save').disabled || !Validate.form(form)) return;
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

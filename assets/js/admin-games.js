/* Admin: list of games, with search */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;

  const toggle = game => {
    const button = make('button', 'switch');
    button.type = 'button';
    button.setAttribute('role', 'switch');
    const track = make('span', 'switch-track');
    track.setAttribute('aria-hidden', 'true');
    button.append(make('span', 'switch-text'), track);
    const label = () => {
      Games.paint(button, game.active);
      button.setAttribute('aria-label', `${game.name}: ${game.active ? 'Active' : 'Inactive'}`);
    };
    label();
    // Switching on the list saves straight away
    button.addEventListener('click', () => {
      game.active = !game.active;
      if (!Games.save(game)) {
        game.active = !game.active;
        return UI.toast('Could not save', 'error');
      }
      label();
      UI.toast(`${game.name} is ${game.active ? 'active' : 'inactive'} (demo)`, 'success');
    });
    return button;
  };

  const card = game => {
    const el = make('li', 'game');
    const image = make('img', 'game-art');
    image.src = Games.art(game);
    image.alt = '';
    const body = make('div', 'game-body');
    const head = make('div', 'game-head');
    head.append(make('h2', 'game-name', game.name), toggle(game));
    const edit = make('a', 'btn btn-small btn-outline', 'Edit');
    edit.href = 'form.html?id=' + encodeURIComponent(game.id);
    edit.setAttribute('aria-label', 'Edit ' + game.name);
    body.append(head, edit);
    el.append(image, body);
    return el;
  };

  const render = () => {
    const query = $('search').value.trim().toLowerCase();
    const list = Games.all().filter(g => g.name.toLowerCase().includes(query));
    $('games').replaceChildren(...list.map(card));
    $('noGames').hidden = list.length > 0;
  };
  $('search').addEventListener('input', render);
  // Runs on first load and when coming back from the form
  window.addEventListener('pageshow', () => {
    render();
    const flash = UI.store.get('gameFlash');
    if (flash) {
      UI.store.set('gameFlash', '');
      UI.toast(flash, 'success');
    }
  });
})();

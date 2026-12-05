/* Admin: list of games, with search */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;

  const card = game => {
    const el = make('li', 'game');
    const image = make('img', 'game-art');
    image.src = Games.art(game);
    image.alt = '';
    const body = make('div', 'game-body');
    const head = make('div', 'game-head');
    head.append(make('h2', 'game-name', game.name), make('span', 'pill ' + (game.status === 'Active' ? 'pill-ongoing' : 'pill-completed'), game.status));
    const count = EVENTS.filter(e => e.game === game.name).length;
    const edit = make('a', 'btn btn-small btn-outline', 'Edit');
    edit.href = 'form.html?id=' + encodeURIComponent(game.id);
    edit.setAttribute('aria-label', 'Edit ' + game.name);
    body.append(head,
      make('p', 'game-meta', game.modes.join(', ')),
      make('p', 'game-meta', game.maps.join(', ')),
      make('p', 'game-meta', `${count} ${count === 1 ? 'tournament' : 'tournaments'}`),
      edit);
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

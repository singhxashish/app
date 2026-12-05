/* Admin: list of tournaments, with search and a status filter */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;
  const filters = [...document.querySelectorAll('[data-filter]')];
  const saved = UI.store.get('tourFilter');
  let filter = filters.some(b => b.dataset.filter === saved) ? saved : 'All';

  const card = t => {
    const el = make('li', 'tour');
    const image = make('img', 'tour-art');
    image.src = Admin.art(t.image);
    image.alt = '';
    const body = make('div', 'tour-body');
    const top = make('div', 'tour-top');
    top.append(make('span', 'tour-id', t.id), make('span', 'pill pill-' + t.status.toLowerCase(), t.status));
    const view = make('a', 'btn btn-small', 'View');
    view.href = 'detail.html?id=' + encodeURIComponent(t.id);
    view.setAttribute('aria-label', 'View ' + t.title);
    const edit = make('a', 'btn btn-small btn-outline', 'Edit');
    edit.href = 'update.html?id=' + encodeURIComponent(t.id);
    edit.setAttribute('aria-label', 'Edit ' + t.title);
    const actions = make('div', 'tour-actions');
    actions.append(view, edit);
    const round = Tournaments.round(t);
    body.append(top, make('h2', 'tour-title', t.title),
      ...(round ? [make('p', 'tour-meta', round)] : []),
      make('p', 'tour-meta', [t.game, t.mode, t.map].filter(Boolean).join(' \u00B7 ')),
      make('p', 'tour-meta', `${Tournaments.date(t)} \u00B7 ${Tournaments.time(t)}`),
      make('p', 'tour-meta', `${Tournaments.players(t)} players \u00B7 Prize pool ${EventUI.money(t.prizePool)}`),
      actions);
    el.append(image, body);
    return el;
  };

  const render = () => {
    const all = Tournaments.all();
    const query = $('search').value.trim().toLowerCase();
    const list = all.filter(t => (filter === 'All' || t.status === filter) && [t.title, t.id, t.game].some(v => v.toLowerCase().includes(query)));
    filters.forEach(b => {
      const name = b.dataset.filter;
      b.setAttribute('aria-pressed', String(name === filter));
      $('count-' + name).textContent = name === 'All' ? all.length : all.filter(t => t.status === name).length;
    });
    $('tours').replaceChildren(...list.map(card));
    $('noTours').hidden = list.length > 0;
  };
  filters.forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    UI.store.set('tourFilter', filter);
    render();
  }));
  $('search').addEventListener('input', render);
  // Runs on first load and when coming back from a form
  window.addEventListener('pageshow', () => {
    render();
    Admin.flash('tourFlash');
  });
})();

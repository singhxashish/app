/* Admin: list of users, with search and a status filter */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;
  const filters = [...document.querySelectorAll('[data-filter]')];
  const saved = UI.store.get('userFilter');
  let filter = filters.some(b => b.dataset.filter === saved) ? saved : 'all';

  const row = user => {
    const el = make('li', '');
    const link = make('a', 'user');
    link.href = 'detail.html?id=' + user.id;
    const avatar = make('span', 'user-avatar', user.name.charAt(0).toUpperCase());
    avatar.setAttribute('aria-hidden', 'true');
    const info = make('span', 'user-info');
    info.append(make('span', 'user-name', user.name), make('span', 'user-email', user.email));
    const active = Users.isActive(user);
    const arrow = make('span', 'icon icon-chevron-right user-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    link.append(avatar, info, make('span', 'user-count', user.played + ' played'), make('span', 'user-count', user.kills + ' kills'),
      make('span', 'pill ' + (active ? 'pill-ongoing' : 'pill-cancelled'), active ? 'Active' : 'Banned'), arrow);
    el.append(link);
    return el;
  };

  const matches = (user, which) => which === 'all' || Users.isActive(user) === (which === 'active');
  const render = () => {
    const query = $('search').value.trim().toLowerCase();
    const list = Users.list.filter(u => matches(u, filter) && (u.name.toLowerCase().includes(query) || u.email.includes(query)));
    filters.forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.filter === filter));
      $('count-' + b.dataset.filter).textContent = Users.list.filter(u => matches(u, b.dataset.filter)).length;
    });
    $('users').replaceChildren(...list.map(row));
    $('users').hidden = !list.length;
    $('noUsers').hidden = list.length > 0;
  };
  filters.forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    UI.store.set('userFilter', filter);
    render();
  }));
  $('search').addEventListener('input', render);
  // Runs on first load and when coming back from a user
  window.addEventListener('pageshow', render);
})();

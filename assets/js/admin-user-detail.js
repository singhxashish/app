/* Admin: one user, their numbers and tournaments, and the Active / Banned switch */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;
  const id = new URLSearchParams(location.search).get('id');
  const user = Users.list.find(u => u.id === id);
  if (!user) return location.replace('index.html');

  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
  $('initial').textContent = user.name.charAt(0).toUpperCase();
  ['name', 'email', 'gender', 'played', 'kills', 'points'].forEach(key => { $(key).textContent = user[key]; });
  $('userId').textContent = user.id;
  $('joined').textContent = day.format(new Date(user.joined));

  let active = Users.isActive(user);
  Admin.paint($('status'), active, 'Banned');
  $('status').addEventListener('click', () => {
    if (!Users.setActive(user, !active)) return UI.toast('Could not save', 'error');
    active = !active;
    Admin.paint($('status'), active, 'Banned');
    UI.toast(`${user.name} is ${active ? 'active' : 'banned'} (demo)`, 'success');
  });

  const place = n => n + (['st', 'nd', 'rd'][n - 1] || 'th') + ' Place';
  const history = Users.history(user);
  $('history').replaceChildren(...history.map(({ event, team, rank }) => {
    const el = make('li', 'entry');
    const info = make('div', 'user-info');
    info.append(make('p', 'user-name', event.title),
      make('p', 'user-email', [team, day.format(new Date(event.startTime)), rank ? place(rank) : ''].filter(Boolean).join(' \u00B7 ')));
    el.append(info, make('span', 'pill pill-' + event.status.toLowerCase(), event.status));
    return el;
  }));
  $('noHistory').hidden = history.length > 0;
})();

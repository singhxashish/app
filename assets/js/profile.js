/* Profile: who is signed in, their tournaments and account actions (demo) */
(() => {
  const $ = x => document.getElementById(x);
  const email = (UI.store.get('email') || '').trim();
  const fromEmail = email.split('@')[0];
  const name = (UI.store.get('name') || '').trim() || fromEmail.charAt(0).toUpperCase() + fromEmail.slice(1) || 'Guest player';
  $('name').textContent = name;
  $('email').textContent = email || 'Not signed in';
  $('avatar').textContent = name.charAt(0).toUpperCase();

  const mine = EVENTS.map(event => ({ event, entry: EventUI.registration(event) })).filter(item => item.entry);
  $('total').textContent = mine.length;
  $('upcoming').textContent = mine.filter(item => item.event.status === 'Upcoming').length;
  $('live').textContent = mine.filter(item => item.event.status === 'Ongoing').length;
  $('none').hidden = mine.length > 0;

  function make(tag, className, content) {
    const el = document.createElement(tag);
    el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }

  $('mine').append(...mine.map(({ event, entry }) => {
    const card = make('a', 'card card-row');
    card.href = '../events/detail.html?id=' + event.id;
    const thumb = make('img', 'thumb');
    thumb.src = EventUI.art(event);
    thumb.alt = '';
    const body = make('div', 'card-body');
    const when = make('p', 'meta');
    when.innerHTML = EventUI.icon('clock');
    when.append(EventUI.startTime(event));
    const team = make('p', 'meta');
    team.innerHTML = EventUI.icon(entry.team ? 'user-group' : 'user');
    team.append(entry.team || 'Solo');
    const foot = make('div', 'card-foot');
    foot.append(make('span', 'state state-' + event.status.toLowerCase(), event.status));
    body.append(make('h3', 'card-title', event.title), when, team, foot);
    card.append(thumb, body);
    return card;
  }));

  $('logout').addEventListener('click', () => {
    UI.store.set('name', '');
    UI.store.set('email', '');
    location.replace('../auth/login.html');
  });

  // A page restored with the back button must show the latest registrations
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

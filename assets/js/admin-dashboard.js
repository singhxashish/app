/* Admin dashboard (demo): numbers and tables built from the demo tournament data */
(() => {
  const $ = x => document.getElementById(x);
  const email = UI.store.get('adminEmail');
  if (!email) return location.replace('login.html');
  // Coming back with the Back button after logging out must not show the panel again
  window.addEventListener('pageshow', () => { if (!UI.store.get('adminEmail')) location.replace('login.html'); });

  $('adminEmail').textContent = email;
  $('avatar').textContent = email.charAt(0).toUpperCase();

  const cell = content => {
    const td = document.createElement('td');
    td.append(content);
    return td;
  };
  const tag = (className, text) => {
    const el = document.createElement('span');
    el.className = className;
    el.textContent = text;
    return el;
  };
  const row = cells => {
    const tr = document.createElement('tr');
    tr.append(...cells.map(cell));
    return tr;
  };

  const joined = e => e.teams ? e.teams.reduce((sum, t) => sum + t.players.length, 0) : e.players.length;
  $('statTournaments').textContent = EVENTS.length;
  $('statLive').textContent = EVENTS.filter(e => e.status === 'Upcoming' || e.status === 'Ongoing').length;
  $('statPlayers').textContent = EVENTS.reduce((sum, e) => sum + joined(e), 0);

  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
  $('tournaments').replaceChildren(...EVENTS.map(e => row([
    e.id, tag('cell-main', e.title), e.game, e.mode, day.format(new Date(e.startTime)),
    `${joined(e)} / ${e.slots}`, EventUI.prize(e), tag('pill pill-' + e.status.toLowerCase(), e.status)
  ])));

  // Sample claims. Real ones would come from the server
  const claims = [
    ['CL-102', 'DesertFox', 'headset', 'Solo Survivor Series'],
    ['CL-101', 'LoneStar', 'mouse', 'Solo Survivor Series']
  ];
  const count = () => {
    $('statClaims').textContent = $('claims').children.length;
    $('noClaims').hidden = $('claims').children.length > 0;
  };
  $('claims').replaceChildren(...claims.map(([id, player, prize, event]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-small btn-outline';
    button.textContent = 'Approve';
    const tr = row([id, tag('cell-main', player), REWARDS[prize], event, button]);
    button.addEventListener('click', () => {
      tr.remove();
      count();
      UI.toast(`${id} approved (demo)`, 'success');
    });
    return tr;
  }));
  count();

  // Side menu: always visible on wide screens, slides in on small ones
  const menu = open => {
    $('side').classList.toggle('open', open);
    $('scrim').hidden = !open;
    $('menu').setAttribute('aria-expanded', String(open));
  };
  $('menu').addEventListener('click', () => menu(true));
  $('scrim').addEventListener('click', () => menu(false));
  $('side').addEventListener('click', e => { if (e.target.closest('[data-soon]')) menu(false); });

  $('logout').addEventListener('click', () => {
    UI.store.set('adminEmail', '');
    location.replace('login.html');
  });
})();

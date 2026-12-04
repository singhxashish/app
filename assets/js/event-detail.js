/* Tournament details page. Opens with detail.html?id=<tournament id> */
(() => {
  const id = new URLSearchParams(location.search).get('id');
  const event = EVENTS.find(e => e.id === id);
  if (!event) { location.replace('index.html'); return; }

  const $ = x => document.getElementById(x);
  const text = (x, value) => { $(x).textContent = value; };

  document.title = event.title;
  $('art').src = EventUI.art(event);
  const status = $('status');
  status.textContent = event.status;
  status.className = 'badge badge-' + event.status.toLowerCase();
  text('title', event.title);
  text('tid', event.id);
  text('game', event.game);
  text('mode', event.mode);
  text('map', event.map);
  text('date', EventUI.date(event));
  text('time', EventUI.time(event));
  text('pool', EventUI.prize(event));
  text('about', event.about);

  const ranks = ['1st', '2nd', '3rd'];
  event.prizes.forEach((amount, i) => {
    const rank = ranks[i] || (i + 1) + 'th';
    const li = document.createElement('li');
    li.innerHTML = '<span class="rank">' + (i + 1) + '</span><span class="rank-name">' + rank +
      ' place</span><span class="rank-prize">' + EventUI.money(amount) + '</span>';
    $('prizes').append(li);
  });

  RULES.forEach(rule => {
    const li = document.createElement('li');
    li.innerHTML = EventUI.icon('check');
    li.append(rule);
    $('rules').append(li);
  });

  function make(tag, className, content) {
    const el = document.createElement(tag);
    el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }

  // One row: avatar, player name and (for teams) role
  function playerRow(name, extra, open) {
    const li = make('li', open ? 'open-slot' : '');
    li.append(make('span', 'avatar', open ? '+' : name.charAt(0).toUpperCase()), make('span', 'player-name', name), extra);
    return li;
  }

  function teamCard(team, index) {
    const card = make('article', 'team');
    const head = make('header', 'team-head');
    head.append(make('h3', 'team-name', team.name), make('span', 'info-sub', 'Team #' + (index + 1)));
    const list = make('ul', 'players');
    event.roles.forEach((role, i) => {
      const player = team.players[i];
      const tag = make('span', 'role' + (role === 'IGL' ? ' role-lead' : ''), player ? player[1] : role);
      list.append(playerRow(player ? player[0] : 'Open slot', tag, !player));
    });
    card.append(head, list);
    return card;
  }

  const search = $('playerSearch');
  const matches = value => value.toLowerCase().includes(search.value.trim().toLowerCase());

  // Puts the filtered rows on screen, or the "nothing found" message
  function fill(nodes) {
    $('players').replaceChildren(...nodes);
    $('noPlayers').hidden = nodes.length > 0;
  }

  function showPlayers() {
    const joined = Boolean(UI.keep.get('joined-' + event.id));
    const me = UI.store.get('name');
    let entry = null;
    try { entry = JSON.parse(UI.keep.get('registration-' + event.id)); } catch (error) {}
    const own = entry ? entry.mine || 0 : 0;
    const mine = entry ? entry.players[own][0] + ' (You)' : me ? me + ' (You)' : 'You';

    const total = (event.teams ? event.teams.reduce((sum, t) => sum + t.players.length, 0) : event.players.length) + (joined ? (entry ? entry.players.filter(Boolean).length : 1) : 0);
    text('joinedCount', total + ' / ' + event.slots);
    $('fill').style.width = Math.min(100, total / event.slots * 100) + '%';
    $('track').setAttribute('aria-valuemax', event.slots);
    $('track').setAttribute('aria-valuenow', total);

    if (event.teams) {
      const teams = event.teams.slice();
      if (joined) teams.push({
        name: entry ? entry.team : 'Your team',
        players: entry ? entry.players.map((p, i) => p && [i === own ? mine : p[0], p[1]]) : [[mine, event.roles[0]]]
      });
      text('count', teams.length + ' / ' + Math.floor(event.slots / event.roles.length) + ' teams joined');
      // A team stays if its name or any of its players matches; team numbers do not change
      fill(teams.map((team, i) => ({ team, i }))
        .filter(({ team }) => matches(team.name) || team.players.some(p => p && matches(p[0])))
        .map(({ team, i }) => teamCard(team, i)));
      return;
    }

    const players = event.players.slice();
    if (joined) players.push(mine);
    text('count', players.length + ' / ' + event.slots + ' players joined');
    const list = make('ul', 'players');
    const rows = players.map((name, i) => ({ name, i })).filter(p => matches(p.name));
    list.append(...rows.map(p => playerRow(p.name, make('span', 'info-sub', '#' + (p.i + 1)))));
    fill(rows.length ? [list] : []);
  }
  showPlayers();
  search.addEventListener('input', showPlayers);

  // Underline tabs
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => {
      t.setAttribute('aria-selected', t === tab);
      $(t.getAttribute('aria-controls')).hidden = t !== tab;
    });
  }));

  // After copying, the button shows a green check for a moment
  const copy = $('copy');
  let copyTimer;
  const copyState = done => {
    copy.classList.toggle('copied', done);
    copy.querySelector('.icon').className = 'icon icon-' + (done ? 'clipboard-document-check' : 'square-2-stack');
  };
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(event.id);
      copyState(true);
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => copyState(false), 2000);
      UI.toast('ID copied', 'success');
    } catch (error) {
      UI.toast('Could not copy the ID', 'error');
    }
  });

  $('share').addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({ title: event.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); UI.toast('Link copied', 'success'); }
    } catch (error) {
      if (error.name !== 'AbortError') UI.toast('Could not share the link', 'error');
    }
  });

  // Registration is open only for upcoming tournaments; completed ones lead to the results.
  const join = $('join');
  const lock = label => { join.disabled = true; join.textContent = label; };
  if (event.status === 'Ongoing') lock('Match is live');
  else if (event.results && event.status === 'Completed') join.textContent = 'View Results';
  else if (event.status !== 'Upcoming') lock(event.status);
  else if (UI.keep.get('joined-' + event.id)) join.textContent = event.teams ? 'View Team' : 'View Registration';
  join.addEventListener('click', () => {
    location.href = (event.status === 'Completed' ? 'result.html?id=' : 'register.html?id=') + event.id;
  });

  // A page restored with the back button must show the latest registration
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

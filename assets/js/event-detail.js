/* Tournament details page. Opens with detail.html?id=<tournament id> */
(() => {
  const id = new URLSearchParams(location.search).get('id');
  const event = EVENTS.find(e => e.id === id);
  if (!event) { location.replace('index.html'); return; }

  const $ = x => document.getElementById(x);
  const text = (x, value) => { $(x).textContent = value; };

  document.title = event.title;
  // Back leads to the list it was opened from: this folder's list, otherwise home
  if (document.referrer === new URL('index.html', location.href).href) $('back').href = 'index.html';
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

  if (event.sponsor) {
    $('sponsorLogo').src = '../assets/images/sponsors/' + event.sponsor + '.svg';
    text('sponsorName', SPONSORS[event.sponsor]);
    $('sponsor').hidden = false;
  }

  // One row per rank: item picture, 1st Place ... and the item name at the end
  const suffix = ['st', 'nd', 'rd'];
  event.rewards.forEach((key, i) => {
    const li = document.createElement('li');
    li.innerHTML = '<img class="reward-logo" src="../assets/images/prizes/' + key + '.svg" alt="">' +
      '<span class="reward-rank">' + (i + 1) + (suffix[i] || 'th') + ' Place</span>' +
      '<span class="reward-name">' + REWARDS[key] + '</span>';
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
    const entry = EventUI.registration(event);
    const joined = Boolean(entry || UI.keep.get('joined-' + event.id));
    const me = UI.store.get('name');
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

  EventUI.copyId($('copy'), event.id);

  $('share').addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({ title: event.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); UI.toast('Link copied', 'success'); }
    } catch (error) {
      if (error.name !== 'AbortError') UI.toast('Could not share the link', 'error');
    }
  });

  // The buttons follow the tournament status:
  // Upcoming: Register Now / View Team, Ongoing: View Room Credentials and Watch Stream, Completed: View Results
  const join = $('join');
  const stream = $('stream');
  const registered = Boolean(EventUI.registration(event) || UI.keep.get('joined-' + event.id));
  let target = 'register.html?id=' + event.id;
  const lock = label => { join.disabled = true; join.textContent = label; };
  if (event.status === 'Upcoming') {
    if (registered) join.textContent = event.teams ? 'View Team' : 'View Registration';
  } else if (event.status === 'Ongoing') {
    stream.hidden = false;
    // Room credentials are only for registered players
    if (EventUI.registration(event)) {
      join.textContent = 'View Room Credentials';
      join.parentElement.classList.add('two');
    } else {
      join.hidden = true;
      stream.classList.remove('btn-outline');
    }
  } else if (event.status === 'Completed' && event.results) {
    join.textContent = 'View Results';
    target = 'result.html?id=' + event.id;
  } else lock(event.status);
  join.addEventListener('click', () => { location.href = target; });
  stream.addEventListener('click', () => UI.toast('Live stream coming soon'));
  // A page restored with the back button must show the latest registration
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

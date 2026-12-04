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
  text('start', EventUI.startTime(event));
  text('prize', EventUI.prize(event));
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

  function showPlayers() {
    const list = event.players.slice();
    if (UI.store.get('joined-' + event.id)) {
      const me = UI.store.get('name');
      list.push(me ? me + ' (You)' : 'You');
    }
    text('count', list.length + ' / ' + event.slots + ' players joined');
    $('players').replaceChildren(...list.map((player, i) => {
      const li = document.createElement('li');
      const avatar = document.createElement('span');
      const name = document.createElement('span');
      const number = document.createElement('span');
      avatar.className = 'avatar';
      avatar.textContent = player.charAt(0).toUpperCase();
      name.className = 'player-name';
      name.textContent = player;
      number.className = 'info-sub';
      number.textContent = '#' + (i + 1);
      li.append(avatar, name, number);
      return li;
    }));
  }
  showPlayers();

  // Underline tabs
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => {
      t.setAttribute('aria-selected', t === tab);
      $(t.getAttribute('aria-controls')).hidden = t !== tab;
    });
  }));

  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(event.id);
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

  // Only upcoming tournaments can be joined. Joining is a demo kept in this browser tab.
  const join = $('join');
  const key = 'joined-' + event.id;
  const lock = label => { join.disabled = true; join.textContent = label; };
  if (event.status === 'Ongoing') lock('Match is live');
  else if (event.status !== 'Upcoming') lock(event.status);
  else if (UI.store.get(key)) lock('Joined');
  join.addEventListener('click', () => {
    UI.load(join, () => {
      UI.store.set(key, '1');
      lock('Joined');
      showPlayers();
      UI.toast('Tournament joined (demo)', 'success');
    });
  });
})();

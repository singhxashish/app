/* Admin: one tournament with its room details, results and players */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;
  const id = new URLSearchParams(location.search).get('id');
  if (!Tournaments.all().some(t => t.id === id)) return location.replace('index.html');
  // Players and results come from the app's demo data; a new tournament has none
  const event = EVENTS.find(e => e.id === id) || {};
  let item;

  const row = (title, sub, end) => {
    const el = make('li', 'entry');
    const info = make('div', 'user-info');
    info.append(make('p', 'user-name', title));
    if (sub) info.append(make('p', 'user-email', sub));
    el.append(info);
    if (end) el.append(make('span', 'entry-end', end));
    return el;
  };

  const logo = Admin.teamLogo;
  // Kicking is possible until the match is over
  const open = () => item.status === 'Upcoming' || item.status === 'Ongoing';
  const smallButton = (label, className, spoken, click) => {
    const button = make('button', 'btn btn-small btn-outline ' + className, label);
    button.type = 'button';
    button.setAttribute('aria-label', spoken);
    button.addEventListener('click', click);
    return button;
  };
  const change = (list, message) => {
    if (!Tournaments.setKicked(id, list)) return UI.toast('Could not save', 'error');
    render();
    UI.toast(message, 'success');
  };
  const kickButton = (name, size) => smallButton('Kick', 'btn-kick', 'Kick ' + name, () => Admin.confirm({
    title: `Kick ${name}?`,
    text: size > 1 ? `All ${size} players of this team will be removed from the tournament.` : 'This player will be removed from the tournament.',
    reasons: ['Suspected cheating', 'Teaming', 'Fake details', 'Rule break'],
    action: 'Kick',
    done: reason => change([...Tournaments.kicked(id), { name, size, reason }], `${name} kicked (demo)`)
  }));

  const showKicked = () => {
    const list = Tournaments.kicked(id);
    $('kickedCard').hidden = !list.length;
    $('kicked').replaceChildren(...list.map(k => {
      const el = row(k.name, [k.size > 1 ? `${k.size} players` : 'Solo', k.reason].filter(Boolean).join(' · '));
      if (k.size > 1) el.prepend(logo(k.name));
      if (open()) el.append(smallButton('Add back', 'btn-back', `Add ${k.name} back`,
        () => {
          // Total players may have been lowered since the kick
          if (item.slots && Tournaments.joinedNow(item) + k.size > item.slots) return UI.toast('The tournament is full', 'error');
          change(Tournaments.kicked(id).filter(other => other.name !== k.name), `${k.name} added back (demo)`);
        }));
      return el;
    }));
  };

  const showPlayers = () => {
    const out = Tournaments.kicked(id).map(k => k.name);
    const query = $('search').value.trim().toLowerCase();
    const has = text => text.toLowerCase().includes(query);
    let blocks = [];
    if (event.teams) {
      blocks = event.teams.filter(team => !out.includes(team.name)).flatMap(team => {
        const players = has(team.name) ? team.players : team.players.filter(p => has(p[0]));
        if (!players.length) return [];
        const list = make('ul', 'history');
        list.append(...players.map(([name, role]) => row(name, '', role)));
        const head = make('div', 'team-head');
        const info = make('div', 'user-info');
        info.append(make('h4', 'team-name', team.name), make('p', 'user-email', `${team.players.length} players`));
        head.append(logo(team.name), info);
        if (open()) head.append(kickButton(team.name, team.players.length));
        // Each team sits in its own box
        const box = make('section', 'team');
        box.append(head, list);
        return [box];
      });
    } else {
      const names = (event.players || []).filter(name => !out.includes(name) && has(name));
      if (names.length) {
        const list = make('ul', 'history');
        list.append(...names.map(name => {
          const el = row(name, '', 'Solo');
          if (open()) el.append(kickButton(name, 1));
          return el;
        }));
        blocks = [list];
      }
    }
    $('players').replaceChildren(...blocks);
    const everyone = event.teams ? event.teams.map(t => t.name) : event.players || [];
    const none = everyone.every(name => out.includes(name));
    $('searchRow').hidden = none;
    $('noPlayers').hidden = blocks.length > 0;
    $('noPlayers').textContent = !none ? 'No player or team found.' : out.length ? 'Everyone who joined was kicked.' : 'No player has joined yet.';
  };

  // The big picture, and small ones to choose from when there are several
  const showImage = index => {
    $('art').src = Admin.art(item.images[index]);
    [...$('thumbs').children].forEach((thumb, i) => thumb.setAttribute('aria-pressed', String(i === index)));
  };

  const render = () => {
    item = Tournaments.all().find(t => t.id === id);
    $('thumbs').replaceChildren(...(item.images.length > 1 ? item.images : []).map((source, i) => {
      const thumb = make('button', 'thumb');
      thumb.type = 'button';
      thumb.setAttribute('aria-label', 'Show image ' + (i + 1));
      const picture = make('img', '');
      picture.src = Admin.art(source);
      picture.alt = '';
      thumb.append(picture);
      thumb.addEventListener('click', () => showImage(i));
      return thumb;
    }));
    showImage(0);
    $('mode').parentElement.hidden = !item.mode;
    $('stage').textContent = item.stage;
    $('stage').parentElement.hidden = !item.stage;
    $('placements').replaceChildren(...item.placements.map((points, i) => row(Tournaments.ordinal(i + 1) + ' Place', '', points + ' points')));
    $('noPlacements').hidden = item.placements.length > 0;
    $('sponsorLine').hidden = !item.sponsor;
    $('sponsor').textContent = item.sponsor;
    $('sponsorLogo').hidden = !item.sponsorLogo;
    if (item.sponsorLogo) $('sponsorLogo').src = Admin.logoArt(item.sponsorLogo);
    $('rules').replaceChildren(...item.rules.map(rule => make('li', '', rule)));
    $('noRules').hidden = item.rules.length > 0;
    $('tid').textContent = item.id;
    $('status').textContent = item.status;
    $('status').className = 'pill pill-' + item.status.toLowerCase();
    ['title', 'game', 'mode', 'map'].forEach(key => { $(key).textContent = item[key]; });
    $('date').textContent = Tournaments.date(item);
    $('time').textContent = Tournaments.time(item);
    $('prize').textContent = EventUI.money(item.prizePool);
    $('joined').textContent = `${Tournaments.players(item)} players joined`;
    $('track').hidden = !item.slots;
    $('track').setAttribute('aria-valuemax', item.slots);
    const present = Tournaments.joinedNow(item);
    $('track').setAttribute('aria-valuenow', present);
    $('fill').style.width = item.slots ? Math.min(100, present / item.slots * 100) + '%' : '0';
    $('edit').href = 'update.html?id=' + encodeURIComponent(item.id);
    ['roomId', 'roomKey'].forEach(key => {
      const value = key === 'roomId' ? item.room.id : item.room.key;
      $(key).textContent = value || 'Not added yet';
      $(key).classList.toggle('missing', !value);
      document.querySelector(`[data-copy="${key}"]`).hidden = !value;
    });

    const record = item.status === 'Completed' ? Tournaments.result(id) : null;
    const results = record ? record.rows : [];
    $('resultsCard').hidden = !results.length;
    $('results').replaceChildren(...results.map(r => row(r.place ? `${r.place}. ${r.name}` : r.name, `${r.kills} kills`, r.points + ' points')));
    // Results are given once the match has started
    $('resultLink').hidden = !(item.status === 'Ongoing' || item.status === 'Completed');
    $('resultLink').href = 'result.html?id=' + encodeURIComponent(item.id);
    showPlayers();
    showKicked();
  };

  document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($(button.dataset.copy).textContent);
      UI.toast(button.dataset.label + ' copied', 'success');
    } catch (error) {
      UI.toast('Could not copy', 'error');
    }
  }));
  $('search').addEventListener('input', showPlayers);
  // Runs on first load and when coming back from the update page
  window.addEventListener('pageshow', () => {
    render();
    Admin.flash('tourFlash');
  });
})();

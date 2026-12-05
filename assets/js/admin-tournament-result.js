/* Admin: give a tournament its result, and view it (result.html?id=TRN-1001) */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;
  const id = new URLSearchParams(location.search).get('id');
  if (!Tournaments.all().some(t => t.id === id)) return location.replace('index.html');
  let item;
  let record;
  let playing;
  let draft; // { perKill, rows: [{ name, place, players: [{ name, role, kills }] }] } while the form is open
  let before;

  const badge = name => {
    if (playing.team) return Admin.teamLogo(name);
    const el = make('span', 'user-avatar', name.charAt(0).toUpperCase());
    el.setAttribute('aria-hidden', 'true');
    return el;
  };
  const placeName = place => place ? Tournaments.ordinal(place) + ' Place' : 'No place';
  const placePoints = place => item.placements[place - 1] || 0;
  // The places that can be chosen: the tournament's placement points, or one for each entry if none are set
  const places = () => Array.from({ length: item.placements.length || draft.rows.length }, (_, i) => i + 1);
  // Kills belong to players; a team's kills are its players' kills added up
  const kills = row => row.players.reduce((sum, p) => sum + Number(p.kills || 0), 0);
  const total = row => placePoints(row.place) + kills(row) * Number(draft.perKill || 0);
  const count = n => `${n} ${n === 1 ? 'kill' : 'kills'}`;

  const standing = r => {
    const el = make('li', r.place === 1 ? 'standing winner' : 'standing');
    const head = make('div', 'standing-head');
    const info = make('div', 'user-info');
    info.append(make('p', 'user-name', r.name), make('p', 'user-email', count(r.kills)));
    head.append(make('span', 'standing-place', r.place ? Tournaments.ordinal(r.place) : '-'), badge(r.name), info, make('span', 'standing-points', r.points + ' points'));
    el.append(head);
    if (playing.team && r.players) {
      const list = make('ul', 'standing-players');
      list.append(...r.players.map(p => {
        const line = make('li', 'standing-player');
        line.append(make('span', 'standing-name', p.name), make('span', '', count(p.kills)));
        return line;
      }));
      el.append(list);
    }
    return el;
  };

  const complete = () => draft.perKill !== '' && draft.rows.some(r => r.place === 1);

  const update = () => {
    $('needFirst').hidden = draft.rows.some(r => r.place === 1);
    draft.rows.forEach((r, i) => {
      const card = $('scores').children[i];
      card.querySelector('.score-total').textContent = total(r) + ' points';
      card.querySelector('.score-kills').textContent = count(kills(r));
      const pick = card.querySelector('.place-pick');
      pick.querySelector('.place-name').textContent = r.place ? placeName(r.place) : 'Select place';
      pick.querySelector('.place-note').textContent = r.place ? placePoints(r.place) + ' points' : '';
      pick.classList.toggle('empty', !r.place);
      pick.setAttribute('aria-label', `Place of ${r.name}: ${r.place ? placeName(r.place) : 'not selected'}`);
    });
    $('save').disabled = !complete() || Boolean(record) && JSON.stringify(draft) === before;
  };

  const pickPlace = row => Admin.choose({
    title: 'Place of ' + row.name,
    options: [{ value: 0, label: 'No place', selected: !row.place }, ...places().map(place => {
      const holder = draft.rows.find(r => r !== row && r.place === place);
      return { value: place, label: placeName(place), note: holder ? holder.name : placePoints(place) + ' points', disabled: Boolean(holder), selected: row.place === place };
    })],
    done: value => {
      row.place = value;
      update();
    }
  });

  // One player's kill box
  const killBox = player => {
    const input = make('input', 'score-input');
    Object.assign(input, { type: 'text', inputMode: 'numeric', maxLength: 3, autocomplete: 'off', enterKeyHint: 'done', placeholder: '0', value: player.kills });
    input.setAttribute('aria-label', 'Kills of ' + player.name);
    input.addEventListener('input', () => {
      input.value = player.kills = input.value.replace(/\D/g, '').slice(0, 3);
      update();
    });
    return input;
  };

  const scoreCard = r => {
    const el = make('li', 'score');
    const head = make('div', 'score-head');
    const info = make('div', 'user-info');
    info.append(make('p', 'score-name', r.name), make('p', 'user-email score-kills'));
    head.append(badge(r.name), info, make('span', 'score-total'));
    const pick = make('button', 'place-pick');
    pick.type = 'button';
    const chevron = make('span', 'icon icon-chevron-down');
    chevron.setAttribute('aria-hidden', 'true');
    pick.append(make('span', 'place-name'), make('span', 'place-note'), chevron);
    pick.addEventListener('click', () => pickPlace(r));
    const list = make('ul', 'kill-list');
    list.append(...r.players.map(p => {
      const line = make('li', 'kill-row');
      const who = make('div', 'user-info');
      who.append(make('p', 'user-name', playing.team ? p.name : 'Kills'));
      if (p.role) who.append(make('p', 'user-email', p.role));
      line.append(who, killBox(p));
      return line;
    }));
    el.append(head, pick, list);
    return el;
  };

  // Shows the entries that match the search. If only some players of a team match, only they are listed
  const filter = () => {
    const query = $('search').value.trim().toLowerCase();
    const has = text => text.toLowerCase().includes(query);
    const editing = !$('resultForm').hidden;
    const rows = editing ? draft.rows : record.rows;
    const cards = [...$(editing ? 'scores' : 'standings').children];
    let found = 0;
    rows.forEach((r, i) => {
      const whole = has(r.name);
      const players = playing.team && r.players || [];
      const show = whole || players.some(p => has(p.name));
      cards[i].hidden = !show;
      cards[i].querySelectorAll('.kill-row, .standing-player').forEach((line, j) => { line.hidden = !whole && !has(players[j] ? players[j].name : r.name); });
      if (show) found += 1;
    });
    $('noMatch').hidden = found > 0;
    $('view').hidden = editing || !found;
  };
  // Each time the form or the standings open, the search starts empty
  const searchable = () => {
    $('searchRow').hidden = false;
    $('search').value = '';
    $('search').dispatchEvent(new Event('input'));
  };

  const edit = () => {
    const saved = name => record && record.rows.find(r => r.name === name);
    // An update starts from the saved standings, best first
    const order = name => record ? record.rows.findIndex(r => r.name === name) >>> 0 : 0;
    const names = playing.names.slice().sort((a, b) => order(a) - order(b));
    const limit = item.placements.length || names.length;
    draft = {
      perKill: String(record ? record.perKill : 1),
      rows: names.map(name => {
        const old = saved(name);
        const members = playing.team ? playing.members(name) : [{ name }];
        return {
          name,
          // A place that is no longer on the list has to be chosen again
          place: old && old.place <= limit ? old.place : 0,
          players: members.map(m => {
            const was = old && (playing.team ? (old.players || []).find(p => p.name === m.name) : old);
            return { name: m.name, role: m.role || '', kills: was ? String(was.kills) : '' };
          })
        };
      })
    };
    before = JSON.stringify(draft);
    $('perKill').value = draft.perKill;
    $('placementNote').textContent = item.placements.length
      ? 'Places and their points come from this tournament\u2019s placement points.'
      : 'No placement points are set, so only kills give points.';
    $('placementLink').href = 'update.html?id=' + encodeURIComponent(id);
    $('scores').replaceChildren(...draft.rows.map(scoreCard));
    $('save').textContent = record ? 'Update' : 'Create';
    $('completes').hidden = item.status === 'Completed';
    $('view').hidden = true;
    $('resultForm').hidden = false;
    update();
    searchable();
  };

  const render = () => {
    item = Tournaments.all().find(t => t.id === id);
    record = Tournaments.result(id);
    playing = Tournaments.participants(id);
    $('tid').textContent = item.id;
    $('status').textContent = item.status;
    $('status').className = 'pill pill-' + item.status.toLowerCase();
    $('title').textContent = item.title;
    $('meta').textContent = [item.game, item.mode, item.map, Tournaments.date(item)].filter(Boolean).join(' · ');
    $('back').href = 'detail.html?id=' + encodeURIComponent(id);

    const started = item.status === 'Ongoing' || item.status === 'Completed';
    const message = !started ? (item.status === 'Cancelled' ? 'This tournament was cancelled, so it has no result.' : 'The result can be given once the match starts.')
      : !record && !playing.names.length ? 'No player has joined, so there is nothing to score.' : '';
    $('message').hidden = !message;
    $('messageText').textContent = message;
    $('resultForm').hidden = true;
    $('view').hidden = true;
    $('searchRow').hidden = true;
    $('noMatch').hidden = true;
    if (message) return;
    if (!record) return edit();
    $('view').hidden = false;
    $('standings').replaceChildren(...record.rows.map(standing));
    $('change').hidden = !playing.names.length;
    searchable();
  };

  $('perKill').addEventListener('input', () => {
    draft.perKill = $('perKill').value = $('perKill').value.replace(/\D/g, '').slice(0, 2);
    update();
  });
  $('search').addEventListener('input', filter);
  // The keyboard's Search key only closes the keyboard
  $('search').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  $('change').addEventListener('click', () => {
    edit();
    document.querySelector('.content').scrollTop = 0;
  });
  // Cancel goes back to the standings, or to the tournament when there are none yet
  $('cancel').addEventListener('click', () => {
    if (record) return render();
    $('back').click();
  });
  // The keyboard's Done key only closes the keyboard
  $('resultForm').addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    e.target.blur();
  });

  const publish = () => UI.load($('save'), () => {
    const next = {
      perKill: Number(draft.perKill),
      rows: draft.rows.map(r => ({
        name: r.name, place: r.place, kills: kills(r), points: total(r),
        ...(playing.team ? { players: r.players.map(p => ({ name: p.name, kills: Number(p.kills || 0) })) } : {})
      }))
    };
    const updated = Boolean(record);
    if (!Tournaments.setResult(id, next) || (item.status !== 'Completed' && !Tournaments.save({ ...item, status: 'Completed' }))) return UI.toast('Could not save', 'error');
    render();
    document.querySelector('.content').scrollTop = 0;
    UI.toast(updated ? 'Result updated (demo)' : 'Result created (demo)', 'success');
  });
  $('resultForm').addEventListener('submit', e => {
    e.preventDefault();
    if ($('save').disabled || $('save').classList.contains('loading')) return;
    document.activeElement.blur();
    if (item.status === 'Completed') return publish();
    Admin.confirm({
      title: 'Create the result?',
      text: 'This tournament will be marked Completed. Teams can no longer be kicked.',
      action: 'Create',
      tone: 'btn-blue',
      done: publish
    });
  });
  // Runs on first load and when coming back from another page
  window.addEventListener('pageshow', render);
})();

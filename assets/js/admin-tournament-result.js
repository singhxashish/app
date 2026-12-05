/* Admin: give a tournament its result, and view it (result.html?id=TRN-1001) */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;
  const id = new URLSearchParams(location.search).get('id');
  if (!Tournaments.all().some(t => t.id === id)) return location.replace('index.html');
  let item;
  let record;
  let playing;
  let draft; // { perKill, rows: [{ name, place, kills }] } while the form is open
  let before;

  const badge = name => {
    if (playing.team) return Admin.teamLogo(name);
    const el = make('span', 'user-avatar', name.charAt(0).toUpperCase());
    el.setAttribute('aria-hidden', 'true');
    return el;
  };
  // Placement points for the final place, plus the points for kills
  const total = row => (item.placements[Number(row.place) - 1] || 0) + Number(row.kills || 0) * Number(draft.perKill || 0);

  const standing = r => {
    const el = make('li', r.place === 1 ? 'entry standing winner' : 'entry standing');
    const info = make('div', 'user-info');
    info.append(make('p', 'user-name', r.name), make('p', 'user-email', `${r.kills} ${r.kills === 1 ? 'kill' : 'kills'}`));
    el.append(make('span', 'standing-place', Tournaments.ordinal(r.place)), badge(r.name), info, make('span', 'standing-points', r.points + ' points'));
    return el;
  };

  // What is still wrong with the form, or '' when it can be saved
  const problem = () => {
    const rows = draft.rows;
    const places = rows.map(r => Number(r.place));
    const bad = rows.find(r => r.place !== '' && (Number(r.place) < 1 || Number(r.place) > rows.length));
    if (bad) return `${bad.name}: place must be 1 to ${rows.length}`;
    const twice = places.find((p, i) => p && places.indexOf(p) !== i);
    if (twice) return `${Tournaments.ordinal(twice)} place is given twice`;
    return '';
  };
  const complete = () => draft.perKill !== '' && draft.rows.every(r => r.place !== '' && r.kills !== '') && !problem();

  const update = () => {
    $('error').textContent = problem();
    $('error').hidden = !problem();
    draft.rows.forEach((r, i) => { $('scores').children[i].querySelector('.score-total').textContent = total(r) + ' points'; });
    $('save').disabled = !complete() || Boolean(record) && JSON.stringify(draft) === before;
  };

  const number = (label, value, length, change) => {
    const box = make('label', 'score-field');
    const input = make('input', 'score-input');
    Object.assign(input, { type: 'text', inputMode: 'numeric', maxLength: length, autocomplete: 'off', enterKeyHint: 'done', value });
    input.setAttribute('aria-label', label);
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, length);
      change(input.value);
      update();
    });
    box.append(make('span', 'score-label', label.split(' of ')[0]), input);
    return box;
  };

  const scoreCard = r => {
    const el = make('li', 'score');
    const head = make('div', 'score-head');
    head.append(badge(r.name), make('p', 'score-name', r.name), make('span', 'score-total'));
    const fields = make('div', 'score-fields');
    fields.append(
      number('Place of ' + r.name, r.place, 3, v => { r.place = v; }),
      number('Kills of ' + r.name, r.kills, 3, v => { r.kills = v; }));
    el.append(head, fields);
    return el;
  };

  const edit = () => {
    const saved = name => record && record.rows.find(r => r.name === name);
    // An update starts from the saved standings, best first
    const names = playing.names.slice().sort((a, b) => (saved(a) ? saved(a).place : 999) - (saved(b) ? saved(b).place : 999));
    draft = {
      perKill: String(record ? record.perKill : 1),
      rows: names.map(name => ({ name, place: saved(name) ? String(saved(name).place) : '', kills: saved(name) ? String(saved(name).kills) : '' }))
    };
    before = JSON.stringify(draft);
    $('perKill').value = draft.perKill;
    $('placementNote').textContent = item.placements.length
      ? 'Placement points: ' + item.placements.map((p, i) => `${Tournaments.ordinal(i + 1)} ${p}`).join(', ')
      : 'No placement points are set, so only kills give points.';
    $('placementLink').href = 'update.html?id=' + encodeURIComponent(id);
    $('scores').replaceChildren(...draft.rows.map(scoreCard));
    $('save').textContent = record ? 'Update' : 'Create';
    $('completes').hidden = item.status === 'Completed';
    $('view').hidden = true;
    $('resultForm').hidden = false;
    update();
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
    if (message) return;
    if (!record) return edit();
    $('view').hidden = false;
    $('standings').replaceChildren(...record.rows.map(standing));
    $('change').hidden = !playing.names.length;
  };

  $('perKill').addEventListener('input', () => {
    draft.perKill = $('perKill').value = $('perKill').value.replace(/\D/g, '').slice(0, 2);
    update();
  });
  $('change').addEventListener('click', edit);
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
      rows: draft.rows.map(r => ({ name: r.name, place: Number(r.place), kills: Number(r.kills), points: total(r) }))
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

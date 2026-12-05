/* Admin: the tournament form, used by create.html and update.html?id=TRN-1001 */
(() => {
  const $ = x => document.getElementById(x);
  const updating = Boolean($('statuses'));
  const id = new URLSearchParams(location.search).get('id');
  const item = updating ? Tournaments.all().find(t => t.id === id) : null;
  if (updating && !item) return location.replace('index.html');

  const form = $('tourForm');
  const field = name => form.elements.namedItem(name);
  const picked = { game: item ? item.game : '', mode: item ? item.mode : '', stage: item ? item.stage : '', status: item ? item.status : 'Upcoming' };
  const images = Admin.gallery(form, item ? item.images : []);
  const logo = Admin.logoPicker(form, item ? item.sponsorLogo : '');

  // One chip of the group is chosen at a time. An optional one can be tapped off again.
  // The form's own click listener then updates the button
  const chips = (box, key, names, optional) => $(box).append(...names.map(name => {
    const button = Admin.make('button', 'filter', name);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(picked[key] === name));
    button.addEventListener('click', () => {
      picked[key] = optional && picked[key] === name ? '' : name;
      [...$(box).children].forEach(other => other.setAttribute('aria-pressed', String(other.textContent === picked[key])));
    });
    return button;
  }));
  // Active games, plus the tournament's own game if it was switched off later
  const games = Games.all().filter(g => g.active).map(g => g.name);
  if (item && !games.includes(item.game)) games.push(item.game);
  chips('games', 'game', games);
  chips('stages', 'stage', ['Weekly', 'Grand Finale'], true);
  // Mode, total players and the room are only on the update page
  if (updating) chips('modes', 'mode', ['Solo', 'Duo', 'Squad', '5v5'], true);
  if (updating) chips('statuses', 'status', ['Upcoming', 'Ongoing', 'Completed', 'Cancelled']);

  // Points for each final placement, 1st downwards. A new tournament starts with three empty rows
  const points = item && item.placements.length ? item.placements.map(String) : ['', '', ''];
  const maxPlacings = 25;
  const showPlacings = () => {
    $('placings').replaceChildren(...points.map((value, i) => {
      const name = Tournaments.ordinal(i + 1) + ' Place';
      const row = Admin.make('li', 'placing');
      const input = Admin.make('input', 'placing-input');
      Object.assign(input, { type: 'text', inputMode: 'numeric', maxLength: 4, autocomplete: 'off', enterKeyHint: 'done', placeholder: 'Points', value });
      input.setAttribute('aria-label', name + ' points');
      input.addEventListener('input', () => {
        input.value = points[i] = input.value.replace(/\D/g, '').slice(0, 4);
      });
      const remove = Admin.make('button', 'placing-remove');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Remove ' + name);
      remove.disabled = points.length === 1;
      remove.append(Admin.make('span', 'icon icon-x-mark'));
      remove.addEventListener('click', () => {
        points.splice(i, 1);
        showPlacings();
      });
      row.append(Admin.make('span', 'placing-name', name), input, remove);
      return row;
    }));
    $('addPlacing').hidden = points.length >= maxPlacings;
  };
  $('addPlacing').addEventListener('click', () => {
    points.push('');
    showPlacings();
    $('placings').lastElementChild.querySelector('input').focus();
  });
  showPlacings();
  // Empty rows at the end are left out; an empty one between two filled ones is a mistake
  const placements = () => {
    let end = points.length;
    while (end && points[end - 1] === '') end -= 1;
    return points.slice(0, end);
  };
  const missing = () => placements().indexOf('');
  const showMissing = () => {
    const at = missing();
    $('placingError').hidden = at < 0;
    $('placingError').textContent = at < 0 ? '' : `Enter points for ${Tournaments.ordinal(at + 1)} Place`;
  };
  form.addEventListener('input', showMissing);
  form.addEventListener('click', showMissing);

  if (item) {
    field('season').value = item.season;
    field('title').value = item.title;
    field('map').value = item.map;
    field('date').value = Tournaments.inputDate(item);
    field('time').value = Tournaments.time(item);
    field('slots').value = item.slots || '';
    field('prize').value = item.prizePool;
    field('roomId').value = item.room.id;
    field('roomKey').value = item.room.key;
    field('about').value = item.about || '';
    field('rules').value = item.rules.join('\n');
    field('sponsor').value = item.sponsor;
  }

  // Number boxes take digits only; the date and time add their own separators
  const shape = (name, tidy) => field(name).addEventListener('input', () => {
    const value = tidy(field(name).value.replace(/\D/g, ''));
    if (value !== field(name).value) field(name).value = value;
  });
  shape('date', d => [d.slice(0, 2), d.slice(2, 4), d.slice(4, 8)].filter(Boolean).join('-'));
  shape('time', d => [d.slice(0, 2), d.slice(2, 4)].filter(Boolean).join(':'));
  if (updating) shape('slots', d => d.slice(0, 4));
  shape('prize', d => d.slice(0, 8));
  shape('season', d => d.replace(/^0+/, '').slice(0, 3));
  if (updating) shape('roomId', d => d.slice(0, 12));

  // "19-12-2026" to "2026-12-19", or '' if there is no such day
  const isoDay = text => {
    const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(text);
    if (!m) return '';
    const iso = `${m[3]}-${m[2]}-${m[1]}`;
    const day = new Date(iso + 'T00:00:00Z');
    return !isNaN(day) && day.toISOString().startsWith(iso) && Number(m[3]) >= 2000 ? iso : '';
  };
  const isTime = text => /^([01]\d|2[0-3]):[0-5]\d$/.test(text);
  const startTime = () => `${isoDay(field('date').value)}T${field('time').value}:00+05:30`;
  const joined = item ? item.joined : 0;

  Object.assign(Validate, {
    tourTitle: v => v.trim().length >= 3 ? '' : 'Enter the title',
    map: v => v.trim().length >= 2 ? '' : 'Enter the map',
    date: v => {
      if (!isoDay(v)) return 'Enter a real date';
      // A new tournament cannot start in the past
      return !updating && new Date(isoDay(v) + 'T23:59:59+05:30') < Date.now() ? 'Choose today or later' : '';
    },
    time: v => {
      if (!isTime(v)) return 'Use 00:00 to 23:59';
      return !updating && isoDay(field('date').value) && new Date(startTime()) <= Date.now() ? 'This time has passed' : '';
    },
    slots: v => !v ? '' : Number(v) < 2 ? 'At least 2 players' : Number(v) < joined ? `${joined} already joined` : '',
    prize: v => v !== '' ? '' : 'Enter the prize pool',
    // A logo needs the sponsor's name beside it
    sponsor: v => logo() && !v.trim() ? 'Enter the sponsor name' : '',
    roomId: v => !v || v.length >= 4 ? '' : 'At least 4 digits',
    roomKey: v => !v || v.trim().length >= 4 ? '' : 'At least 4 characters'
  });

  const read = () => ({
    title: field('title').value.trim(),
    game: picked.game,
    mode: picked.mode,
    season: field('season').value,
    stage: picked.stage,
    placements: placements().map(v => v === '' ? '' : Number(v)),
    map: field('map').value.trim(),
    startTime: isoDay(field('date').value) && isTime(field('time').value) ? startTime() : '',
    slots: updating ? Number(field('slots').value) : 0,
    prizePool: Number(field('prize').value),
    status: picked.status,
    images: images(),
    about: field('about').value.trim(),
    rules: field('rules').value.split('\n').map(r => r.trim()).filter(Boolean),
    sponsor: field('sponsor').value.trim(),
    sponsorLogo: logo(),
    room: updating ? { id: field('roomId').value, key: field('roomKey').value.trim() } : { id: '', key: '' }
  });
  const before = JSON.stringify(read());
  // Needs an image and a game; an update also needs something changed
  Validate.watch(form, () => Boolean(images().length && picked.game) && missing() < 0 && (!updating || JSON.stringify(read()) !== before));

  // Say why the button is off when a logo has no name yet
  $('logoFile').addEventListener('change', () => field('sponsor').focus());

  let saved = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (saved || $('save').disabled || missing() >= 0 || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('save'), () => {
      const next = { id: item ? item.id : Tournaments.nextId(), joined, ...read() };
      if (!Tournaments.save(next)) return UI.toast('Could not save. Try fewer images', 'error');
      saved = true;
      Admin.toList('tourFlash', updating ? 'Tournament updated (demo)' : 'Tournament created (demo)');
    });
  });
  // Coming back to a form that was already saved starts it fresh
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

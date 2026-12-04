/* Tournament registration. Opens with register.html?id=<tournament id>
   Demo: the details are kept only in this browser tab. */
(() => {
  const id = new URLSearchParams(location.search).get('id');
  const event = EVENTS.find(e => e.id === id);
  if (!event) { location.replace('index.html'); return; }
  const detail = 'detail.html?id=' + event.id;
  if (event.status !== 'Upcoming' || UI.store.get('joined-' + event.id)) { location.replace(detail); return; }

  const $ = x => document.getElementById(x);
  const form = $('regForm');
  $('back').href = detail;
  $('art').src = EventUI.art(event);
  // The whole cover art stays visible, so the space around it takes the art's own colour
  $('cover').style.background = { target: '#2563EB', zone: '#0B1220', shield: '#1D4ED8', cup: '#0B1220' }[event.image];
  const status = $('status');
  status.textContent = event.status;
  status.className = 'badge badge-' + event.status.toLowerCase();
  const info = { title: event.title, game: event.game, mode: event.mode, map: event.map,
    pool: EventUI.prize(event), date: EventUI.date(event), time: EventUI.time(event) };
  Object.entries(info).forEach(([key, value]) => { $(key).textContent = value; });

  const isTeam = Boolean(event.teams);
  const riot = event.game === 'Valorant';
  const idLabel = riot ? 'Riot ID (name#tag)' : 'Game UID';
  const idAttrs = riot ? 'data-rule="riotId" maxlength="22"' : 'data-rule="gameUid" inputmode="numeric" maxlength="12"';

  const field = (inputId, label, icon, attrs) => `
    <div class="field">
      <div class="control">
        ${EventUI.icon(icon)}
        <input id="${inputId}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" placeholder=" " ${attrs}>
        <label class="label" for="${inputId}">${label}</label>
      </div>
      <p class="error" role="alert"></p>
    </div>`;

  const player = (i, role) => `
    <section class="member">
      <div class="member-head">
        <h2 class="member-title">${isTeam ? 'Player ' + (i + 1) + (i === 0 ? ' (You)' : '') : 'Your details'}</h2>
        ${role ? '<span class="role' + (role === 'IGL' ? ' role-lead' : '') + '">' + role + '</span>' : ''}
      </div>
      ${field('name' + i, 'In-game name', 'user', 'data-rule="ign" maxlength="20" data-name')}
      ${field('uid' + i, idLabel, 'identification', idAttrs + ' data-id')}
    </section>`;

  const roles = isTeam ? event.roles : [''];
  $('fields').innerHTML =
    (isTeam ? '<section class="member">' + field('team', 'Team name', 'user-group', 'data-rule="teamName" maxlength="24"') + '</section>' : '') +
    roles.map((role, i) => player(i, role)).join('');

  const inputs = [...form.querySelectorAll('input')];
  inputs[inputs.length - 1].setAttribute('enterkeyhint', 'go');

  // Rules used only on this page
  const clean = v => v.trim().toLowerCase();
  const repeated = (v, selector) => [...form.querySelectorAll(selector)].filter(i => clean(i.value) === clean(v)).length > 1;
  Object.assign(Validate, {
    teamName: v => v.trim().length < 3 ? 'Enter a team name (at least 3 characters)'
      : event.teams.some(t => clean(t.name) === clean(v)) ? 'This team name is already taken' : '',
    ign: v => v.trim().length < 2 ? 'Enter the in-game name'
      : repeated(v, '[data-name]') ? 'This name is already used in your team' : '',
    gameUid: v => !/^\d{6,12}$/.test(v.trim()) ? 'Enter a 6 to 12 digit UID'
      : repeated(v, '[data-id]') ? 'This UID is already used in your team' : '',
    riotId: v => !/^[^#]{3,16}#[A-Za-z0-9]{3,5}$/.test(v.trim()) ? 'Enter Riot ID like name#tag'
      : repeated(v, '[data-id]') ? 'This Riot ID is already used in your team' : ''
  });

  const terms = $('terms');
  const agreed = () => terms.getAttribute('aria-checked') === 'true';
  terms.addEventListener('click', () => {
    terms.setAttribute('aria-checked', !agreed());
    UI.setError(terms, '');
  });

  Validate.watch(form, agreed);

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!Validate.form(form) || !agreed()) return;
    document.activeElement.blur();
    UI.load(form.querySelector('[type=submit]'), () => {
      const players = roles.map((role, i) => [$('name' + i).value.trim(), role, $('uid' + i).value.trim()]);
      UI.store.set('registration-' + event.id, JSON.stringify({ team: isTeam ? $('team').value.trim() : '', players }));
      UI.store.set('joined-' + event.id, '1');
      UI.store.set('flash', 'Registration successful (demo)');
      location.replace(detail);
    });
  });
})();

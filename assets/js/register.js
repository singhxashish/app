/* Tournament registration. Opens with register.html?id=<tournament id>
   Team modes: the IGL creates the team and invites the others; each invited player opens
   register.html?id=..&team=..&slot=..&by=.. and fills in their own details.
   Demo: there is no server, so the details are kept only in this browser. */
(() => {
  const params = new URLSearchParams(location.search);
  const event = EVENTS.find(e => e.id === params.get('id'));
  if (!event) { location.replace('index.html'); return; }
  const detail = 'detail.html?id=' + event.id;
  const isTeam = Boolean(event.teams);
  const roles = isTeam ? event.roles : [''];
  const key = 'registration-' + event.id;
  const load = () => { try { return JSON.parse(UI.keep.get(key)); } catch (error) { return null; } };
  const save = entry => { UI.keep.set(key, JSON.stringify(entry)); UI.keep.set('joined-' + event.id, '1'); };
  let saved = load();

  const slot = Number(params.get('slot'));
  const inviteTeam = (params.get('team') || '').trim().slice(0, 24);
  const inviter = (params.get('by') || '').trim().slice(0, 20);
  const invited = isTeam && Boolean(inviteTeam) && Number.isInteger(slot) && slot > 0 && slot < roles.length;
  const inviteId = item => item.team + '|' + item.slot;
  const link = { team: inviteTeam, by: inviter, slot };
  // An invite stays open until that spot in that team is filled
  const open = invited && (!saved || (saved.team === inviteTeam && !saved.players[slot]));
  // The join form comes only after "Accept"; the link alone shows the invitation
  const acceptKey = 'accepted-' + event.id;
  const joining = open && UI.store.get(acceptKey) === inviteId(link);
  if (joining) UI.store.set(acceptKey, '');
  let pending = open && !joining && event.status === 'Upcoming';
  if ((joining || !saved) && event.status !== 'Upcoming') { location.replace(detail); return; }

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

  function make(tag, className, content) {
    const el = document.createElement(tag);
    el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }

  const riot = event.game === 'Valorant';

  async function invite(entry, index) {
    const url = new URL('register.html', location.href);
    url.search = new URLSearchParams({ id: event.id, team: entry.team, slot: index, by: entry.players[0][0] });
    try {
      if (navigator.share) {
        await navigator.share({ title: event.title, text: 'Join ' + entry.team + ' as ' + roles[index], url: url.href });
        return;
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(url.href);
      UI.toast('Invite link copied', 'success');
    } catch (error) {
      UI.toast('Could not share the invite', 'error');
    }
  }

  // Invitations: the demo ones of this tournament plus the invite links opened in this browser
  const readList = name => { try { return JSON.parse(UI.keep.get(name + '-' + event.id)) || []; } catch (error) { return []; } };
  const writeList = (name, list) => UI.keep.set(name + '-' + event.id, JSON.stringify(list));
  if (open && !saved) {
    writeList('invites', readList('invites').filter(i => inviteId(i) !== inviteId(link)).concat(link));
    writeList('declined', readList('declined').filter(x => x !== inviteId(link)));
  }
  function openInvites() {
    const declined = readList('declined');
    const all = new Map((event.invites || []).concat(readList('invites')).map(i => [inviteId(i), i]));
    return [...all.values()].filter(i => !declined.includes(inviteId(i)) && i.slot > 0 && i.slot < roles.length)
      .sort((a, b) => (pending && inviteId(b) === inviteId(link)) - (pending && inviteId(a) === inviteId(link)));
  }

  function inviteCard(item) {
    const card = make('article', 'team');
    const head = make('header', 'team-head');
    head.append(make('h3', 'team-name', item.team), make('span', 'role', roles[item.slot]));
    const body = make('div', 'invite-body');
    const actions = make('div', 'invite-actions');
    const decline = make('button', 'btn btn-outline', 'Decline');
    const accept = make('button', 'btn', 'Accept');
    decline.type = accept.type = 'button';
    decline.addEventListener('click', () => {
      writeList('declined', readList('declined').concat(inviteId(item)));
      if (inviteId(item) === inviteId(link)) pending = false;
      showInvites();
      UI.toast('Invitation declined');
    });
    // Accepting opens the join form, the same one an invite link opens
    accept.addEventListener('click', () => {
      UI.store.set(acceptKey, inviteId(item));
      location.href = 'register.html?' + new URLSearchParams({ id: event.id, team: item.team, slot: item.slot, by: item.by });
    });
    actions.append(decline, accept);
    body.append(make('p', 'info-sub', item.by ? 'Invited by ' + item.by : 'You are invited to this team'), actions);
    card.append(head, body);
    return card;
  }

  function showInvites() {
    // With a team already here (IGL testing the link in the same browser) only that link is listed
    const items = event.status !== 'Upcoming' ? [] : !saved ? openInvites() : pending ? [link] : [];
    const message = saved ? 'You are already in a team for this tournament.' : 'No invitations yet.';
    $('invitations').replaceChildren(...(items.length ? items.map(inviteCard) : [make('p', 'empty', message)]));
    $('inviteCount').textContent = items.length;
    $('inviteCount').hidden = !items.length;
  }

  const tabs = [$('tab-team'), $('tab-invites')];
  function openTab(tab) {
    tabs.forEach(t => {
      t.setAttribute('aria-selected', t === tab);
      $(t.getAttribute('aria-controls')).hidden = t !== tab;
    });
    const bar = form.querySelector('.book-bar');
    if (bar) bar.hidden = tab !== tabs[0];
    document.activeElement.blur();
    form.querySelector('.screen').scrollTop = 0;
  }
  tabs.forEach(tab => tab.addEventListener('click', () => openTab(tab)));

  // Team modes get the two tabs; the first one is renamed once there is a team
  function showTabs(label) {
    if (!isTeam) return;
    tabs[0].textContent = label;
    $('regTabs').hidden = false;
    showInvites();
  }

  // Room details: only for a confirmed registration, from 15 minutes before the start
  const unlockAt = new Date(event.startTime).getTime() - 15 * 60 * 1000;
  const roomUnlocked = () => Boolean(event.roomOpen) || event.status === 'Ongoing' || Date.now() >= unlockAt;

  function roomRow(label, value) {
    const row = make('li', '');
    const text = make('div', 'player-info');
    text.append(make('p', 'info-sub', label), make('p', 'room-value', value));
    const copy = make('button', 'copy-btn');
    copy.type = 'button';
    copy.setAttribute('aria-label', 'Copy ' + label);
    copy.innerHTML = EventUI.icon('square-2-stack');
    let timer;
    const state = done => {
      copy.classList.toggle('copied', done);
      copy.innerHTML = EventUI.icon(done ? 'clipboard-document-check' : 'square-2-stack');
    };
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(value);
        state(true);
        clearTimeout(timer);
        timer = setTimeout(() => state(false), 2000);
        UI.toast(label + ' copied', 'success');
      } catch (error) {
        UI.toast('Could not copy the ' + label, 'error');
      }
    });
    row.append(text, copy);
    return row;
  }

  function roomCard() {
    const card = make('article', 'team room');
    const head = make('header', 'team-head');
    head.append(make('h3', 'team-name', 'Room Details'));
    card.append(head);
    if (roomUnlocked()) {
      const list = make('ul', 'players');
      list.append(roomRow('Room ID', event.room.id), roomRow('Room Key', event.room.key));
      card.append(list);
      return card;
    }
    const locked = make('div', 'room-locked');
    locked.innerHTML = EventUI.icon('lock-closed');
    const from = { startTime: new Date(unlockAt).toISOString() };
    const text = make('div', 'player-info');
    text.append(make('p', 'player-name', 'Unlocks 15 minutes before the match'),
      make('p', 'info-sub', EventUI.date(from) + ', ' + EventUI.time(from)));
    locked.append(text);
    card.append(locked);
    return card;
  }
  let unlockTimer;

  // Replaces the form with the registration state and the team.
  // The badge at the top keeps showing the tournament's own status.
  let viewer = null;
  function showTeam(entry, me) {
    viewer = me;
    const joined = entry.players.filter(Boolean).length;
    const complete = joined === roles.length;

    const state = make('div', 'confirmed' + (complete ? '' : ' waiting'));
    state.innerHTML = EventUI.icon(complete ? 'check-circle' : 'clock');
    const note = make('div', 'confirmed-text');
    note.append(make('h2', 'confirmed-title', complete ? 'Registration Confirmed' : 'Waiting for Players'),
      make('p', 'info-sub', !complete ? joined + ' of ' + roles.length + ' players joined'
        : isTeam ? 'Your team is registered' : 'You are registered'));
    state.append(note);

    const card = make('article', 'team');
    const head = make('header', 'team-head');
    head.append(make('h3', 'team-name', entry.team || 'Your details'),
      make('span', 'info-sub', joined + (joined === 1 ? ' player' : ' players')));

    const list = make('ul', 'players');
    roles.forEach((role, i) => {
      const player = entry.players[i];
      const li = make('li', player ? '' : 'open-slot');
      const text = make('div', 'player-info');
      let end = role ? make('span', 'role' + (role === 'IGL' ? ' role-lead' : ''), role) : null;
      if (player) {
        const [name, , uid] = player;
        text.append(make('p', 'player-name', name + (i === me ? ' (You)' : '')));
        if (uid) text.append(make('p', 'info-sub', (riot ? 'Riot ID ' : 'UID ') + uid));
      } else {
        text.append(make('p', 'player-name', role), make('p', 'info-sub', 'Not joined yet'));
        end = null;
        // Only the IGL sends invites
        if (me === 0) {
          end = make('button', 'invite', 'Invite');
          end.type = 'button';
          end.setAttribute('aria-label', 'Invite ' + role);
          end.addEventListener('click', () => invite(entry, i));
        }
      }
      li.append(make('span', 'avatar', player ? player[0].charAt(0).toUpperCase() : '+'), text);
      if (end) li.append(end);
      list.append(li);
    });

    card.append(head, list);
    const hasRoom = complete && event.room && (event.status === 'Upcoming' || event.status === 'Ongoing');
    $('fields').replaceChildren(...(hasRoom ? [state, roomCard(), card] : [state, card]));
    // A page left open unlocks the room by itself
    clearInterval(unlockTimer);
    if (hasRoom && !roomUnlocked()) unlockTimer = setInterval(() => { if (roomUnlocked()) showTeam(entry, me); }, 15000);
    // Nothing left to submit; the back button on the cover leads to the tournament
    form.querySelector('.book-bar')?.remove();
    $('back').href = detail;
    showTabs('My Team');
  }

  // Another tab of this browser changed the team (an invited player joined)
  window.addEventListener('storage', e => {
    const entry = e.key === key && viewer !== null && load();
    if (entry) { saved = entry; showTeam(entry, viewer); }
  });

  if (saved && !joining) {
    showTeam(saved, saved.mine || 0);
    if (invited && saved.team !== inviteTeam) UI.toast('You are already registered for this tournament');
    if (pending) openTab(tabs[1]);
    return;
  }
  if (!saved && !joining && UI.keep.get('joined-' + event.id)) { location.replace(detail); return; }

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
        <h2 class="member-title">Your details</h2>
        ${role ? '<span class="role' + (role === 'IGL' ? ' role-lead' : '') + '">' + role + '</span>' : ''}
      </div>
      ${field('name' + i, 'In-game name', 'user', 'data-rule="ign" maxlength="20"')}
      ${field('uid' + i, idLabel, 'identification', idAttrs)}
    </section>`;

  // The IGL (or solo player) fills spot 0; an invited player fills their own spot
  const mine = joining ? slot : 0;
  const others = roles.filter((role, i) => i > 0).join(', ');
  $('fields').innerHTML =
    (joining ? '<section class="member invite-note"><p class="member-title" id="inviteTeam"></p><p class="info-sub" id="inviteBy"></p></section>'
      : isTeam ? '<section class="member">' + field('team', 'Team name', 'user-group', 'data-rule="teamName" maxlength="24"') + '</section>' : '') +
    player(mine, roles[mine]) +
    (isTeam && !joining ? '<p class="info-sub hint">Next, invite your ' + others + '. They fill in their own details.</p>' : '');
  if (joining) {
    $('inviteTeam').textContent = 'Join ' + inviteTeam;
    $('inviteBy').textContent = inviter ? 'Invited by ' + inviter : 'You are invited to this team';
  }
  const submit = form.querySelector('[type=submit]');
  submit.textContent = joining ? 'Join Team' : isTeam ? 'Create Team' : 'Confirm Registration';

  const inputs = [...form.querySelectorAll('input')];
  inputs[inputs.length - 1].setAttribute('enterkeyhint', 'go');

  // Rules used only on this page
  const clean = v => v.trim().toLowerCase();
  const taken = (v, part) => Boolean(saved) && saved.players.some(p => p && clean(p[part]) === clean(v));
  Object.assign(Validate, {
    teamName: v => v.trim().length < 3 ? 'Enter a team name (at least 3 characters)'
      : event.teams.some(t => clean(t.name) === clean(v)) ? 'This team name is already taken' : '',
    ign: v => v.trim().length < 2 ? 'Enter the in-game name'
      : taken(v, 0) ? 'This name is already used in your team' : '',
    gameUid: v => !/^\d{6,12}$/.test(v.trim()) ? 'Enter a 6 to 12 digit UID'
      : taken(v, 2) ? 'This UID is already used in your team' : '',
    riotId: v => !/^[^#]{3,16}#[A-Za-z0-9]{3,5}$/.test(v.trim()) ? 'Enter Riot ID like name#tag'
      : taken(v, 2) ? 'This Riot ID is already used in your team' : ''
  });

  Validate.watch(form);

  if (joining) {
    // Going back from the join form returns to the invitations
    if (!saved) $('back').href = 'register.html?id=' + event.id + '&tab=invites';
  } else {
    showTabs('Create Team');
    if (isTeam && (pending || params.get('tab') === 'invites')) openTab(tabs[1]);
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!Validate.form(form)) return;
    document.activeElement.blur();
    UI.load(submit, () => {
      const me = [$('name' + mine).value.trim(), roles[mine], $('uid' + mine).value.trim()];
      saved = load();
      let entry = saved;
      if (!entry) {
        entry = { team: joining ? inviteTeam : isTeam ? $('team').value.trim() : '', mine, players: roles.map(() => null) };
        // On the invited player's own phone only the IGL's name is known, from the link
        if (joining) entry.players[0] = [inviter || 'IGL', roles[0], ''];
      }
      entry.players[mine] = me;
      save(entry);
      saved = entry;
      showTeam(entry, mine);
      form.querySelector('.screen').scrollTop = 0;
      UI.toast(joining ? 'You joined the team (demo)' : isTeam ? 'Team created. Invite your players' : 'Registration successful (demo)', 'success');
    });
  });
})();

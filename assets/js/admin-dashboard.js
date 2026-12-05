/* Admin dashboard (demo): numbers and tables built from the tournament list */
(() => {
  const $ = x => document.getElementById(x);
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
  const link = t => {
    const a = document.createElement('a');
    a.className = 'cell-main';
    a.href = 'tournaments/detail.html?id=' + encodeURIComponent(t.id);
    a.textContent = t.title;
    return a;
  };
  const row = cells => {
    const tr = document.createElement('tr');
    tr.append(...cells.map(cell));
    return tr;
  };

  const list = Tournaments.all();
  $('statTournaments').textContent = list.length;
  $('statLive').textContent = list.filter(t => t.status === 'Upcoming' || t.status === 'Ongoing').length;
  $('statPlayers').textContent = list.reduce((sum, t) => sum + t.joined, 0);

  $('tournaments').replaceChildren(...list.map(t => row([
    t.id, link(t), t.game, t.mode || '-', Tournaments.date(t),
    Tournaments.players(t), EventUI.money(t.prizePool), tag('pill pill-' + t.status.toLowerCase(), t.status)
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
  // Coming back from another page may need newer numbers
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

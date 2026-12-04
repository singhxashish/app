/* Tournament results. Opens with result.html?id=<tournament id> */
(() => {
  const id = new URLSearchParams(location.search).get('id');
  const event = EVENTS.find(e => e.id === id);
  if (!event) { location.replace('index.html'); return; }
  const detail = 'detail.html?id=' + event.id;
  // Results exist only for completed tournaments
  if (event.status !== 'Completed' || !event.results) { location.replace(detail); return; }

  const $ = x => document.getElementById(x);
  document.title = event.title + ' results';
  $('back').href = detail;
  $('art').src = EventUI.art(event);
  $('cover').style.background = EventUI.artColor(event);
  $('status').textContent = event.status;
  $('status').className = 'badge badge-' + event.status.toLowerCase();
  const info = { title: event.title, game: event.game, mode: event.mode, map: event.map,
    pool: EventUI.prize(event), date: EventUI.date(event), time: EventUI.time(event) };
  Object.entries(info).forEach(([key, value]) => { $(key).textContent = value; });

  $('tid').textContent = event.id;
  EventUI.copyId($('copy'), event.id);

  const prize = i => event.prizes[i] ? EventUI.money(event.prizes[i]) : '';
  $('winner').textContent = event.results[0].name;
  $('winnerPrize').textContent = prize(0);

  function make(tag, className, content) {
    const el = document.createElement(tag);
    el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }

  $('standings').append(...event.results.map((result, i) => {
    const li = make('li', '');
    const text = make('div', 'player-info');
    text.append(make('p', 'player-name', result.name),
      make('p', 'info-sub', result.kills + (result.kills === 1 ? ' kill' : ' kills') + ' \u00B7 ' + result.points + ' points'));
    li.append(make('span', 'rank', i + 1), text, make('span', 'rank-prize', prize(i)));
    return li;
  }));
})();

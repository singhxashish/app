/* Home page (greeting, search) and Explore page (search, status tabs).
   <body data-base> is the way from the page to the tournaments folder. */
(() => {
  const list = document.getElementById('list');
  const featured = document.getElementById('featured');
  const empty = document.getElementById('empty');
  const search = document.getElementById('search');
  // Explore only: the status tabs. The chosen one is remembered for the way back
  const tabs = [...document.querySelectorAll('[data-group]')];
  const GROUPS = { Ongoing: ['Ongoing'], Upcoming: ['Upcoming'], Ended: ['Completed', 'Cancelled'] };
  const remembered = UI.store.get('exploreTab');
  let group = tabs.length ? (GROUPS[remembered] ? remembered : 'Ongoing') : '';

  const name = (UI.store.get('name') || '').trim().split(' ')[0];
  const hello = document.getElementById('hello');
  if (name && hello) hello.textContent = 'Hi, ' + name;
  const base = document.body.dataset.base || '';

  const { icon, art, startTime } = EventUI;
  const prize = e => EventUI.prize(e);
  // Large cover card with the status on the picture. Explore also names the game
  const bigCard = e => `
    <article class="card card-big" data-event="${e.id}">
      <div class="card-art"><img src="${art(e)}" alt="">${group ? '<span class="tag">' + e.game + '</span>' : ''}${EventUI.badge(e)}</div>
      <div class="card-body">
        <h3 class="card-title">${e.title}</h3>
        <p class="meta">${icon('clock')}${startTime(e)}</p>
        <div class="card-foot"><p class="meta">${icon('map')}${e.map} \u00B7 ${e.mode}</p><span class="price">${icon('trophy')}${prize(e)}</span></div>
      </div>
    </article>`;

  function render() {
    const q = search.value.trim().toLowerCase();
    const found = EVENTS.filter(e =>
      (!group || GROUPS[group].includes(e.status)) &&
      [e.id, e.title, e.game, e.mode, e.map].join(' ').toLowerCase().includes(q));
    const top = featured && !q ? found.find(e => e.featured) : null;
    const rest = found.filter(e => e !== top);

    if (featured) {
      featured.hidden = !top;
      featured.querySelector('.slot').innerHTML = top ? bigCard(top) : '';
    }
    list.querySelector('.slot').innerHTML = rest.map(bigCard).join('');
    list.hidden = !rest.length;
    empty.hidden = found.length > 0;
  }

  search.addEventListener('input', render);

  const showTab = () => tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.group === group)));
  tabs.forEach(tab => tab.addEventListener('click', () => {
    group = tab.dataset.group;
    UI.store.set('exploreTab', group);
    showTab();
    render();
  }));
  showTab();

  document.querySelector('.screen').addEventListener('click', e => {
    const card = e.target.closest('[data-event]');
    if (card) {
      location.href = base + 'detail.html?id=' + card.dataset.event;
    }
  });

  render();
})();

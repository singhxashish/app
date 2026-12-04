/* Explore page: search and the status tabs */
(() => {
  const list = document.getElementById('list');
  const empty = document.getElementById('empty');
  const search = document.getElementById('search');
  // The status tabs. The chosen one is remembered for the way back
  const tabs = [...document.querySelectorAll('[data-group]')];
  const GROUPS = { Ongoing: ['Ongoing'], Upcoming: ['Upcoming'], Ended: ['Completed', 'Cancelled'] };
  const remembered = UI.store.get('exploreTab');
  let group = GROUPS[remembered] ? remembered : 'Ongoing';

  const { icon, art, startTime } = EventUI;
  const prize = e => EventUI.prize(e);
  // Large cover card with the game and status on the picture
  const bigCard = e => `
    <article class="card card-big" data-event="${e.id}">
      <div class="card-art"><img src="${art(e)}" alt=""><span class="tag">${e.game}</span>${EventUI.badge(e)}</div>
      <div class="card-body">
        <h3 class="card-title">${e.title}</h3>
        <p class="meta">${icon('clock')}${startTime(e)}</p>
        <div class="card-foot"><p class="meta">${icon('map')}${e.map} \u00B7 ${e.mode}</p><span class="price">${icon('trophy')}${prize(e)}</span></div>
      </div>
    </article>`;

  function render() {
    const q = search.value.trim().toLowerCase();
    const found = EVENTS.filter(e =>
      GROUPS[group].includes(e.status) &&
      [e.id, e.title, e.game, e.mode, e.map].join(' ').toLowerCase().includes(q));

    list.querySelector('.slot').innerHTML = found.map(bigCard).join('');
    list.hidden = !found.length;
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
      location.href = 'detail.html?id=' + card.dataset.event;
    }
  });

  render();
})();

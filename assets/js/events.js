/* Home page: greeting, search, category filter and saved events. */
(() => {
  const list = document.getElementById('list');
  const featured = document.getElementById('featured');
  const empty = document.getElementById('empty');
  const search = document.getElementById('search');
  const saved = new Set((UI.store.get('saved') || '').split('|').filter(Boolean));
  let category = 'All';

  const name = (UI.store.get('name') || '').trim().split(' ')[0];
  if (name) document.getElementById('hello').textContent = 'Hi, ' + name;

  const icon = n => '<span class="icon icon-' + n + '" aria-hidden="true"></span>';
  const price = e => e.price ? '\u20B9' + e.price : 'Free';
  const art = e => '../assets/images/events/' + e.image + '.svg';
  const heart = e => {
    const on = saved.has(e.title);
    return '<button type="button" class="save" data-save="' + e.title + '" aria-pressed="' + on +
      '" aria-label="Save event">' + icon(on ? 'heart-solid' : 'heart') + '</button>';
  };

  const bigCard = e => `
    <article class="card card-big" data-event>
      <div class="card-art"><img src="${art(e)}" alt=""><span class="tag">${e.category}</span>${heart(e)}</div>
      <div class="card-body">
        <h3 class="card-title">${e.title}</h3>
        <p class="meta">${icon('calendar')}${e.date}, ${e.time}</p>
        <div class="card-foot"><p class="meta">${icon('map-pin')}${e.place}</p><span class="price">${price(e)}</span></div>
      </div>
    </article>`;

  const rowCard = e => `
    <article class="card card-row" data-event>
      <img class="thumb" src="${art(e)}" alt="">
      <div class="card-body">
        <h3 class="card-title">${e.title}</h3>
        <p class="meta">${icon('calendar')}${e.date}, ${e.time}</p>
        <p class="meta">${icon('map-pin')}${e.place}</p>
        <span class="price">${price(e)}</span>
      </div>
      ${heart(e)}
    </article>`;

  function render() {
    const q = search.value.trim().toLowerCase();
    const found = EVENTS.filter(e =>
      (category === 'All' || e.category === category) &&
      (e.title + ' ' + e.place).toLowerCase().includes(q));
    const top = category === 'All' && !q ? found.find(e => e.featured) : null;
    const rest = found.filter(e => e !== top);

    featured.hidden = !top;
    featured.querySelector('.slot').innerHTML = top ? bigCard(top) : '';
    list.querySelector('.slot').innerHTML = rest.map(rowCard).join('');
    list.hidden = !rest.length;
    empty.hidden = found.length > 0;
  }

  search.addEventListener('input', render);

  document.getElementById('chips').addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    category = chip.textContent;
    document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === chip));
    render();
  });

  document.querySelector('.screen').addEventListener('click', e => {
    const save = e.target.closest('[data-save]');
    if (save) {
      const title = save.dataset.save;
      const on = !saved.has(title);
      saved[on ? 'add' : 'delete'](title);
      UI.store.set('saved', [...saved].join('|'));
      render();
      UI.toast(on ? 'Event saved' : 'Removed from saved', on ? 'success' : 'info');
    } else if (e.target.closest('[data-event]')) {
      UI.toast('Event details coming soon');
    }
  });

  render();
})();

/* Event details page. Opens with detail.html?id=<event id> */
(() => {
  const id = new URLSearchParams(location.search).get('id');
  const event = EVENTS.find(e => e.id === id);
  if (!event) { location.replace('index.html'); return; }

  const $ = x => document.getElementById(x);
  const text = (x, value) => { $(x).textContent = value; };

  document.title = event.title;
  $('art').src = EventUI.art(event);
  text('category', event.category);
  text('title', event.title);
  text('date', event.date);
  text('time', 'Starts at ' + event.time);
  text('place', event.place);
  text('placeNote', 'Venue');
  text('organizer', event.organizer);
  text('going', event.going.toLocaleString('en-IN') + ' people going');
  text('about', event.about);
  text('price', EventUI.price(event));
  event.highlights.forEach(h => {
    const li = document.createElement('li');
    li.innerHTML = EventUI.icon('check');
    li.append(h);
    $('highlights').append(li);
  });

  const save = $('save');
  const paint = () => {
    const on = EventUI.saved().has(event.title);
    save.setAttribute('aria-pressed', on);
    save.innerHTML = EventUI.icon(on ? 'heart-solid' : 'heart');
  };
  save.addEventListener('click', () => { EventUI.toggleSaved(event.title); paint(); });
  paint();

  $('share').addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({ title: event.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); UI.toast('Link copied', 'success'); }
    } catch (error) {
      if (error.name !== 'AbortError') UI.toast('Could not share the link', 'error');
    }
  });

  // Booking is a demo: it is only remembered in this browser tab
  const book = $('book');
  const key = 'booked-' + event.id;
  const booked = () => {
    book.disabled = true;
    book.textContent = 'Booked';
  };
  if (UI.store.get(key)) booked();
  book.addEventListener('click', () => {
    UI.load(book, () => {
      UI.store.set(key, '1');
      booked();
      UI.toast('Ticket booked (demo)', 'success');
    });
  });
})();

/* Admin: list of announcements, with search */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;

  const card = item => {
    const el = make('li', 'game');
    const image = make('img', 'game-art');
    image.src = Admin.art(item.image);
    image.alt = '';
    const body = make('div', 'game-body');
    const head = make('div', 'game-head');
    head.append(make('h2', 'game-name', item.title), Admin.toggle(item, item.title, Announcements.save));
    const edit = make('a', 'btn btn-small btn-outline', 'Edit');
    edit.href = 'form.html?id=' + encodeURIComponent(item.id);
    edit.setAttribute('aria-label', 'Edit ' + item.title);
    body.append(head, make('p', 'card-text', item.text), make('p', 'card-meta', Announcements.when(item.time)), edit);
    el.append(image, body);
    return el;
  };

  const render = () => {
    const query = $('search').value.trim().toLowerCase();
    const list = Announcements.all().filter(item => `${item.title} ${item.text}`.toLowerCase().includes(query)).sort((a, b) => new Date(b.time) - new Date(a.time));
    $('list').replaceChildren(...list.map(card));
    $('empty').hidden = list.length > 0;
  };
  $('search').addEventListener('input', render);
  // Runs on first load and when coming back from the form
  window.addEventListener('pageshow', () => {
    render();
    Admin.flash('announcementFlash');
  });
})();

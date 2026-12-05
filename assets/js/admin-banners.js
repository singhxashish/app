/* Admin: list of banners, with search */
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
    head.append(make('h2', 'game-name', item.title), Admin.toggle(item, item.title, Banners.save));
    const edit = make('a', 'btn btn-small btn-outline', 'Edit');
    edit.href = 'form.html?id=' + encodeURIComponent(item.id);
    edit.setAttribute('aria-label', 'Edit ' + item.title);
    body.append(head, make('p', 'card-text', item.text), make('p', 'card-meta', item.target ? 'Opens ' + item.target : 'Does not open a page'), edit);
    el.append(image, body);
    return el;
  };

  const render = () => {
    const query = $('search').value.trim().toLowerCase();
    const list = Banners.all().filter(item => `${item.title} ${item.text}`.toLowerCase().includes(query));
    $('list').replaceChildren(...list.map(card));
    $('empty').hidden = list.length > 0;
  };
  $('search').addEventListener('input', render);
  // Runs on first load and when coming back from the form
  window.addEventListener('pageshow', () => {
    render();
    Admin.flash('bannerFlash');
  });
})();

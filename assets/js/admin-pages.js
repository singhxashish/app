/* Admin: list of text pages, with search */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;

  const row = item => {
    const el = make('li', 'link-row');
    const badge = make('span', 'link-icon');
    const icon = make('span', 'icon icon-document-text');
    icon.setAttribute('aria-hidden', 'true');
    badge.append(icon);
    const text = make('div', 'link-text');
    text.append(make('h2', 'link-name', item.title), make('p', item.content ? 'link-url' : 'link-url missing', item.content ? 'Updated ' + Pages.day(item.updated) : 'No content yet'));
    const end = make('div', 'link-end');
    // There is nothing to switch on until the page has text
    if (item.content) end.append(Admin.toggle(item, item.title, Pages.save));
    const edit = make('a', 'btn btn-small btn-outline', 'Edit');
    edit.href = 'form.html?id=' + encodeURIComponent(item.id);
    edit.setAttribute('aria-label', 'Edit ' + item.title);
    end.append(edit);
    el.append(badge, text, end);
    return el;
  };

  const render = () => {
    const query = $('search').value.trim().toLowerCase();
    const list = Pages.all().filter(p => `${p.title} ${p.content}`.toLowerCase().includes(query));
    $('list').replaceChildren(...list.map(row));
    $('empty').hidden = list.length > 0;
  };
  $('search').addEventListener('input', render);
  // Runs on first load and when coming back from the form
  window.addEventListener('pageshow', () => {
    render();
    Admin.flash('pageFlash');
  });
})();

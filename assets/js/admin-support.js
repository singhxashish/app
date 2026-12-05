/* Admin: support and social links, one for each platform */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;

  const row = item => {
    const platform = SupportLinks.platform(item.id);
    const el = make('li', 'link-row');
    const badge = make('span', 'link-icon');
    const icon = make('span', 'icon icon-' + platform.icon);
    icon.setAttribute('aria-hidden', 'true');
    badge.append(icon);
    const text = make('div', 'link-text');
    text.append(make('h2', 'link-name', platform.name), make('p', item.url ? 'link-url' : 'link-url missing', item.url.replace(/^mailto:/, '') || 'No link added yet'));
    const end = make('div', 'link-end');
    // There is nothing to switch on until a link is added
    if (item.url) end.append(Admin.toggle(item, platform.name, SupportLinks.save));
    const edit = make('a', 'btn btn-small btn-outline', item.url ? 'Edit' : 'Create');
    edit.href = 'form.html?id=' + encodeURIComponent(item.id);
    edit.setAttribute('aria-label', `${item.url ? 'Edit' : 'Create'} ${platform.name} link`);
    end.append(edit);
    el.append(badge, text, end);
    return el;
  };

  const render = () => {
    const list = SupportLinks.all().filter(item => SupportLinks.platform(item.id));
    $('list').replaceChildren(...list.map(row));
    $('empty').hidden = list.length > 0;
    // The top button is for platforms that are not on the list yet
    $('add').hidden = list.length >= PLATFORMS.length;
  };
  // Runs on first load and when coming back from the form
  window.addEventListener('pageshow', () => {
    render();
    Admin.flash('supportFlash');
  });
})();

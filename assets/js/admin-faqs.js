/* Admin: list of FAQs, with search and category filters */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;
  let category = 'All';

  const row = item => {
    const el = make('li', 'link-row');
    const text = make('div', 'link-text faq-text');
    text.append(make('span', 'pill pill-upcoming', item.category), make('h2', 'faq-question', item.question), make('p', 'card-text', item.answer));
    const end = make('div', 'link-end');
    const edit = make('a', 'btn btn-small btn-outline', 'Edit');
    edit.href = 'form.html?id=' + encodeURIComponent(item.id);
    edit.setAttribute('aria-label', 'Edit: ' + item.question);
    end.append(Admin.toggle(item, item.question, Faqs.save, 'FAQ'), edit);
    el.append(text, end);
    return el;
  };

  const render = () => {
    const all = Faqs.all();
    const query = $('search').value.trim().toLowerCase();
    $('filters').replaceChildren(...['All', ...FAQ_CATEGORIES].map(name => {
      const button = make('button', 'filter', name);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(name === category));
      button.append(make('span', 'filter-count', String(all.filter(f => name === 'All' || f.category === name).length)));
      button.addEventListener('click', () => {
        category = name;
        UI.store.set('faqFilter', name);
        render();
      });
      return button;
    }));
    const list = all.filter(f => (category === 'All' || f.category === category) && `${f.question} ${f.answer}`.toLowerCase().includes(query));
    $('list').replaceChildren(...list.map(row));
    $('empty').hidden = list.length > 0;
  };
  $('search').addEventListener('input', render);
  // Runs on first load and when coming back from the form
  window.addEventListener('pageshow', () => {
    const kept = UI.store.get('faqFilter');
    if (FAQ_CATEGORIES.includes(kept)) category = kept;
    render();
    Admin.flash('faqFlash');
  });
})();

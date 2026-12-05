/* Admin: one form to add a FAQ (form.html) and to update one (form.html?id=F-1) */
(() => {
  const $ = x => document.getElementById(x);
  const id = new URLSearchParams(location.search).get('id');
  const item = id ? Faqs.all().find(other => other.id === id) : null;
  if (id && !item) return location.replace('index.html');

  const form = $('itemForm');
  const field = name => form.elements.namedItem(name);
  const active = Admin.statusSwitch($('status'), item ? item.active : true);

  // One category has to be chosen
  let category = item ? item.category : '';
  $('categories').append(...FAQ_CATEGORIES.map(name => {
    const button = Admin.make('button', 'filter', name);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(category === name));
    button.addEventListener('click', () => {
      category = name;
      [...$('categories').children].forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    });
    return button;
  }));

  if (item) {
    document.title = $('heading').textContent = 'Update FAQ';
    $('save').textContent = 'Update';
    field('question').value = item.question;
    field('answer').value = item.answer;
  }
  const read = () => ({ category, question: field('question').value.trim(), answer: field('answer').value.trim(), active: active() });
  const before = JSON.stringify(read());

  Object.assign(Validate, {
    question: v => {
      const text = v.trim().toLowerCase();
      if (text.length < 5) return 'Enter the question';
      return Faqs.all().some(f => f.id !== id && f.question.toLowerCase() === text) ? 'This question is already added' : '';
    }
  });
  // Needs a category and an answer; an update also needs something changed
  Validate.watch(form, () => Boolean(category) && field('answer').value.trim().length >= 5 && (!item || JSON.stringify(read()) !== before));

  let saved = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (saved || $('save').disabled || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('save'), () => {
      if (!Faqs.save({ id: item ? item.id : 'F-' + Date.now(), ...read() })) return UI.toast('Could not save', 'error');
      saved = true;
      Admin.toList('faqFlash', item ? 'FAQ updated (demo)' : 'FAQ created (demo)');
    });
  });
  // Coming back to a form that was already saved starts it fresh
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

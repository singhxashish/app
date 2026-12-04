/* FAQs: the tabs filter by category; tapping a question shows its answer, one at a time */
(() => {
  const questions = [...document.querySelectorAll('.faq-q')];
  questions.forEach(question => question.addEventListener('click', () => {
    const open = question.getAttribute('aria-expanded') !== 'true';
    questions.forEach(q => {
      const show = open && q === question;
      q.setAttribute('aria-expanded', String(show));
      document.getElementById(q.getAttribute('aria-controls')).hidden = !show;
    });
  }));

  const tabs = [...document.querySelectorAll('.faq-tab')];
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
    questions.forEach(q => {
      const item = q.closest('.faq');
      item.hidden = tab.textContent !== 'All' && item.dataset.category !== tab.textContent;
      // A new tab starts with every answer closed
      q.setAttribute('aria-expanded', 'false');
      document.getElementById(q.getAttribute('aria-controls')).hidden = true;
    });
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }));
})();

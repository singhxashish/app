/* FAQs: tapping a question shows or hides its answer; one stays open at a time */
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
})();

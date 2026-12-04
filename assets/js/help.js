/* Support and social links, used by Help and Support and by "Follow us" on Home.
   Put the real links here; an empty one shows "coming soon".
   Examples of the form: 'https://wa.me/<number>', 'mailto:<address>' */
(() => {
  const LINKS = { whatsapp: '', youtube: '', instagram: '', discord: '', email: '' };

  document.querySelectorAll('[data-support]').forEach(button => button.addEventListener('click', () => {
    const link = LINKS[button.dataset.support];
    if (!link) { UI.toast((button.dataset.name || button.querySelector('.support-name').textContent) + ' link coming soon'); return; }
    if (link.startsWith('mailto:')) location.href = link;
    else window.open(link, '_blank', 'noopener');
  }));
})();

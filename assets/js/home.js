/* Home: greets the signed-in player and keeps the banner dots in step.
   Banners, highlights and news are in the page itself. */
(() => {
  const name = (UI.store.get('name') || '').trim().split(' ')[0];
  if (name) document.getElementById('hello').textContent = 'Hi, ' + name;

  // Banner carousel: one banner per swipe; the dots show and choose which one
  const banners = document.getElementById('banners');
  const slides = [...banners.children];
  const dots = [...document.querySelectorAll('.dot')];
  const offset = i => slides[i].offsetLeft - slides[0].offsetLeft;
  const mark = () => {
    const near = slides.reduce((best, s, i) => Math.abs(offset(i) - banners.scrollLeft) < Math.abs(offset(best) - banners.scrollLeft) ? i : best, 0);
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === near)));
  };
  banners.addEventListener('scroll', mark, { passive: true });
  dots.forEach((dot, i) => dot.addEventListener('click', () => banners.scrollTo({ left: offset(i), behavior: 'smooth' })));
  window.addEventListener('pageshow', mark);
  mark();
})();

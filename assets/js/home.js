/* Home: greets the signed-in player and keeps the carousel dots in step.
   Banners, highlights, winners and news are in the page itself. */
(() => {
  const name = (UI.store.get('name') || '').trim().split(' ')[0];
  if (name) document.getElementById('hello').textContent = 'Hi, ' + name;

  // Carousels (banners, winners): one card per swipe; the dots show and choose which one
  document.querySelectorAll('.dots[data-for]').forEach(row => {
    const track = document.getElementById(row.dataset.for);
    const slides = [...track.children];
    const dots = [...row.children];
    const offset = i => slides[i].offsetLeft - slides[0].offsetLeft;
    const mark = () => {
      const near = slides.reduce((best, s, i) => Math.abs(offset(i) - track.scrollLeft) < Math.abs(offset(best) - track.scrollLeft) ? i : best, 0);
      dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === near)));
    };
    track.addEventListener('scroll', mark, { passive: true });
    dots.forEach((dot, i) => dot.addEventListener('click', () => track.scrollTo({ left: offset(i), behavior: 'smooth' })));
    window.addEventListener('pageshow', mark);
    mark();
  });
})();

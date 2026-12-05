/* The games list (demo). Saved in this browser only; a real list needs a server */
const Games = (() => {
  const start = [
    { id: 'G-1', name: 'BGMI', image: 'target', active: true },
    { id: 'G-2', name: 'Free Fire', image: 'zone', active: true },
    { id: 'G-3', name: 'Valorant', image: 'shield', active: true }
  ];
  const all = () => {
    try {
      const list = JSON.parse(UI.keep.get('admin-games')) || start;
      return list.map(g => ({ id: g.id, name: g.name, image: g.image, active: 'active' in g ? g.active : g.status === 'Active' }));
    } catch (error) { return start; }
  };
  // Adds a game, or replaces the one with the same id. False if the browser could not store it
  const save = game => {
    const list = all().slice();
    const at = list.findIndex(g => g.id === game.id);
    if (at < 0) list.push(game); else list[at] = game;
    const text = JSON.stringify(list);
    UI.keep.set('admin-games', text);
    return UI.keep.get('admin-games') === text;
  };
  // An uploaded picture is stored as data; the starting games use the app's artwork
  const art = game => game.image.startsWith('data:image/') ? game.image : EventUI.art({ image: game.image || 'cup' });
  // Draws a switch (and the word beside it) as Active or Inactive
  const paint = (button, active) => {
    button.setAttribute('aria-checked', String(active));
    button.querySelector('.switch-text').textContent = active ? 'Active' : 'Inactive';
  };
  return { all, save, art, paint };
})();

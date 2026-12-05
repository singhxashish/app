/* The games list (demo). Saved in this browser only; a real list needs a server */
const Games = (() => {
  const start = [
    { id: 'G-1', name: 'BGMI', image: 'target', modes: ['Solo', 'Duo', 'Squad'], maps: ['Erangel', 'Miramar'], status: 'Active' },
    { id: 'G-2', name: 'Free Fire', image: 'zone', modes: ['Solo', 'Duo', 'Squad'], maps: ['Bermuda', 'Purgatory'], status: 'Active' },
    { id: 'G-3', name: 'Valorant', image: 'shield', modes: ['5v5'], maps: ['Ascent'], status: 'Active' }
  ];
  const all = () => {
    try { return JSON.parse(UI.keep.get('admin-games')) || start; } catch (error) { return start; }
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
  return { all, save, art };
})();

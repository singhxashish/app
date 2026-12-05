/* The games list (demo). Saved in this browser only; a real list needs a server */
const Games = (() => {
  // The team roles players pick from when they register
  const squad = ['IGL', 'Rusher', 'Sniper', 'Support'];
  const start = [
    { id: 'G-1', name: 'BGMI', image: 'target', roles: squad, active: true },
    { id: 'G-2', name: 'Free Fire', image: 'zone', roles: squad, active: true },
    { id: 'G-3', name: 'Valorant', image: 'shield', roles: ['IGL', 'Duelist', 'Controller', 'Sentinel', 'Initiator'], active: true }
  ];
  const all = () => {
    try {
      const list = JSON.parse(UI.keep.get('admin-games')) || start;
      // A game saved before roles existed gets the starting ones
      const roles = g => g.roles || (start.find(s => s.id === g.id) || {}).roles || [];
      return list.map(g => ({ id: g.id, name: g.name, image: g.image, roles: roles(g).slice(), active: 'active' in g ? g.active : g.status === 'Active' }));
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
  return { all, save };
})();

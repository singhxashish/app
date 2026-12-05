/* Demo users. Real accounts need a server; only the Active switch is kept, in this browser */
const Users = (() => {
  // [name, gender, joined, played, kills, points]
  const list = [
    ['LoneStar', 'Male', '2026-08-12', 31, 236, 512], ['DesertFox', 'Male', '2026-08-20', 29, 228, 498],
    ['Mamba', 'Male', '2026-09-02', 30, 201, 455], ['Ghost', 'Female', '2026-09-09', 27, 189, 421],
    ['Viper', 'Male', '2026-09-18', 28, 176, 397], ['Joker', 'Other', '2026-10-01', 26, 170, 372],
    ['Hawk', 'Female', '2026-10-14', 25, 161, 349], ['Falcon', 'Male', '2026-10-27', 23, 149, 305],
    ['AceHunter', 'Male', '2026-11-05', 9, 52, 104], ['NightWolf', 'Female', '2026-11-30', 3, 11, 22]
  ].map(([name, gender, joined, played, kills, points], i) => ({
    id: 'USR-' + (101 + i), name, gender, joined, played, kills, points, email: name.toLowerCase() + '@example.com'
  }));
  const off = () => {
    try { return JSON.parse(UI.keep.get('admin-inactive-users')) || []; } catch (error) { return []; }
  };
  const isActive = user => !off().includes(user.id);
  // False if the browser could not store it
  const setActive = (user, active) => {
    const ids = off().filter(id => id !== user.id);
    if (!active) ids.push(user.id);
    const text = JSON.stringify(ids);
    UI.keep.set('admin-inactive-users', text);
    return UI.keep.get('admin-inactive-users') === text;
  };
  // Tournaments the user is listed in, with the team or Solo, and the final rank when there is one
  const history = user => EVENTS.flatMap(e => {
    const team = e.teams && e.teams.find(t => t.players.some(p => p[0] === user.name));
    if (!team && !(e.players && e.players.includes(user.name))) return [];
    const rank = e.results ? e.results.findIndex(r => r.name === user.name) + 1 : 0;
    return [{ event: e, team: team ? team.name : 'Solo', rank }];
  });
  return { list, isActive, setActive, history };
})();

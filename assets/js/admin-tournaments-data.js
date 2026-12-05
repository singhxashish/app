/* Admin's tournament list (demo). Starts from the app's demo tournaments and is saved in this browser only */
const Tournaments = (() => {
  const joined = e => e.teams ? e.teams.reduce((sum, t) => sum + t.players.length, 0) : (e.players || []).length;
  const start = () => EVENTS.map(e => ({
    id: e.id, title: e.title, game: e.game, mode: e.mode, map: e.map, startTime: e.startTime, slots: e.slots, joined: joined(e),
    prizePool: e.prizePool, status: e.status, image: e.image, about: e.about, room: e.room || { id: '', key: '' }
  }));
  const all = () => {
    try { return JSON.parse(UI.keep.get('admin-tournaments')) || start(); } catch (error) { return start(); }
  };
  // Adds a tournament, or replaces the one with the same id. False if the browser could not store it
  const save = item => {
    const list = all().slice();
    const at = list.findIndex(t => t.id === item.id);
    if (at < 0) list.push(item); else list[at] = item;
    const text = JSON.stringify(list);
    UI.keep.set('admin-tournaments', text);
    return UI.keep.get('admin-tournaments') === text;
  };
  const nextId = () => 'TRN-' + (Math.max(1000, ...all().map(t => Number(t.id.slice(4)) || 0)) + 1);

  // Dates are entered and shown in Indian time
  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata' });
  const numeric = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const date = t => day.format(new Date(t.startTime));
  const time = t => clock.format(new Date(t.startTime));
  const inputDate = t => numeric.format(new Date(t.startTime)).replace(/\//g, '-');

  return { all, save, nextId, date, time, inputDate };
})();

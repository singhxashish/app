/* Admin's tournament list (demo). Starts from the app's demo tournaments and is saved in this browser only */
const Tournaments = (() => {
  const joined = e => e.teams ? e.teams.reduce((sum, t) => sum + t.players.length, 0) : (e.players || []).length;
  const demoPlacements = e => (e && e.results || []).map(r => r.points - r.kills);
  const start = () => EVENTS.map(e => ({
    id: e.id, title: e.title, game: e.game, mode: e.mode, map: e.map, startTime: e.startTime, slots: e.slots, joined: joined(e),
    prizePool: e.prizePool, status: e.status, images: [e.image], rules: RULES, sponsor: SPONSORS[e.sponsor] || '', sponsorLogo: e.sponsor || '',
    stage: '', placements: demoPlacements(e), room: e.room || { id: '', key: '' }
  }));
  // Fills in what a tournament saved by an earlier version of the form does not have
  const complete = t => {
    const event = EVENTS.find(e => e.id === t.id);
    const images = t.images || [t.image];
    return {
      ...t, images, image: images[0], mode: t.mode || '', slots: t.slots || 0,
      stage: t.stage || '', placements: t.placements || demoPlacements(event),
      rules: t.rules || (event ? RULES : []),
      sponsor: 'sponsor' in t ? t.sponsor : (event && SPONSORS[event.sponsor]) || '',
      // A demo sponsor's logo belongs to its name only
      sponsorLogo: 'sponsorLogo' in t ? t.sponsorLogo : event && (!('sponsor' in t) || t.sponsor === SPONSORS[event.sponsor]) ? event.sponsor || '' : ''
    };
  };
  const all = () => {
    try { return (JSON.parse(UI.keep.get('admin-tournaments')) || start()).map(complete); } catch (error) { return start().map(complete); }
  };
  // Adds a tournament, or replaces the one with the same id. False if the browser could not store it
  const save = item => {
    // `image` is only a shortcut to the first one, so it is not stored twice
    const list = all().slice();
    const at = list.findIndex(t => t.id === item.id);
    if (at < 0) list.push(item); else list[at] = item;
    const text = JSON.stringify(list.map(({ image, ...rest }) => rest));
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

  // Teams (or solo players) the admin kicked out, by tournament: [{ name, size, reason }]
  const kicks = () => {
    try { return JSON.parse(UI.keep.get('admin-kicked')) || {}; } catch (error) { return {}; }
  };
  const kicked = id => kicks()[id] || [];
  // False if the browser could not store it
  const setKicked = (id, list) => {
    const text = JSON.stringify({ ...kicks(), [id]: list });
    UI.keep.set('admin-kicked', text);
    return UI.keep.get('admin-kicked') === text;
  };
  // The stored count includes everyone who registered; kicked players are taken off
  const joinedNow = t => Math.max(0, t.joined - kicked(t.id).reduce((sum, k) => sum + k.size, 0));
  const players = t => t.slots ? `${joinedNow(t)} / ${t.slots}` : String(joinedNow(t));

  // Who is playing: team names, or player names in Solo. Kicked ones are left out
  const participants = id => {
    const event = EVENTS.find(e => e.id === id) || {};
    const out = kicked(id).map(k => k.name);
    const names = event.teams ? event.teams.map(team => team.name) : event.players || [];
    const members = name => ((event.teams || []).find(team => team.name === name) || { players: [] }).players.map(([player, role]) => ({ name: player, role }));
    return { team: Boolean(event.teams), names: names.filter(name => !out.includes(name)), members };
  };
  // A tournament's result, or null: { perKill, rows: [{ name, place, kills, points, players? }] }
  // place 0 means no placement; a team row's players are [{ name, kills }]
  const results = () => {
    try { return JSON.parse(UI.keep.get('admin-results')) || {}; } catch (error) { return {}; }
  };
  const result = id => {
    const event = EVENTS.find(e => e.id === id);
    const record = results()[id] || (event && event.results ? { perKill: 1, rows: event.results.map((r, i) => ({ ...r, place: i + 1 })) } : null);
    if (!record) return null;
    const out = kicked(id).map(k => k.name);
    return { ...record, rows: record.rows.filter(r => !out.includes(r.name)).sort((a, b) => (a.place || Infinity) - (b.place || Infinity) || b.points - a.points) };
  };
  // False if the browser could not store it
  const setResult = (id, record) => {
    const text = JSON.stringify({ ...results(), [id]: record });
    UI.keep.set('admin-results', text);
    return UI.keep.get('admin-results') === text;
  };

  // 1st, 2nd, 3rd, 4th … 11th, 12th, 13th, 21st
  const ordinal = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

  return { all, save, nextId, participants, result, setResult, kicked, setKicked, joinedNow, players, ordinal, date, time, inputDate };
})();

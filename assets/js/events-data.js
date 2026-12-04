/* Demo tournaments. Replace with real data from a server later.
   status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled' */
const EVENTS = [
  { about: 'Four-player squads fight on Erangel for the winter title. Points are given for placement and kills.',
    slots: 100, players: ['AceHunter','NightWolf','ZeroPing','RushKing','SilentAim','FrostByte'],
    id: 'TRN-1001', title: 'Winter Squad Showdown', game: 'BGMI', mode: 'Squad', map: 'Erangel', startTime: '2026-12-19T18:00:00+05:30', prizePool: 50000, status: 'Upcoming', image: 'target', featured: true },
  { about: 'A fast duo cup on Bermuda. Grab your partner and play for the top spot.',
    slots: 48, players: ['BlazeX','TinyTitan','Viper07','LootLord'],
    id: 'TRN-1002', title: 'Duo Rush Cup', game: 'Free Fire', mode: 'Duo', map: 'Bermuda', startTime: '2026-12-13T20:00:00+05:30', prizePool: 15000, status: 'Upcoming', image: 'zone' },
  { about: 'Five-versus-five tactical matches on Ascent, played live tonight.',
    slots: 40, players: ['Phantom','Echo','Cipher','Nova','Drift'],
    id: 'TRN-1003', title: 'Tactical Night League', game: 'Valorant', mode: '5v5', map: 'Ascent', startTime: '2026-12-04T20:30:00+05:30', prizePool: 25000, status: 'Ongoing', image: 'shield' },
  { about: 'Solo players dropped into Miramar. Only the best survivor takes the series.',
    slots: 100, players: ['LoneStar','DesertFox','Hawk'],
    id: 'TRN-1004', title: 'Solo Survivor Series', game: 'BGMI', mode: 'Solo', map: 'Miramar', startTime: '2026-11-28T19:00:00+05:30', prizePool: 10000, status: 'Completed', image: 'cup' },
  { about: 'Weekend squad battles on Purgatory.',
    slots: 48, players: ['Mamba','Stormy'],
    id: 'TRN-1005', title: 'Weekend Clash', game: 'Free Fire', mode: 'Squad', map: 'Purgatory', startTime: '2026-12-06T17:00:00+05:30', prizePool: 8000, status: 'Cancelled', image: 'zone' }
];

/* Same rules for every demo tournament */
const RULES = [
  'Join the room 15 minutes before the start time',
  'Use only your own registered game account',
  'Hacks, scripts and teaming are not allowed',
  'Emulators are not allowed unless announced',
  'The organiser\u2019s decision on results is final'
];

/* Helpers shared by the tournament pages */
const EventUI = {
  icon: name => '<span class="icon icon-' + name + '" aria-hidden="true"></span>',
  prize: e => '\u20B9' + e.prizePool.toLocaleString('en-IN'),
  art: e => '../assets/images/events/' + e.image + '.svg',
  badge: e => '<span class="badge badge-' + e.status.toLowerCase() + '">' + e.status + '</span>',
  // Always shown in India time
  startTime: e => new Date(e.startTime).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true
  }),
  saved: () => new Set((UI.store.get('saved') || '').split('|').filter(Boolean)),
  toggleSaved(id) {
    const set = this.saved();
    const on = !set.has(id);
    set[on ? 'add' : 'delete'](id);
    UI.store.set('saved', [...set].join('|'));
    UI.toast(on ? 'Tournament saved' : 'Removed from saved', on ? 'success' : 'info');
    return on;
  }
};

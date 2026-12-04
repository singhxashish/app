/* Demo tournaments. Replace with real data from a server later.
   status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled' */
const EVENTS = [
  { id: 'TRN-1001', title: 'Winter Squad Showdown', game: 'BGMI', mode: 'Squad', map: 'Erangel', startTime: '2026-12-19T18:00:00+05:30', prizePool: 50000, status: 'Upcoming', image: 'target', featured: true },
  { id: 'TRN-1002', title: 'Duo Rush Cup', game: 'Free Fire', mode: 'Duo', map: 'Bermuda', startTime: '2026-12-13T20:00:00+05:30', prizePool: 15000, status: 'Upcoming', image: 'zone' },
  { id: 'TRN-1003', title: 'Tactical Night League', game: 'Valorant', mode: '5v5', map: 'Ascent', startTime: '2026-12-04T20:30:00+05:30', prizePool: 25000, status: 'Ongoing', image: 'shield' },
  { id: 'TRN-1004', title: 'Solo Survivor Series', game: 'BGMI', mode: 'Solo', map: 'Miramar', startTime: '2026-11-28T19:00:00+05:30', prizePool: 10000, status: 'Completed', image: 'cup' },
  { id: 'TRN-1005', title: 'Weekend Clash', game: 'Free Fire', mode: 'Squad', map: 'Purgatory', startTime: '2026-12-06T17:00:00+05:30', prizePool: 8000, status: 'Cancelled', image: 'zone' }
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

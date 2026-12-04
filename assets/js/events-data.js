/* Demo tournaments. Replace with real data from a server later.
   Team modes use `roles` and `teams`; Solo uses `players`. `slots` = total players.
   status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled' */
const EVENTS = [
  { about: 'Four-player squads fight on Erangel for the winter title. Points are given for placement and kills.',
    slots: 100, roles: ['IGL', 'Rusher', 'Sniper', 'Support'],
    teams: [
      { name: 'Team Phoenix', players: [['AceHunter', 'IGL'], ['NightWolf', 'Rusher'], ['ZeroPing', 'Sniper'], ['RushKing', 'Support']] },
      { name: 'Night Raiders', players: [['SilentAim', 'IGL'], ['FrostByte', 'Rusher'], ['IronFist', 'Sniper'], ['GhostRider', 'Support']] },
      { name: 'Desert Kings', players: [['SandStorm', 'IGL'], ['QuickScope', 'Rusher'], ['Medic07', 'Sniper'], ['Falcon', 'Support']] }
    ],
    id: 'TRN-1001',
    prizes: [25000, 15000, 7000, 3000], title: 'Winter Squad Showdown', game: 'BGMI', mode: 'Squad', map: 'Erangel', startTime: '2026-12-19T18:00:00+05:30', prizePool: 50000, status: 'Upcoming', image: 'target', featured: true,
    room: { id: '51930274', key: 'WSS719' },
    invites: [{ team: 'Iron Hawks', by: 'Dev', slot: 2 }, { team: 'Zone Breakers', by: 'Meera', slot: 1 }] },
  { about: 'A fast duo cup on Bermuda. Grab your partner and play for the top spot.',
    slots: 48, roles: ['IGL', 'Rusher'],
    teams: [
      { name: 'Blaze Duo', players: [['BlazeX', 'IGL'], ['TinyTitan', 'Rusher']] },
      { name: 'Venom Pair', players: [['Viper07', 'IGL'], ['LootLord', 'Rusher']] },
      { name: 'Sky Hawks', players: [['HawkEye', 'IGL'], ['SwiftFox', 'Rusher']] }
    ],
    id: 'TRN-1002',
    prizes: [8000, 5000, 2000], title: 'Duo Rush Cup', game: 'Free Fire', mode: 'Duo', map: 'Bermuda', startTime: '2026-12-13T20:00:00+05:30', prizePool: 15000, status: 'Upcoming', image: 'zone',
    // Demo values. roomOpen shows the room right away, so it can be tested before match day
    room: { id: '74821936', key: 'RUSH42' }, roomOpen: true,
    invites: [{ team: 'Rush Mates', by: 'Sahil', slot: 1 }] },
  { about: 'Five-versus-five tactical matches on Ascent, played live tonight.',
    slots: 40, roles: ['IGL', 'Duelist', 'Controller', 'Sentinel', 'Initiator'],
    teams: [
      { name: 'Team Cipher', players: [['Cipher', 'IGL'], ['Phantom', 'Duelist'], ['Echo', 'Controller'], ['Nova', 'Sentinel'], ['Drift', 'Initiator']] },
      { name: 'Zero Hour', players: [['Onyx', 'IGL'], ['Blink', 'Duelist'], ['Haze', 'Controller'], ['Warden', 'Sentinel'], ['Pulse', 'Initiator']] }
    ],
    id: 'TRN-1003',
    prizes: [15000, 7000, 3000], title: 'Tactical Night League', game: 'Valorant', mode: '5v5', map: 'Ascent', startTime: '2026-12-04T20:30:00+05:30', prizePool: 25000, status: 'Ongoing', image: 'shield' },
  { about: 'Solo players dropped into Miramar. Only the best survivor takes the series.',
    slots: 100, players: ['LoneStar','DesertFox','Hawk'],
    id: 'TRN-1004',
    prizes: [5000, 3000, 2000], title: 'Solo Survivor Series', game: 'BGMI', mode: 'Solo', map: 'Miramar', startTime: '2026-11-28T19:00:00+05:30', prizePool: 10000, status: 'Completed', image: 'cup' },
  { about: 'Weekend squad battles on Purgatory.',
    slots: 48, roles: ['IGL', 'Rusher', 'Sniper', 'Support'],
    teams: [
      { name: 'Mamba Squad', players: [['Mamba', 'IGL'], ['Stormy', 'Rusher'], ['Raptor', 'Sniper'], ['Shade', 'Support']] },
      { name: 'Wild Cards', players: [['Joker', 'IGL'], ['Maverick', 'Rusher'], ['Comet', 'Sniper'], ['Bolt', 'Support']] }
    ],
    id: 'TRN-1005',
    prizes: [4000, 2500, 1500], title: 'Weekend Clash', game: 'Free Fire', mode: 'Squad', map: 'Purgatory', startTime: '2026-12-06T17:00:00+05:30', prizePool: 8000, status: 'Cancelled', image: 'zone' }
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
  money: amount => amount.toLocaleString('en-IN'),
  prize(e) { return this.money(e.prizePool); },
  art: e => '../assets/images/events/' + e.image + '.svg',
  badge: e => '<span class="badge badge-' + e.status.toLowerCase() + '">' + e.status + '</span>',
  // Always shown in India time
  date: e => new Date(e.startTime).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' }),
  time: e => new Date(e.startTime).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase(),
  startTime: e => new Date(e.startTime).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true
  })
};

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
    sponsor: 'voltix',
    rewards: ['headset', 'mouse', 'keyboard', 'mousepad'],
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
    sponsor: 'pixelforge',
    rewards: ['headset', 'mouse', 'mousepad'],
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
    sponsor: 'pixelforge',
    rewards: ['keyboard', 'headset', 'mouse'],
    prizes: [15000, 7000, 3000], title: 'Tactical Night League', game: 'Valorant', mode: '5v5', map: 'Ascent', startTime: '2026-12-04T20:30:00+05:30', prizePool: 25000, status: 'Ongoing', image: 'shield',
    // Demo values: the user's team in this live match, so the room credentials can be seen
    room: { id: '63058214', key: 'NIGHT7' },
    demoEntry: { team: 'Night Owls', mine: 0, players: [['Ashish', 'IGL', 'Ashish#IN01'], ['Viper', 'Duelist', 'Viper#4521'],
      ['Mist', 'Controller', 'Mist#7788'], ['Sage', 'Sentinel', 'Sage#1290'], ['Flint', 'Initiator', 'Flint#3345']] } },
  { about: 'Solo players dropped into Miramar. Only the best survivor takes the series.',
    slots: 100, players: ['LoneStar','DesertFox','Hawk','Viper','Ranger','Ghost','Falcon','Storm'],
    // Final standings, best first. Prizes go to the ranks in order
    results: [
      { name: 'DesertFox', kills: 12, points: 27 }, { name: 'LoneStar', kills: 9, points: 22 },
      { name: 'Ghost', kills: 8, points: 18 }, { name: 'Hawk', kills: 6, points: 14 },
      { name: 'Viper', kills: 5, points: 11 }, { name: 'Falcon', kills: 3, points: 8 },
      { name: 'Storm', kills: 2, points: 5 }, { name: 'Ranger', kills: 1, points: 3 }
    ],
    id: 'TRN-1004',
    sponsor: 'voltix',
    rewards: ['headset', 'mouse', 'mousepad'],
    prizes: [5000, 3000, 2000], title: 'Solo Survivor Series', game: 'BGMI', mode: 'Solo', map: 'Miramar', startTime: '2026-11-28T19:00:00+05:30', prizePool: 10000, status: 'Completed', image: 'cup' },
  { about: 'Weekend squad battles on Purgatory.',
    slots: 48, roles: ['IGL', 'Rusher', 'Sniper', 'Support'],
    teams: [
      { name: 'Mamba Squad', players: [['Mamba', 'IGL'], ['Stormy', 'Rusher'], ['Raptor', 'Sniper'], ['Shade', 'Support']] },
      { name: 'Wild Cards', players: [['Joker', 'IGL'], ['Maverick', 'Rusher'], ['Comet', 'Sniper'], ['Bolt', 'Support']] }
    ],
    id: 'TRN-1005',
    sponsor: 'voltix',
    rewards: ['headset', 'mouse', 'mousepad'],
    prizes: [4000, 2500, 1500], title: 'Weekend Clash', game: 'Free Fire', mode: 'Squad', map: 'Purgatory', startTime: '2026-12-06T17:00:00+05:30', prizePool: 8000, status: 'Cancelled', image: 'zone' }
];

/* Prize items. An event lists them best rank first in `rewards` */
const REWARDS = { headset: 'Gaming Headset', mouse: 'Gaming Mouse', keyboard: 'Mechanical Keyboard', mousepad: 'Mouse Pad' };

/* Made-up demo sponsors. The key is also the logo file name in images/sponsors */
const SPONSORS = { voltix: 'Voltix', pixelforge: 'Pixel Forge' };

/* Same rules for every demo tournament */
const RULES = [
  'Join the room 15 minutes before the start time',
  'Use only your own registered game account',
  'Hacks, scripts and teaming are not allowed',
  'Emulators are not allowed unless announced',
  'The organiser\u2019s decision on results is final'
];

/* Helpers shared by the tournament pages */
const ASSETS = new URL('../', document.currentScript.src).href; // the assets folder

const EventUI = {
  icon: name => '<span class="icon icon-' + name + '" aria-hidden="true"></span>',
  money: amount => amount.toLocaleString('en-IN'),
  prize(e) { return this.money(e.prizePool); },
  art: e => ASSETS + 'images/events/' + e.image + '.svg',
  sponsorLogo: key => ASSETS + 'images/sponsors/' + key + '.svg',
  // The user's own registration for a tournament, or null
  registration(e) {
    try { return JSON.parse(UI.keep.get('registration-' + e.id)) || e.demoEntry || null; } catch (error) { return e.demoEntry || null; }
  },
  // The ID chip: after copying, it shows a green check for a moment
  copyId(button, id) {
    let timer;
    const state = done => {
      button.classList.toggle('copied', done);
      button.querySelector('.icon').className = 'icon icon-' + (done ? 'clipboard-document-check' : 'square-2-stack');
    };
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(id);
        state(true);
        clearTimeout(timer);
        timer = setTimeout(() => state(false), 2000);
        UI.toast('ID copied', 'success');
      } catch (error) {
        UI.toast('Could not copy the ID', 'error');
      }
    });
  },
  // Background colour of each cover art, for headers that show the whole picture
  artColor: e => ({ target: '#2563EB', zone: '#0B1220', shield: '#1D4ED8', cup: '#0B1220' })[e.image],
  badge: e => '<span class="badge badge-' + e.status.toLowerCase() + '">' + e.status + '</span>',
  // Always shown in India time
  date: e => new Date(e.startTime).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short' }),
  time: e => new Date(e.startTime).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase(),
  startTime: e => new Date(e.startTime).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true
  })
};

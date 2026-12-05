/* Banners, announcements and support links (demo). Saved in this browser only; real lists need a server */
const Store = (key, start) => {
  const all = () => {
    try { return JSON.parse(UI.keep.get(key)) || start.map(item => ({ ...item })); }
    catch (error) { return start.map(item => ({ ...item })); }
  };
  // Adds an item, or replaces the one with the same id. False if the browser could not store it
  const save = item => {
    const list = all();
    const at = list.findIndex(other => other.id === item.id);
    if (at < 0) list.push(item); else list[at] = item;
    const text = JSON.stringify(list);
    UI.keep.set(key, text);
    return UI.keep.get(key) === text;
  };
  return { all, save };
};

// Pages of the user app that a banner can open
const BANNER_TARGETS = ['Tournaments', 'Announcements', 'Leaderboard', 'FAQs', 'Help'];

const Banners = Store('admin-banners', [
  { id: 'B-1', title: 'Find your next match', text: 'Browse live and upcoming tournaments.', image: 'banner:play', target: 'Tournaments', active: true },
  { id: 'B-2', title: 'Squad up with friends', text: 'Learn how to create a team and invite players.', image: 'banner:squad', target: 'FAQs', active: true },
  { id: 'B-3', title: 'Join the community', text: 'Reach our support team and other players.', image: 'banner:community', target: 'Help', active: true }
]);

const Announcements = Store('admin-announcements', [
  { id: 'A-1', title: 'Tactical Night League is live', text: 'The 5v5 matches on Ascent are being played tonight.', image: 'shield', time: '2026-12-04T20:30:00+05:30', active: true },
  { id: 'A-2', title: 'Winter Squad Showdown registration is open', text: 'Create your squad and invite your players before match day.', image: 'target', time: '2026-12-03T11:00:00+05:30', active: true },
  { id: 'A-3', title: 'Weekend Clash is cancelled', text: 'This Free Fire squad tournament will not be played.', image: 'zone', time: '2026-12-02T18:15:00+05:30', active: true },
  { id: 'A-4', title: 'Solo Survivor Series results are out', text: 'DesertFox takes first place. Check the final standings.', image: 'cup', time: '2026-11-29T10:00:00+05:30', active: true }
]);
// "4 Dec, 8:30 PM", in India time
Announcements.when = time => {
  const part = options => new Date(time).toLocaleString('en-US', { timeZone: 'Asia/Kolkata', ...options });
  return `${part({ day: 'numeric' })} ${part({ month: 'short' })}, ${part({ hour: 'numeric', minute: '2-digit' })}`;
};

// One link for each platform
const PLATFORMS = [
  { id: 'whatsapp', name: 'WhatsApp', icon: 'chat-bubble-oval-left-ellipsis' },
  { id: 'youtube', name: 'YouTube', icon: 'play-circle' },
  { id: 'instagram', name: 'Instagram', icon: 'camera' },
  { id: 'discord', name: 'Discord', icon: 'chat-bubble-left-right' },
  { id: 'email', name: 'Email', icon: 'envelope' },
  { id: 'telegram', name: 'Telegram', icon: 'paper-airplane' },
  { id: 'facebook', name: 'Facebook', icon: 'user-group' },
  { id: 'website', name: 'Website', icon: 'globe-alt' }
];
const SupportLinks = Store('admin-support', ['whatsapp', 'youtube', 'instagram', 'discord', 'email'].map(id => ({ id, url: '', active: true })));
SupportLinks.platform = id => PLATFORMS.find(p => p.id === id);

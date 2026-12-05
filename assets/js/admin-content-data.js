/* Banners, announcements, support links, FAQs and pages (demo). Saved in this browser only; real lists need a server */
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

// Categories are the tabs on the user app's FAQs page
const FAQ_CATEGORIES = ['Registration', 'Team', 'Match', 'Account'];
const Faqs = Store('admin-faqs', [
  { id: 'F-1', category: 'Registration', question: 'How do I register for a tournament?', answer: 'Open an upcoming tournament and tap Register Now. Fill in your in-game details and submit.', active: true },
  { id: 'F-2', category: 'Team', question: 'How do I create a team?', answer: 'On the registration page, enter your team name and your own in-game name and UID, then tap Create Team. You become the IGL.', active: true },
  { id: 'F-3', category: 'Team', question: 'How do my teammates join?', answer: 'The IGL taps Invite next to an empty role and shares the link. Each player accepts and fills in their own details.', active: true },
  { id: 'F-4', category: 'Registration', question: 'When is my registration confirmed?', answer: 'Solo players are confirmed right away. A team is confirmed once every role has been filled.', active: true },
  { id: 'F-5', category: 'Match', question: 'Where do I find the Room ID and Key?', answer: 'They appear on your team page 15 minutes before the match starts. Only confirmed players can see them.', active: true },
  { id: 'F-6', category: 'Match', question: 'Where can I see the results?', answer: 'Open a completed tournament and tap View Results.', active: true },
  { id: 'F-7', category: 'Account', question: 'How do I change my password?', answer: 'Go to Profile, tap Edit profile and use the Change password section.', active: true }
]);

// Text pages of the app. The starting ones are empty until the real text is written
const Pages = Store('admin-pages', [
  { id: 'P-1', title: 'Terms and Conditions', content: '', updated: '', active: true },
  { id: 'P-2', title: 'Privacy Policy', content: '', updated: '', active: true },
  { id: 'P-3', title: 'About us', content: '', updated: '', active: true }
]);
// "5 Dec 2026", in India time
Pages.day = time => {
  const part = options => new Date(time).toLocaleString('en-US', { timeZone: 'Asia/Kolkata', ...options });
  return `${part({ day: 'numeric' })} ${part({ month: 'short' })} ${part({ year: 'numeric' })}`;
};

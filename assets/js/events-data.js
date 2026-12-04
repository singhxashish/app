/* Demo events. Replace with real data from a server later. */
const EVENTS = [
  { id: 'winter-beats', organizer: 'Beat Collective', going: 1200,
    about: 'An evening of live music with indie bands and DJs under the winter sky. Food stalls and a chill-out zone are open all night.',
    highlights: ['Live bands and DJ sets', 'Food and drink stalls', 'Entry for ages 16 and above'],
    title: 'Winter Beats Festival', category: 'Music', date: 'Sat, 19 Dec', time: '6:00 PM', place: 'Phoenix Arena', price: 799, image: 'music', featured: true },
  { id: 'dev-meetup', organizer: 'Code Circle', going: 150,
    about: 'Meet local developers, watch short talks and share what you are building. Beginners are welcome.',
    highlights: ['Three short talks', 'Open networking hour', 'Bring your laptop if you like'],
    title: 'Developer Meetup', category: 'Tech', date: 'Sun, 13 Dec', time: '11:00 AM', place: 'Innovation Hub', price: 0, image: 'tech' },
  { id: 'football-cup', organizer: 'City Sports Club', going: 600,
    about: 'Eight local teams play for the city cup. Come early to get good seats and support your team.',
    highlights: ['Knockout matches', 'Family seating area', 'Trophy ceremony at the end'],
    title: 'City Football Cup', category: 'Sports', date: 'Sat, 26 Dec', time: '4:00 PM', place: 'Central Ground', price: 199, image: 'sports' },
  { id: 'food-carnival', organizer: 'Taste Street', going: 900,
    about: 'Street food from across the country in one park, with games and music through the afternoon.',
    highlights: ['40+ food stalls', 'Games for kids', 'Live acoustic music'],
    title: 'Street Food Carnival', category: 'Food', date: 'Sun, 27 Dec', time: '12:00 PM', place: 'Lake View Park', price: 99, image: 'food' }
];

/* Helpers shared by the events pages */
const EventUI = {
  icon: name => '<span class="icon icon-' + name + '" aria-hidden="true"></span>',
  price: e => e.price ? '\u20B9' + e.price : 'Free',
  art: e => '../assets/images/events/' + e.image + '.svg',
  saved: () => new Set((UI.store.get('saved') || '').split('|').filter(Boolean)),
  toggleSaved(title) {
    const set = this.saved();
    const on = !set.has(title);
    set[on ? 'add' : 'delete'](title);
    UI.store.set('saved', [...set].join('|'));
    UI.toast(on ? 'Event saved' : 'Removed from saved', on ? 'success' : 'info');
    return on;
  }
};

/* Prizes the signed-in player has won (demo). Real winnings and claims need a backend.
   Only the claim status is kept in this browser; the delivery details are never stored. */
const Rewards = (() => {
  const list = [
    { id: 'RW-1', image: 'keyboard', prize: 'Mechanical Keyboard', event: 'Night Ops Cup', game: 'BGMI', mode: 'Squad', place: '1st Place', date: '28 Nov' },
    { id: 'RW-2', image: 'mouse', prize: 'Gaming Mouse', event: 'Rush Hour Duo', game: 'Free Fire', mode: 'Duo', place: '2nd Place', date: '21 Nov' },
    { id: 'RW-3', image: 'mousepad', prize: 'Mouse Pad', event: 'Monsoon Solo Clash', game: 'BGMI', mode: 'Solo', place: '3rd Place', date: '2 Nov', status: 'Delivered' }
  ];
  // '' = waiting to be claimed, otherwise 'Processing' or 'Delivered'
  const status = r => r.status || (UI.keep.get('claimed-' + r.id) ? 'Processing' : '');
  const claim = r => UI.keep.set('claimed-' + r.id, '1');

  // Picture, prize name, tournament and place: used on the list and claim pages
  const summary = r => {
    const make = (tag, className, text) => {
      const el = document.createElement(tag);
      el.className = className;
      if (text) el.textContent = text;
      return el;
    };
    const image = make('img', 'reward-image');
    image.src = `../assets/images/prizes/${r.image}.svg`;
    image.alt = '';
    const info = make('div', 'reward-info');
    info.append(make('p', 'reward-prize', r.prize), make('p', 'reward-meta', r.event), make('p', 'reward-meta', `${r.place} \u00B7 ${r.date}`));
    return [image, info];
  };

  return { list, status, claim, summary };
})();

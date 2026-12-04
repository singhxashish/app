/* Leaderboard: top ten for the chosen period, with your own rank pinned below (demo) */
(() => {
  const $ = x => document.getElementById(x);
  // Demo standings: [name, matches, kills, points], best first. Real ones need a backend
  const boards = {
    week: {
      top: [['DesertFox', 6, 41, 96], ['LoneStar', 6, 35, 84], ['Ghost', 5, 31, 77], ['Hawk', 6, 28, 70], ['Viper', 5, 27, 66], ['Falcon', 5, 24, 61], ['Mamba', 4, 23, 57], ['Joker', 5, 20, 52], ['Storm', 4, 19, 48], ['Ranger', 4, 17, 43]],
      mine: [11, 4, 21, 38]
    },
    season: {
      top: [['LoneStar', 31, 236, 512], ['DesertFox', 29, 228, 498], ['Mamba', 30, 201, 455], ['Ghost', 27, 189, 421], ['Viper', 28, 176, 397], ['Joker', 26, 170, 372], ['Hawk', 25, 161, 349], ['Comet', 27, 154, 327], ['Falcon', 23, 149, 305], ['Storm', 24, 144, 281]],
      mine: [14, 24, 138, 236]
    }
  };

  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const avatar = name => {
    const el = make('span', 'player-avatar', name.charAt(0).toUpperCase());
    el.setAttribute('aria-hidden', 'true');
    return el;
  };
  const row = (tag, className, rank, name, [matches, kills, points]) => {
    const el = make(tag, className);
    const info = make('div', 'player-info');
    info.append(make('p', 'player-name', name), make('p', 'player-meta', `${matches} matches \u00B7 ${kills} kills`));
    const score = make('p', 'player-points', points);
    score.append(make('span', 'points-label', 'points'));
    el.append(make('span', 'player-rank', rank), avatar(name), info, score);
    return el;
  };

  const tabs = [...document.querySelectorAll('.board-tab')];
  const show = period => {
    const { top, mine } = boards[period];
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.period === period)));
    // The first three stand on a podium: 1st in the middle (placed by CSS)
    $('podium').replaceChildren(...top.slice(0, 3).map(([name, , , points], i) => {
      const el = make('li', `step step-${i + 1}`);
      const face = make('div', 'step-face');
      face.append(avatar(name), make('span', 'step-rank', i + 1));
      el.append(face, make('p', 'step-name', name), make('p', 'step-points', `${points} points`));
      return el;
    }));
    $('ranks').replaceChildren(...top.slice(3).map(([name, ...stats], i) => row('li', 'player', i + 4, name, stats)));
    const [rank, ...stats] = mine;
    $('mine').replaceChildren(row('div', 'player', rank, 'You', stats));
    UI.store.set('boardPeriod', period);
  };

  tabs.forEach(tab => tab.addEventListener('click', () => show(tab.dataset.period)));
  show(UI.store.get('boardPeriod') === 'season' ? 'season' : 'week');
})();

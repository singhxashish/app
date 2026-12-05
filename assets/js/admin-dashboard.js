/* Admin dashboard (demo): one pie chart for users and one for tournaments, drawn as plain SVG */
(() => {
  const $ = x => document.getElementById(x);
  const { make } = Admin;
  const svg = (tag, attributes) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
  };
  // A point on the circle; 0 is at the top and the share runs clockwise
  const point = share => {
    const angle = share * 2 * Math.PI;
    return `${(100 + 100 * Math.sin(angle)).toFixed(3)} ${(100 - 100 * Math.cos(angle)).toFixed(3)}`;
  };

  // Whole percentages that always add up to 100
  const percents = (counts, total) => {
    const exact = counts.map(c => total ? c * 100 / total : 0);
    const whole = exact.map(Math.floor);
    let left = total ? 100 - whole.reduce((a, b) => a + b, 0) : 0;
    exact.map((v, i) => [v - whole[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { whole[i] += 1; left -= 1; } });
    return whole;
  };

  const pie = (parts, total, label) => {
    const chart = svg('svg', { class: 'pie', viewBox: '-1 -1 202 202', role: 'img', 'aria-label': label });
    const shown = parts.filter(p => p.count);
    if (shown.length < 2) chart.append(svg('circle', { cx: 100, cy: 100, r: 100, class: 'slice ' + (shown.length ? shown[0].tone : 'tone-none') }));
    else {
      let from = 0;
      shown.forEach(p => {
        const to = from + p.count / total;
        chart.append(svg('path', { class: 'slice ' + p.tone, d: `M100 100 L${point(from)} A100 100 0 ${to - from > .5 ? 1 : 0} 1 ${point(to)} Z` }));
        from = to;
      });
    }
    return chart;
  };

  // The chart, and under it every value in words, so nothing depends on colour alone
  const draw = (box, noun, parts) => {
    const total = parts.reduce((sum, p) => sum + p.count, 0);
    const share = percents(parts.map(p => p.count), total);
    const sum = make('p', 'chart-total');
    sum.append(make('strong', '', String(total)), ` ${total === 1 ? noun : noun + 's'}`);
    const legend = make('ul', 'legend');
    legend.append(...parts.map((p, i) => {
      const item = make('li', 'legend-row');
      const key = make('span', 'legend-key ' + p.tone);
      key.setAttribute('aria-hidden', 'true');
      item.append(key, make('span', 'legend-name', p.name), make('span', 'legend-count', String(p.count)), make('span', 'legend-share', share[i] + '%'));
      return item;
    }));
    $(box).replaceChildren(pie(parts, total, parts.map(p => `${p.name} ${p.count}`).join(', ')), sum, legend);
  };

  const render = () => {
    const active = Users.list.filter(Users.isActive).length;
    draw('usersChart', 'user', [
      { name: 'Active', count: active, tone: 'tone-blue' },
      { name: 'Banned', count: Users.list.length - active, tone: 'tone-red' }
    ]);
    const list = Tournaments.all();
    draw('toursChart', 'tournament', [['Upcoming', 'tone-blue'], ['Ongoing', 'tone-green'], ['Completed', 'tone-violet'], ['Cancelled', 'tone-red']]
      .map(([name, tone]) => ({ name, tone, count: list.filter(t => t.status === name).length })));
  };
  // Runs on first load and when coming back from another page, which may have changed the numbers
  window.addEventListener('pageshow', render);
})();

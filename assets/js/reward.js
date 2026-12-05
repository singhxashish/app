/* My Rewards: prizes waiting to be claimed, and the ones already claimed */
(() => {
  const $ = x => document.getElementById(x);
  const tabs = [...document.querySelectorAll('.reward-tab')];
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    return el;
  };

  const card = r => {
    const el = make('li', 'reward');
    const top = make('a', 'reward-top');
    top.href = 'detail.html?id=' + r.id;
    const arrow = make('span', 'icon icon-chevron-right reward-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    top.append(...Rewards.summary(r), arrow);
    el.append(top);
    const status = Rewards.status(r);
    if (!status) {
      const button = make('a', 'btn', 'Claim Reward');
      button.href = 'claim.html?id=' + r.id;
      el.append(button);
    } else {
      const row = make('div', 'reward-state');
      row.append(make('span', '', status === 'Delivered' ? 'Sent to you' : 'Claim received'), make('span', 'reward-badge ' + status.toLowerCase(), status));
      el.append(row);
    }
    return el;
  };

  const show = view => {
    const ready = Rewards.list.filter(r => !Rewards.status(r));
    const items = view === 'ready' ? ready : Rewards.list.filter(r => Rewards.status(r));
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.view === view)));
    $('readyCount').textContent = ready.length;
    $('list').replaceChildren(...items.map(card));
    $('empty').hidden = items.length > 0;
    $('empty').textContent = view === 'ready' ? 'Nothing to claim right now.' : 'No claimed rewards yet.';
    UI.store.set('rewardTab', view);
  };

  tabs.forEach(tab => tab.addEventListener('click', () => show(tab.dataset.view)));
  // Runs on first load and when coming back from the claim page
  window.addEventListener('pageshow', () => {
    show(UI.store.get('rewardTab') === 'claimed' ? 'claimed' : 'ready');
    const flash = UI.store.get('rewardFlash');
    if (flash) {
      UI.store.set('rewardFlash', '');
      UI.toast(flash, 'success');
    }
  });
})();

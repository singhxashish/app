/* Reward details: the prize, where it was won and how far the claim has got (demo) */
(() => {
  const $ = x => document.getElementById(x);
  const id = new URLSearchParams(location.search).get('id');
  const reward = Rewards.list.find(r => r.id === id);
  if (!reward) return location.replace('index.html');

  $('art').src = `../assets/images/prizes/${reward.image}.svg`;
  $('title').textContent = reward.prize;
  $('rid').textContent = reward.id;
  ['event', 'place', 'game', 'mode', 'date'].forEach(key => { $(key).textContent = reward[key]; });
  $('claim').href = 'claim.html?id=' + reward.id;
  $('copy').addEventListener('click', () => EventUI.copyId($('copy'), reward.id));

  const render = () => {
    const status = Rewards.status(reward);
    const done = { '': 1, Processing: 2, Delivered: 3 }[status];
    $('status').textContent = status || 'Ready to Claim';
    $('status').className = 'badge reward-badge ' + (status ? status.toLowerCase() : 'processing');
    $('steps').replaceChildren(...['Prize won', 'Claim submitted', 'Prize delivered'].map((label, i) => {
      const step = document.createElement('li');
      step.className = 'step' + (i < done ? ' done' : '');
      const mark = document.createElement('span');
      mark.className = 'step-mark';
      if (i < done) mark.innerHTML = EventUI.icon('check');
      else mark.textContent = i + 1;
      const text = document.createElement('span');
      text.textContent = label;
      step.append(mark, text);
      return step;
    }));
    $('note').textContent = {
      '': 'Add your delivery details to receive this prize.',
      Processing: 'Your claim has been received and is being processed.',
      Delivered: 'This prize has been sent to you.'
    }[status];
    $('bar').hidden = Boolean(status);
  };

  // Runs on first load and when coming back from the claim page
  window.addEventListener('pageshow', () => {
    render();
    const flash = UI.store.get('rewardFlash');
    if (flash) {
      UI.store.set('rewardFlash', '');
      UI.toast(flash, 'success');
    }
  });
})();

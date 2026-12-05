/* Claim Reward: delivery details for one prize (demo, the details are only checked) */
(() => {
  const id = new URLSearchParams(location.search).get('id');
  const reward = Rewards.list.find(r => r.id === id);
  // Unknown or already claimed: nothing to do here
  if (!reward || Rewards.status(reward)) return location.replace('index.html');

  const form = document.getElementById('claimForm');
  document.getElementById('prize').append(...Rewards.summary(reward));
  form.elements.name.value = (UI.store.get('name') || '').trim();

  Object.assign(Validate, {
    phone: v => /^[6-9]\d{9}$/.test(v) ? '' : 'Enter a 10 digit phone number',
    address: v => v.trim().length >= 8 ? '' : 'Enter your full address',
    city: v => v.trim().length >= 2 ? '' : 'Enter your city',
    pin: v => /^[1-9]\d{5}$/.test(v) ? '' : 'Enter a 6 digit PIN code'
  });
  // Number fields take digits only. A pasted or autofilled +91 is dropped from the phone number
  const digits = (input, max, tidy = v => v) => input.addEventListener('input', () => {
    const value = tidy(input.value.replace(/\D/g, '')).slice(0, max);
    if (value !== input.value) input.value = value;
  });
  digits(form.elements.phone, 10, v => v.length === 12 && v.startsWith('91') ? v.slice(2) : v);
  digits(form.elements.pin, 6);
  Validate.watch(form);

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!Validate.form(form)) return;
    document.activeElement.blur();
    UI.load(form.querySelector('[type=submit]'), () => {
      Rewards.claim(reward);
      UI.store.set('rewardTab', 'claimed');
      UI.store.set('rewardFlash', 'Claim submitted (demo)');
      // Go back to whichever rewards page opened this one
      const from = document.referrer.split(/[?#]/)[0];
      if (['index.html', 'detail.html'].some(page => from === new URL(page, location.href).href)) history.back();
      else location.replace('index.html');
    });
  });
  // Coming back to this page after claiming must not offer the form again
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

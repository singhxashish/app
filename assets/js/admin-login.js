/* Admin log in (demo): email and password, then a one-time code, in the same card.
   A static site cannot protect anything: real log in and OTP need a server */
(() => {
  if (UI.store.get('adminEmail')) return location.replace('dashboard.html');
  const $ = x => document.getElementById(x);
  const form = $('loginForm');
  const otpForm = $('otpForm');
  const boxes = [...document.querySelectorAll('#otp input')];
  const verify = $('verify');
  const resend = $('resend');
  let timer;

  const code = () => boxes.map(b => b.value).join('');
  const refresh = () => { verify.disabled = code().length !== 6; };

  function startTimer() {
    let seconds = 30;
    const paint = () => { $('count').textContent = seconds > 0 ? 'in 0:' + String(seconds).padStart(2, '0') : ''; };
    resend.disabled = true;
    paint();
    clearInterval(timer);
    timer = setInterval(() => {
      seconds -= 1;
      paint();
      if (seconds <= 0) {
        clearInterval(timer);
        resend.disabled = false;
      }
    }, 1000);
  }

  // Which half of the card is showing. The browser's Back button returns from the code to the log in
  function show(otp) {
    $('stepLogin').hidden = otp;
    $('stepOtp').hidden = !otp;
    clearInterval(timer);
    boxes.forEach(b => { b.value = ''; });
    boxes[0].closest('.field').classList.remove('invalid');
    refresh();
    if (!otp) return;
    $('sentTo').textContent = form.elements.email.value.trim();
    startTimer();
    boxes[0].focus();
  }
  history.replaceState(null, '');
  window.addEventListener('popstate', () => show(Boolean(history.state && history.state.otp)));

  Validate.watch(form);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!$('stepOtp').hidden || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load(form.querySelector('[type=submit]'), () => {
      history.pushState({ otp: true }, '');
      show(true);
      UI.toast('OTP sent (demo)', 'success');
    });
  });

  // Spreads typed, pasted or auto-filled digits across the boxes
  function fill(start, text) {
    const digits = text.replace(/\D/g, '').slice(0, 6);
    if (digits.length === 6) start = 0;
    let i = start;
    for (const d of digits) if (boxes[i]) boxes[i++].value = d;
    if (digits) boxes[Math.min(i, 5)].focus();
    else boxes[start].value = '';
    refresh();
  }
  boxes.forEach((box, i) => {
    box.addEventListener('focus', () => box.select());
    box.addEventListener('input', () => {
      const text = box.value;
      box.value = text.replace(/\D/g, '').slice(0, 1);
      fill(i, text);
    });
    box.addEventListener('paste', e => {
      e.preventDefault();
      fill(i, e.clipboardData.getData('text'));
    });
    box.addEventListener('keydown', e => {
      if (e.key === 'Backspace' && !box.value && i > 0) {
        e.preventDefault();
        boxes[i - 1].value = '';
        boxes[i - 1].focus();
        refresh();
      }
    });
  });

  resend.addEventListener('click', () => { UI.toast('OTP sent again (demo)'); startTimer(); });
  $('change').addEventListener('click', () => history.back());

  otpForm.addEventListener('submit', e => {
    e.preventDefault();
    if (code() !== '123456') {
      UI.setError(boxes[0], 'Incorrect OTP. Please try again.');
      return;
    }
    document.activeElement.blur();
    UI.load(verify, () => {
      // Left the code step while it was checking
      if ($('stepOtp').hidden) return;
      UI.store.set('adminEmail', form.elements.email.value.trim());
      location.replace('dashboard.html');
    });
  });
})();

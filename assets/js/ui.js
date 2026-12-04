/* Shared behaviour for every screen. */
const UI = (() => {
  // Block browser defaults: long-press menu, drag, pinch zoom.
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('dragstart', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());

  // Stop the page from sliding: touch scroll works only when content is taller than the screen.
  document.addEventListener('touchmove', e => {
    if (e.target.closest('[data-scroll-x]')) return;
    const screen = e.target.closest('.screen');
    if (!screen || screen.scrollHeight <= screen.clientHeight) e.preventDefault();
  }, { passive: false });

  let timer;
  const TOAST_ICONS = { info: 'information-circle', success: 'check-circle', error: 'exclamation-circle' };
  function toast(message, type = 'info') {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('role', 'status');
      el.innerHTML = '<span class="icon" aria-hidden="true"></span><span class="toast-text"></span>';
      document.querySelector('.app').appendChild(el);
      el.offsetHeight; // lets the first toast animate in
    }
    el.querySelector('.icon').className = 'icon icon-' + TOAST_ICONS[type];
    el.querySelector('.toast-text').textContent = message;
    el.className = 'toast ' + type + ' show';
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function setError(input, message) {
    const field = input.closest('.field');
    field.classList.toggle('invalid', Boolean(message));
    field.querySelector('.error').textContent = message || '';
  }

  const store = {
    set(key, value) { try { sessionStorage.setItem(key, value); } catch (e) {} },
    get(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }
  };

  // Clear a field's error as soon as the user edits it
  document.addEventListener('input', e => {
    const field = e.target.closest('.field');
    if (field) field.classList.remove('invalid');
  });

  // Show / hide password
  document.querySelectorAll('[data-toggle-password]').forEach(btn => {
    btn.addEventListener('pointerdown', e => e.preventDefault());
    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.addEventListener('click', () => {
      const input = btn.closest('.control').querySelector('input');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(show));
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  // Search boxes: the x button appears while there is text, and clears it
  document.querySelectorAll('[data-clear]').forEach(btn => {
    const input = btn.parentElement.querySelector('input');
    const sync = () => { btn.hidden = !input.value; };
    input.addEventListener('input', sync);
    window.addEventListener('pageshow', sync);
    btn.addEventListener('pointerdown', e => e.preventDefault());
    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.addEventListener('click', e => {
      e.preventDefault();
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    });
    sync();
  });

  // Features not built yet
  document.querySelectorAll('[data-soon]').forEach(el => {
    el.addEventListener('click', () => toast(el.dataset.soon + ' coming soon'));
  });

  // Shows a spinner on a button (demo delay), then runs the next step. Blocks double taps.
  function load(button, done) {
    if (button.classList.contains('loading')) return;
    button.classList.add('loading');
    button.setAttribute('aria-busy', 'true');
    setTimeout(() => { reset(button); done(); }, 700);
  }
  function reset(button) {
    button.classList.remove('loading');
    button.removeAttribute('aria-busy');
  }

  // Keyboard "next" key moves to the next field instead of sending the form early
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.target.getAttribute('enterkeyhint') !== 'next') return;
    e.preventDefault();
    const inputs = [...e.target.form.querySelectorAll('input')];
    inputs[inputs.indexOf(e.target) + 1].focus();
  });

  // Kept after the tab is closed, so an invite link opened in a new tab can see the team
  const keep = {
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) {} },
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  };

  // Back buttons that go to the previous page of this app; their href is used when there is none
  document.querySelectorAll('[data-back]').forEach(link => link.addEventListener('click', e => {
    if (history.length < 2 || !document.referrer.startsWith(location.origin + '/')) return;
    e.preventDefault();
    history.back();
  }));

  return { toast, setError, store, keep, load };
})();

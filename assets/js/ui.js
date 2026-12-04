/* Shared behaviour for every screen. */
const UI = (() => {
  // Block browser defaults: long-press menu, drag, pinch zoom.
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('dragstart', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());

  // Stop the page from sliding: touch scroll works only when content is taller than the screen.
  document.addEventListener('touchmove', e => {
    const screen = e.target.closest('.screen');
    if (!screen || screen.scrollHeight <= screen.clientHeight) e.preventDefault();
  }, { passive: false });

  let timer;
  function toast(message, type) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('role', 'status');
      document.querySelector('.app').appendChild(el);
    }
    el.className = 'toast' + (type ? ' ' + type : '');
    el.textContent = message;
    el.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { el.hidden = true; }, 2500);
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

  // Features not built yet
  document.querySelectorAll('[data-soon]').forEach(el => {
    el.addEventListener('click', () => toast(el.dataset.soon + ' coming soon'));
  });

  return { toast, setError, store };
})();

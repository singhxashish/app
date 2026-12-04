/* Shared form rules (replaces default browser validation popups). */
const Validate = {
  name: v => v.trim().length >= 2 ? '' : 'Enter your name',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address',
  password: v => v.length >= 8 ? '' : 'Password must be at least 8 characters',

  confirm: (v, form) => !v ? 'Confirm your password'
    : v === form.querySelector('#password').value ? '' : 'Passwords do not match',

  // Keeps the submit button disabled until every input (and any extra check) is valid.
  watch(form, extra = () => true) {
    const button = form.querySelector('[type=submit]');
    const inputs = [...form.querySelectorAll('input[data-rule]')];
    const check = input => this[input.dataset.rule](input.value, form);
    const update = () => {
      button.disabled = !(inputs.every(i => !check(i)) && extra());
      inputs.forEach(i => { if (i.closest('.invalid') && !check(i)) UI.setError(i, ''); });
    };
    // After leaving a filled field, say what is wrong with it
    inputs.forEach(input => input.addEventListener('blur', () => setTimeout(() => {
      if (input.value && document.activeElement !== input) UI.setError(input, check(input));
    }, 200)));
    form.addEventListener('input', update);
    form.addEventListener('click', update);
    window.addEventListener('pageshow', update);
    setInterval(update, 500); // catches browser autofill that sends no event
    update();
  },

  // Checks every input that has data-rule. Returns true if all pass.
  form(form) {
    let firstBad = null;
    form.querySelectorAll('input[data-rule]').forEach(input => {
      const message = this[input.dataset.rule](input.value, form);
      UI.setError(input, message);
      if (message && !firstBad) firstBad = input;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
};

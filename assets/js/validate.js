/* Shared form rules (replaces default browser validation popups). */
const Validate = {
  name: v => v.trim().length >= 2 ? '' : 'Enter your name',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address',
  password: v => v.length >= 8 ? '' : 'Password must be at least 8 characters',

  confirm: (v, form) => !v ? 'Confirm your password'
    : v === form.querySelector('#password').value ? '' : 'Passwords do not match',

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

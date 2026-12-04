/* Shared form rules (replaces default browser validation popups). */
const Validate = {
  name: v => v.trim().length >= 2 ? '' : 'Enter your full name',
  mobile: v => /^[6-9]\d{9}$/.test(v) ? '' : 'Enter a valid 10-digit mobile number',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address',
  password: v => v.length >= 8 ? '' : 'Password must be at least 8 characters',

  // Checks every input that has data-rule. Returns true if all pass.
  form(form) {
    let firstBad = null;
    form.querySelectorAll('input[data-rule]').forEach(input => {
      const message = this[input.dataset.rule](input.value);
      UI.setError(input, message);
      if (message && !firstBad) firstBad = input;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
};

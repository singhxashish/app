/* Admin: one form to add a game (form.html) and to update one (form.html?id=G-1) */
(() => {
  const $ = x => document.getElementById(x);
  const id = new URLSearchParams(location.search).get('id');
  const game = id ? Games.all().find(g => g.id === id) : null;
  if (id && !game) return location.replace('index.html');

  const form = $('gameForm');
  const status = $('status');
  let image = game ? game.image : '';
  let active = game ? game.active : true;

  const showImage = () => {
    $('preview').hidden = !image;
    $('coverEmpty').hidden = Boolean(image);
    $('change').hidden = !image;
    if (image) $('preview').src = Games.art({ image });
    $('pick').setAttribute('aria-label', image ? 'Change cover image' : 'Choose cover image');
  };
  const read = () => ({ name: form.elements.gameName.value.trim(), image, active });

  if (game) {
    document.title = $('heading').textContent = 'Edit game';
    $('save').textContent = 'Save changes';
    form.elements.gameName.value = game.name;
  }
  Games.paint(status, active);
  showImage();
  const before = JSON.stringify(read());

  // The form's click listener (Validate.watch) runs after this and updates the button
  status.addEventListener('click', () => {
    active = !active;
    Games.paint(status, active);
  });

  // The chosen picture is cropped to 2:1 and made small before it is kept
  [$('pick'), $('change')].forEach(b => b.addEventListener('click', () => $('file').click()));
  $('file').addEventListener('change', () => {
    const file = $('file').files[0];
    $('file').value = '';
    if (!file) return;
    const url = URL.createObjectURL(file);
    const picture = new Image();
    picture.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 320;
      const scale = Math.max(640 / picture.width, 320 / picture.height);
      const pen = canvas.getContext('2d');
      pen.fillStyle = '#FFFFFF';
      pen.fillRect(0, 0, 640, 320);
      pen.drawImage(picture, (640 - picture.width * scale) / 2, (320 - picture.height * scale) / 2, picture.width * scale, picture.height * scale);
      URL.revokeObjectURL(url);
      image = canvas.toDataURL('image/jpeg', .82);
      showImage();
      form.dispatchEvent(new Event('input'));
    };
    picture.onerror = () => {
      URL.revokeObjectURL(url);
      UI.toast('This image could not be opened', 'error');
    };
    picture.src = url;
  });

  Object.assign(Validate, {
    gameName: v => {
      const name = v.trim().toLowerCase();
      if (name.length < 2) return 'Enter the title';
      return Games.all().some(g => g.id !== id && g.name.toLowerCase() === name) ? 'This title is already added' : '';
    }
  });
  // A new game needs a picture; an update also needs something changed
  Validate.watch(form, () => Boolean(image) && (!game || JSON.stringify(read()) !== before));

  let saved = false;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (saved || $('save').disabled || !Validate.form(form)) return;
    document.activeElement.blur();
    UI.load($('save'), () => {
      const next = { id: game ? game.id : 'G-' + Date.now(), ...read() };
      if (!Games.save(next)) return UI.toast('Could not save. Try a different image', 'error');
      saved = true;
      UI.store.set('gameFlash', game ? 'Game updated (demo)' : 'Game created (demo)');
      if (document.referrer.split(/[?#]/)[0] === new URL('index.html', location.href).href) history.back();
      else location.replace('index.html');
    });
  });
  // Coming back to a form that was already saved starts it fresh
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();

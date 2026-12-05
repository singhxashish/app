/* Shared by every admin panel page: the log in check, who is logged in, the side menu and log out.
   This only hides pages in the browser. Real protection needs a server */
const Admin = (() => {
  const $ = x => document.getElementById(x);
  const scriptUrl = document.currentScript.src;
  const login = new URL('../../admin/login.html', scriptUrl).href;
  const email = UI.store.get('adminEmail');
  if (!email) location.replace(login);
  // Coming back with the Back button after logging out must not show the panel again
  window.addEventListener('pageshow', () => { if (!UI.store.get('adminEmail')) location.replace(login); });

  // The top bar: the email and the first letter of the name (or of the email)
  const who = () => {
    const now = UI.store.get('adminEmail') || '';
    $('adminEmail').textContent = now;
    $('avatar').textContent = (UI.keep.get('admin-name') || now).charAt(0).toUpperCase();
  };
  who();
  window.addEventListener('pageshow', who);

  // Side menu: always visible on wide screens, slides in on small ones
  const menu = open => {
    $('side').classList.toggle('open', open);
    $('scrim').hidden = !open;
    $('menu').setAttribute('aria-expanded', String(open));
  };
  $('menu').addEventListener('click', () => menu(true));
  $('scrim').addEventListener('click', () => menu(false));
  $('side').addEventListener('click', e => { if (e.target.closest('[data-soon]')) menu(false); });

  // Account menu under the avatar: Profile and Log out
  const account = open => {
    $('menuEmail').textContent = UI.store.get('adminEmail') || '';
    $('accountMenu').hidden = !open;
    $('accountButton').setAttribute('aria-expanded', String(open));
  };
  $('accountButton').addEventListener('click', () => account($('accountMenu').hidden));
  // A tap anywhere else, the Escape key or choosing an item closes it
  document.addEventListener('click', e => { if (!$('account').contains(e.target) || e.target.closest('.account-item')) account(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') account(false); });
  window.addEventListener('pageshow', () => account(false));

  $('logout').addEventListener('click', () => {
    UI.store.set('adminEmail', '');
    location.replace(login);
  });

  // Our own box over the page, in place of the browser's. Returns the function that closes it
  const modal = (box, title, first) => {
    const back = document.activeElement;
    const shade = make('div', 'dialog-shade');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'dialogTitle');
    const heading = make('h2', 'dialog-title', title);
    heading.id = 'dialogTitle';
    box.prepend(heading);
    const close = () => {
      shade.remove();
      document.removeEventListener('keydown', keys);
      window.removeEventListener('pagehide', close);
      if (back && back.isConnected) back.focus();
    };
    // Escape closes; Tab stays inside the box
    const keys = e => {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab') return;
      const all = [...box.querySelectorAll('button:not(:disabled)')];
      const next = all.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
      e.preventDefault();
      all[(next + all.length) % all.length].focus();
    };
    shade.append(box);
    shade.addEventListener('click', e => { if (e.target === shade) close(); });
    document.addEventListener('keydown', keys);
    window.addEventListener('pagehide', close);
    document.querySelector('.app').append(shade);
    first.focus();
    return close;
  };
  const press = (className, label, click) => {
    const el = make('button', className, label);
    el.type = 'button';
    el.addEventListener('click', click);
    return el;
  };
  // "Are you sure". Choosing a reason is optional
  const confirm = ({ title, text, reasons = [], action, tone = 'btn-red', done }) => {
    const box = make('div', 'dialog');
    box.append(make('p', 'dialog-text', text));
    let reason = '';
    let close;
    if (reasons.length) {
      const chips = make('div', 'filters dialog-reasons');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', 'Reason');
      chips.append(...reasons.map(name => {
        const chip = press('filter', name, () => {
          reason = reason === name ? '' : name;
          [...chips.children].forEach(other => other.setAttribute('aria-pressed', String(other.textContent === reason)));
        });
        chip.setAttribute('aria-pressed', 'false');
        return chip;
      }));
      box.append(make('p', 'dialog-label', 'Reason (optional)'), chips);
    }
    const cancel = press('btn btn-outline', 'Cancel', () => close());
    const go = press('btn ' + tone, action, () => {
      close();
      done(reason);
    });
    const actions = make('div', 'form-actions');
    actions.append(cancel, go);
    box.append(actions);
    close = modal(box, title, cancel);
  };
  // A list to pick one value from: [{ value, label, note, selected, disabled }]
  const choose = ({ title, options, done }) => {
    const box = make('div', 'dialog chooser');
    let close;
    const list = make('div', 'options');
    list.setAttribute('data-scroll-x', '');
    list.append(...options.map(o => {
      const option = press('option', undefined, () => {
        close();
        done(o.value);
      });
      option.disabled = Boolean(o.disabled);
      option.setAttribute('aria-pressed', String(Boolean(o.selected)));
      option.append(make('span', 'option-label', o.label), make('span', 'option-note', o.note || ''));
      return option;
    }));
    const cancel = press('btn btn-outline', 'Cancel', () => close());
    box.append(list, cancel);
    close = modal(box, title, list.querySelector('[aria-pressed="true"]') || cancel);
  };
  // A team's logo: the first letters of its name
  const teamLogo = name => {
    const el = make('span', 'team-logo', name.split(/\s+/).slice(0, 2).map(word => word.charAt(0)).join('').toUpperCase());
    el.setAttribute('aria-hidden', 'true');
    return el;
  };
  // A new element with a class and plain text (never HTML)
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  // Draws a switch and the word beside it. Off reads "Inactive" unless another word is given
  const paint = (button, active, off = 'Inactive') => {
    button.setAttribute('aria-checked', String(active));
    button.querySelector('.switch-text').textContent = active ? 'Active' : off;
  };
  // An Active / Inactive switch on a list. It saves straight away
  const toggle = (item, name, save, short = name) => {
    const button = make('button', 'switch');
    button.type = 'button';
    button.setAttribute('role', 'switch');
    const track = make('span', 'switch-track');
    track.setAttribute('aria-hidden', 'true');
    button.append(make('span', 'switch-text'), track);
    const label = () => {
      paint(button, item.active);
      button.setAttribute('aria-label', `${name}: ${item.active ? 'Active' : 'Inactive'}`);
    };
    label();
    button.addEventListener('click', () => {
      item.active = !item.active;
      if (!save(item)) {
        item.active = !item.active;
        return UI.toast('Could not save', 'error');
      }
      label();
      UI.toast(`${short} is ${item.active ? 'active' : 'inactive'} (demo)`, 'success');
    });
    return button;
  };
  // The Active / Inactive switch on a form
  const statusSwitch = (button, start) => {
    let active = start;
    paint(button, active);
    button.addEventListener('click', () => {
      active = !active;
      paint(button, active);
    });
    return () => active;
  };
  // Artwork: an uploaded picture is stored as data, the starting items use the app's own art
  const images = new URL('../images/', scriptUrl).href;
  const art = image => image.startsWith('data:image/') ? image
    : image.startsWith('banner:') ? images + 'banners/' + image.slice(7) + '.svg'
      : EventUI.art({ image: image || 'cup' });

  // A chosen picture, cropped to 2:1 and made small enough to keep
  const shrink = file => new Promise((done, fail) => {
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
      done(canvas.toDataURL('image/jpeg', .82));
    };
    picture.onerror = () => {
      URL.revokeObjectURL(url);
      fail(new Error('Not an image'));
    };
    picture.src = url;
  });
  // A logo keeps its own shape and any see-through parts; it only gets smaller
  const shrinkLogo = file => new Promise((done, fail) => {
    const url = URL.createObjectURL(file);
    const picture = new Image();
    picture.onload = () => {
      const scale = Math.min(1, 200 / Math.max(picture.width, picture.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(picture.width * scale));
      canvas.height = Math.max(1, Math.round(picture.height * scale));
      canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      done(canvas.toDataURL('image/png'));
    };
    picture.onerror = () => {
      URL.revokeObjectURL(url);
      fail(new Error('Not an image'));
    };
    picture.src = url;
  });
  // An uploaded logo is stored as data; the demo sponsors use the app's own logos
  const logoArt = logo => logo.startsWith('data:image/') ? logo : EventUI.sponsorLogo(logo);
  // The sponsor's logo box on a form
  const logoPicker = (form, start = '') => {
    let logo = start;
    const show = () => {
      $('logoPreview').hidden = !logo;
      $('logoEmpty').hidden = Boolean(logo);
      $('logoRemove').hidden = !logo;
      if (logo) $('logoPreview').src = logoArt(logo);
    };
    const changed = value => {
      logo = value;
      show();
      form.dispatchEvent(new Event('input'));
    };
    $('logoPick').addEventListener('click', () => $('logoFile').click());
    $('logoRemove').addEventListener('click', () => changed(''));
    $('logoFile').addEventListener('change', () => {
      const file = $('logoFile').files[0];
      $('logoFile').value = '';
      if (file) shrinkLogo(file).then(changed, badImage);
    });
    show();
    return () => logo;
  };
  const badImage = () => UI.toast('This image could not be opened', 'error');

  // The single image box on a form: choose and preview
  const picker = (form, start = '') => {
    let image = start;
    const show = () => {
      $('preview').hidden = !image;
      $('coverEmpty').hidden = Boolean(image);
      $('change').hidden = !image;
      if (image) $('preview').src = art(image);
      $('pick').setAttribute('aria-label', image ? 'Change image' : 'Choose image');
    };
    [$('pick'), $('change')].forEach(b => b.addEventListener('click', () => $('file').click()));
    $('file').addEventListener('change', () => {
      const file = $('file').files[0];
      $('file').value = '';
      if (!file) return;
      shrink(file).then(result => {
        image = result;
        show();
        form.dispatchEvent(new Event('input'));
      }, badImage);
    });
    show();
    return () => image;
  };

  // Several images on a form. The first is the cover
  const gallery = (form, start = [], limit = 5) => {
    const images = start.slice();
    const box = $('gallery');
    const button = (className, label, click) => {
      const el = make('button', className);
      el.type = 'button';
      el.setAttribute('aria-label', label);
      el.addEventListener('click', click);
      return el;
    };
    const changed = () => {
      show();
      form.dispatchEvent(new Event('input'));
    };
    const show = () => {
      box.replaceChildren(...images.map((image, i) => {
        const item = make('div', 'shot');
        const pick = button('shot-pick', i ? `Make image ${i + 1} the cover` : 'Cover image', () => {
          if (!i) return;
          images.unshift(...images.splice(i, 1));
          changed();
        });
        const picture = make('img', '');
        picture.src = art(image);
        picture.alt = '';
        pick.append(picture);
        const remove = button('shot-remove', `Remove image ${i + 1}`, () => {
          images.splice(i, 1);
          changed();
        });
        remove.append(make('span', 'icon icon-x-mark'));
        item.append(pick, remove);
        if (!i) item.append(make('span', 'shot-tag', 'Cover'));
        return item;
      }));
      if (images.length < limit) {
        const add = button('shot-add', 'Add images', () => $('file').click());
        add.append(make('span', 'icon icon-photo'), make('span', '', images.length ? 'Add more' : 'Choose images'));
        box.append(add);
      }
    };
    $('file').addEventListener('change', async () => {
      const files = [...$('file').files];
      $('file').value = '';
      for (const file of files) {
        if (images.length >= limit) {
          UI.toast(`Only ${limit} images can be added`, 'error');
          break;
        }
        try { images.push(await shrink(file)); } catch (error) { badImage(); }
      }
      changed();
    });
    show();
    return () => images.slice();
  };

  // After saving on a form: back to the list, which shows the message
  const toList = (key, message) => {
    UI.store.set(key, message);
    const from = document.referrer.split(/[?#]/)[0];
    if (['index.html', 'detail.html'].some(page => from === new URL(page, location.href).href)) history.back();
    else location.replace('index.html');
  };
  // Shows a message left by a form, once
  const flash = key => {
    const message = UI.store.get(key);
    if (!message) return;
    UI.store.set(key, '');
    UI.toast(message, 'success');
  };
  return { email, who, confirm, choose, teamLogo, make, paint, toggle, statusSwitch, art, picker, gallery, logoArt, logoPicker, toList, flash };
})();

/* Home: greets the signed-in player. Banners and news are in the page itself. */
(() => {
  const name = (UI.store.get('name') || '').trim().split(' ')[0];
  if (name) document.getElementById('hello').textContent = 'Hi, ' + name;
})();

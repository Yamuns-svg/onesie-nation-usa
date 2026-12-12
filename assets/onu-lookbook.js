// Native menus and page links still work without this enhancement.
(() => {
  const root = document.querySelector('.onu');
  if (!root) return;
  const menus = () => root.querySelectorAll('.mast details[open]');
  const closeOthers = target => {
    menus().forEach(menu => {
      if (!menu.contains(target)) menu.open = false;
    });
  };
  document.addEventListener('click', event => {
    closeOthers(event.target);
    const step = event.target.closest('[data-step]');
    if (!step) return;
    const items = [...step.closest('.notice').querySelectorAll('a')];
    const current = items.findIndex(item => !item.hidden);
    const next = (current + Number(step.dataset.step) + items.length) % items.length;
    items.forEach((item, i) => { item.hidden = i !== next; });
  });
  document.addEventListener('focusin', event => closeOthers(event.target));
  root.addEventListener('toggle', event => {
    const item = event.target;
    if (item.matches('.mast details[open]')) {
      closeOthers(item);
      item.querySelector('input[type="search"]')?.focus();
    }
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') menus().forEach(menu => {
      menu.open = false;
      menu.querySelector('summary').focus();
    });
  });
  const setup = () => {
    root.querySelectorAll('.notice [data-step]').forEach(button => {
      button.hidden = button.closest('.notice').querySelectorAll('a').length < 2;
    });
  };
  setup();
  document.addEventListener('shopify:section:load', setup);
})();

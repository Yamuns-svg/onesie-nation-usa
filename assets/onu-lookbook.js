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
    root.querySelectorAll('.campaign .slide-tools[hidden]').forEach(controls => {
      const slides = [...controls.parentElement.querySelectorAll('.campaign-link')];
      let current = 0;
      controls.addEventListener('click', event => {
        const button = event.target.closest('[data-slide]');
        if (!button) return;
        slides[current].hidden = true;
        current = (current + Number(button.dataset.slide) + slides.length) % slides.length;
        slides[current].hidden = false;
        controls.querySelector('[aria-live]').textContent = (current + 1) + ' / ' + slides.length;
      });
      controls.hidden = false;
    });
    root.querySelectorAll('.notice [data-step]').forEach(button => {
      button.hidden = button.closest('.notice').querySelectorAll('a').length < 2;
    });
  };
  setup();
  document.addEventListener('shopify:section:load', setup);
})();

(() => {
  const init = () => {
    document.querySelectorAll('.onu .album:not([data-ready])').forEach(album => {
      album.dataset.ready = '1';
      const pages = [...album.querySelectorAll('.spread')];
      const turn = album.querySelector('.turn');
      turn.hidden = pages.length < 2;
      let current = 0;
      function show(index) {
        current = (index + pages.length) % pages.length;
        pages.forEach((page,i) => page.hidden = i !== current);
        turn.querySelector('span').textContent = '0'+(current+1)+' / 0'+pages.length;
      }
      turn.onclick = e => { const button = e.target.closest('[data-turn]'); if(button) show(current + Number(button.dataset.turn)); };
      album.addEventListener('shopify:block:select', e => {const i = pages.indexOf(e.target); if(i >= 0) show(i);});
    });
  };
  init();document.addEventListener('shopify:section:load',init);
})();
document.querySelectorAll('.onu .mobile-menu a[href="#onu-events"]').forEach(link => link.addEventListener('click', () => link.closest('details').open = false));

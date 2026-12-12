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
      const region = controls.parentElement;
      const slides = [...region.querySelectorAll('.campaign-link')];
      if (slides.length < 2) return;
      const toggle = controls.querySelector('[data-play]');
      const counter = controls.querySelector('[aria-live]');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      let current = 0, playing = !reduced.matches, timer, start;
      const schedule = () => {
        clearTimeout(timer);
        toggle.textContent = playing ? 'Ⅱ' : '▶';
        toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
        counter.setAttribute('aria-live', playing ? 'off' : 'polite');
        if (playing && !document.hidden && region.isConnected)
          timer = setTimeout(() => move(1, true), current === 0 ? 10000 : 6500);
      };
      const move = (step, automatic = false) => {
        if (!automatic) playing = false;
        slides[current].hidden = true;
        current = (current + step + slides.length) % slides.length;
        slides[current].hidden = false;
        schedule();
        counter.textContent = (current + 1) + ' / ' + slides.length;
      };
      controls.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (button === toggle) {
          playing = !playing;
          schedule();
        } else if (button?.dataset.slide) move(Number(button.dataset.slide));
      });
      region.addEventListener('focusin', event => {
        if (event.target !== toggle) { playing = false; schedule(); }
      });
      region.addEventListener('touchstart', e => {
        start = e.touches.length === 1 && !controls.contains(e.target) ? e.touches[0] : null;
      }, {passive:true});
      region.addEventListener('touchend', e => {
        if (!start) return;
        const dx = e.changedTouches[0].clientX - start.clientX;
        const dy = e.changedTouches[0].clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > Math.max(48, Math.abs(dy)*1.5)) {
          if (e.cancelable) e.preventDefault();
          move(dx < 0 ? 1 : -1);
        }
      }, {passive:false});
      document.addEventListener('visibilitychange', schedule);
      controls.hidden = false;
      schedule();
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

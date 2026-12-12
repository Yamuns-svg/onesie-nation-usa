(() => {
  function closeMenus(except) {
    document.querySelectorAll('[data-on-pop][open]').forEach(menu => {
      if (menu !== except) menu.open = false;
    });
  }
  document.addEventListener('click', event => {
    closeMenus(event.target.closest('[data-on-pop]'));
    const adjust = event.target.closest('[data-adjust]');
    if (adjust) {
      const input = adjust.closest('.on-qty').querySelector('input');
      input.value = Math.max(0, Number(input.value) + Number(adjust.dataset.adjust));
      input.dispatchEvent(new Event('change', { bubbles:true }));
    }
    const button = event.target.closest('[data-step]');
    if (!button) return;
    const roll = button.closest('[data-roll]');
    if (!roll) return;
    const photos = [...roll.querySelectorAll('[data-frame]')];
    const old = photos.findIndex(photo => !photo.hidden);
    const next = (old + Number(button.dataset.step) + photos.length) % photos.length;
    photos.forEach((photo, i) => { photo.hidden = i !== next; });
  });
  document.addEventListener('toggle', event => {
    if (event.target.matches('.on-find[open]')) event.target.querySelector('input').focus();
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const opened = document.querySelector('[data-on-pop][open]');
    if (opened) {
      opened.open = false;
      opened.querySelector('summary').focus();
    }
  });
  function init(root) {
    root.querySelectorAll('[data-roll]').forEach(roll => {
      const count = roll.querySelectorAll('[data-frame]').length;
      if (count > 1) {
        roll.querySelector('.on-roll-nav').hidden = false;
        roll.setAttribute('aria-live', 'polite');
      }
    });
  }
  function setupProduct(product) {
    const choice = product.querySelector('#on-choice');
    const show = id => {
      if (!id || !product.querySelector('[data-pic="' + id + '"]')) return;
      product.querySelectorAll('[data-pic]').forEach(panel => {
        panel.hidden = panel.dataset.pic !== id;
        if (panel.hidden) panel.querySelectorAll('video').forEach(video => video.pause());
      });
      product.querySelectorAll('[data-show]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.show === id));
      });
    };
    product.querySelectorAll('[data-show]').forEach(btn => btn.addEventListener('click', () => show(btn.dataset.show)));
    if (!choice) return;
    const update = () => {
      const option = choice.selectedOptions[0];
      if (!option) return;
      show(option.dataset.photo);
      product.querySelectorAll('[data-price]').forEach(price => {
        price.hidden = price.dataset.price !== option.value;
        price.firstElementChild.classList.toggle('js-current-price', !price.hidden);
      });
      product.querySelector('quadpay-widget')?.setAttribute('amount', option.dataset.amount);
      const url = new URL(location.href);
      url.searchParams.set('variant', option.value);
      history.replaceState(history.state, '', url);
    };
    choice.addEventListener('change', update);
    window.addEventListener('pageshow', event => { if (event.persisted) update(); });
  }
  document.querySelectorAll('[data-on-product]').forEach(setupProduct);
  init(document);
  document.addEventListener('shopify:section:load', event => init(event.target));
})();

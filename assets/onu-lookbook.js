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
    document.querySelectorAll('.onu .paper:not([data-ready])').forEach(card => {
      card.dataset.ready='1';
      const pad=card.querySelector('canvas'), ctx=pad.getContext('2d'), save=card.querySelector('[data-save]');
      let active=null;
      function point(e){
        const r=pad.getBoundingClientRect();
        return [(e.clientX-r.left)*pad.width/r.width,(e.clientY-r.top)*pad.height/r.height];
      }
      pad.onpointerdown=e=>{
        if(active!==null)return;
        active=e.pointerId;pad.setPointerCapture(active);
        ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#293c94';ctx.lineWidth=6;
        const [x,y]=point(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y);ctx.stroke();save.disabled=false;
      };
      pad.onpointermove=e=>{if(active===e.pointerId){ctx.lineTo(...point(e));ctx.stroke();}};
      pad.onlostpointercapture=()=>active=null;
      card.querySelector('[data-clear]').onclick=()=>{ctx.clearRect(0,0,1050,360);save.disabled=true;};
      save.onclick=()=>{
        const page=document.createElement('canvas');page.width=1200;page.height=730;
        const c=page.getContext('2d');
        c.fillStyle='#fff9ec';c.fillRect(0,0,1200,730);
        c.fillStyle='#78cccd';c.fillRect(0,0,1200,24);
        c.fillStyle='#ffa0d4';c.fillRect(0,24,1200,10);
        c.fillStyle='#482039';c.textAlign='center';c.font='bold 68px Graduate,Georgia';c.fillText('ONESIE NATION',600,148);
        c.font='40px Caveat,Georgia';c.fillText('Class of '+new Date().getFullYear()+'   ♡   My yearbook',600,212);
        c.fillStyle='#bee1e3';for(let y=310;y<=630;y+=80)c.fillRect(60,y,1080,2);
        c.drawImage(pad,75,254);
        const a=document.createElement('a');a.href=page.toDataURL();a.download='ONU-yearbook.png';a.click();
      };
    });
  };
  init();document.addEventListener('shopify:section:load',init);
})();
document.querySelectorAll('.onu .mobile-menu a[href="#yearbook"]').forEach(link => link.addEventListener('click', () => link.closest('details').open = false));

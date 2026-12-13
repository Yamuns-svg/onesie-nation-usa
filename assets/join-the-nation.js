/* Join The Nation: card tilt and flip, scroll reveals, number picker, sticky bar, carousel, gallery filter, scroll-linked curved text. */
(function () {
  var root = document.querySelector('[data-onu-club]');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasIO = 'IntersectionObserver' in window;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  var result = root.querySelector('.onu-form__done, .onu-form__errors');
  if (result) result.focus();
  root.addEventListener('focusin',function(event){
    var panel = event.target.closest('[data-reveal]');
    if (panel) panel.classList.add('is-in');
  });
  /* Scroll reveals */
  if (hasIO && !reduce) {
    root.classList.add('onu-js');
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' });
    root.querySelectorAll('[data-reveal]').forEach(function (el) { revealIO.observe(el); });
  }

  /* Membership card: follows the pointer in 3D, with a holographic shimmer and glare */
  var stage = root.querySelector('[data-tilt]');
  if (stage && !reduce) {
    var card = stage.querySelector('.onu-card');
    var setTilt = function (x, y) {
      card.style.setProperty('--rx', ((0.5 - y) * 24).toFixed(2) + 'deg');
      card.style.setProperty('--ry', ((x - 0.5) * 30).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      card.style.setProperty('--px', (100 - x * 100).toFixed(1) + '%');
      card.style.setProperty('--py', (100 - y * 100).toFixed(1) + '%');
    };
    var clearTilt = function () {
      ['--rx', '--ry', '--mx', '--my', '--px', '--py'].forEach(function (p) { card.style.removeProperty(p); });
    };

    if (finePointer) {
      var frame = null, last = null;
      stage.addEventListener('pointerenter', function () { stage.classList.add('is-active'); });
      stage.addEventListener('pointermove', function (e) {
        last = e;
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = null;
          var r = card.getBoundingClientRect();
          setTilt(clamp((last.clientX - r.left) / r.width), clamp((last.clientY - r.top) / r.height));
        });
      });
      stage.addEventListener('pointerleave', function () {
        if (frame) { cancelAnimationFrame(frame); frame = null; }
        stage.classList.remove('is-active');
        clearTilt();
      });
    }
  }

  /* Flip the card over (click, tap, Enter or Space) */
  if (stage) {
    var flipCard = stage.querySelector('[data-card]');
    var flipTimer = null;
    var flip = function () {
      var on = !stage.classList.contains('is-flipped');
      stage.classList.add('is-flipping');
      stage.classList.toggle('is-flipped', on);
      flipCard.setAttribute('aria-pressed', on ? 'true' : 'false');
      flipCard.setAttribute('aria-label', on ? 'Flip membership card. ' + Array.from(flipCard.querySelectorAll('li')).map(function(li){return li.textContent;}).join('. ') : 'Flip membership card');
      clearTimeout(flipTimer);
      flipTimer = setTimeout(function () { stage.classList.remove('is-flipping'); }, 900);
    };
    flipCard.addEventListener('click', flip);
    flipCard.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });
  }

  /* Spotlight follows the pointer across the hero */
  var spot = root.querySelector('[data-spotlight]');
  if (spot && finePointer && !reduce) {
    var spotFrame = null;
    spot.addEventListener('pointermove', function (e) {
      if (spotFrame) return;
      spotFrame = requestAnimationFrame(function () {
        spotFrame = null;
        var r = spot.getBoundingClientRect();
        spot.style.setProperty('--sx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        spot.style.setProperty('--sy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    });
  }

  /* Pick your number: radio buttons in the request form keep the card, ticket, meter, buttons and sticky bar in step */
  var founding = parseInt(root.getAttribute('data-founding'), 10) || 0;
  var radios = root.querySelectorAll('[data-pick]');
  var anyRadio = root.querySelector('[data-pick-any]');
  var foundingRow = root.querySelector('[data-founding-row]');
  var meterDots = root.querySelectorAll('.onu-meter span');
  var ctaLabels = root.querySelectorAll('[data-cta-label]');
  ctaLabels.forEach(function (el) { el.setAttribute('data-orig', el.textContent); });
  var choose = function (num) {
    root.querySelectorAll('[data-card-no]').forEach(function (el) {
      el.textContent = num || '';
      el.classList.toggle('has-no', !!num);
      el.classList.toggle('onu-foil', !!num);
    });
    root.querySelectorAll('[data-card-no-text]').forEach(function (el) {
      el.textContent = num ? 'No. ' + num + ' of ' + root.dataset.total : (el.closest('.onu-dock') ? 'Membership' : 'Any open number');
      var box = el.closest('.onu-dock__no');
      if (box && num) { box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump'); }
    });
    meterDots.forEach(function (dot, i) { dot.classList.toggle('is-chosen', !!num && i + 1 === parseInt(num, 10)); });
    if (foundingRow) foundingRow.hidden = !(num && parseInt(num, 10) <= founding);
    ctaLabels.forEach(function (el) { el.textContent = num ? 'Request Nº ' + num : el.getAttribute('data-orig'); });
  };
  radios.forEach(function (r) { r.addEventListener('change', function () { if (r.checked) choose(r.value); }); });
  if (anyRadio) anyRadio.addEventListener('change', function () { if (anyRadio.checked) choose(null); });
  var preset = root.querySelector('[data-pick]:checked');
  if (preset) choose(preset.value);

  /* Sticky request bar: shows after the hero, hides at the request form */
  var dock = root.querySelector('[data-dock]');
  var heroEl = root.querySelector('.onu-hero');
  var applyEl = root.querySelector('#onu-apply');
  if (dock && heroEl && hasIO) {
    var pastHero = false, atApply = false;
    var sync = function () { var show = pastHero && !atApply && !root.querySelector('.onu-form__done');
      dock.toggleAttribute('inert', !show);
      dock.classList.toggle('is-on', show); };
    new IntersectionObserver(function (entries) {
      pastHero = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
      sync();
    }).observe(heroEl);
    if (applyEl) {
      new IntersectionObserver(function (entries) {
        atApply = entries[0].isIntersecting;
        sync();
      }, { rootMargin: '0px 0px -20% 0px' }).observe(applyEl);
    }
  }

  /* Carousel arrows */
  root.querySelectorAll('[data-carousel]').forEach(function (wrap) {
    var track = wrap.querySelector('[data-track]');
    var prev = wrap.querySelector('[data-prev]');
    var next = wrap.querySelector('[data-next]');
    if (!track) return;
    var step = function () {
      var item = track.firstElementChild;
      if (!item) return 300;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return item.getBoundingClientRect().width + gap;
    };
    var update = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max;
    };
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
    if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* Gallery: filter by event name, and show the rest of the photos on request */
  root.querySelectorAll('[data-gallery]').forEach(function (gal) {
    var chips = gal.querySelectorAll('[data-filter]');
    var grid = gal.querySelector('[data-gallery-grid]');
    var items = gal.querySelectorAll('.onu-moment');
    var more = gal.querySelector('[data-gallery-more]');
    var picker;
    if (chips.length) {
      picker = document.createElement('select');
      picker.className = 'onu-event-picker';
      picker.setAttribute('aria-label','Filter photos by event');
      picker.setAttribute('aria-controls','onu-gallery-grid');
      chips.forEach(function(chip) { picker.add(new Option(chip.textContent.trim(),chip.dataset.filter)); });
      picker.addEventListener('change',function(){ chips[picker.selectedIndex].click(); });
      chips[0].parentNode.before(picker);
    }
    var pop = function (it) { it.classList.remove('is-pop'); if (!reduce) { void it.offsetWidth; it.classList.add('is-pop', 'is-in'); } else { it.classList.add('is-in'); } };
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter');
        if (picker) picker.value = f;
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (grid) grid.classList.toggle('is-filtered', f !== 'all');
        if (more) more.hidden = f !== 'all';
        var status = gal.querySelector('[data-gallery-status]');
        if (status) {
          var count = Array.from(items).filter(function(it){return f === 'all' || it.dataset.event === f;}).length;
          status.textContent = chip.textContent.trim() + ', ' + count + (count === 1 ? ' photo' : ' photos');
        }
        items.forEach(function (it) {
          var show = f === 'all' || it.getAttribute('data-event') === f;
          it.classList.toggle('is-hidden', !show);
          if (show) pop(it);
        });
      });
    });
    if (more && grid) {
      var label = more.querySelector('[data-more-label]');
      var orig = label ? label.textContent : '';
      more.addEventListener('click', function () {
        var open = grid.classList.toggle('is-collapsed') === false;
        more.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (label) label.textContent = open ? 'Show fewer photos' : orig;
        if (open) {
          gal.querySelectorAll('.onu-moment--more').forEach(pop);
          var first = gal.querySelector('.onu-moment--more');
          if (first) { var img = first.querySelector('img'); if (img) img.loading = 'eager'; }
        }
      });
    }
  });

  /* Curved headings slide along their arc as the page scrolls (no motion on their own) */
  if (!reduce) {
    var curves = [];
    root.querySelectorAll('[data-curve]').forEach(function (svg) {
      var tp = svg.querySelector('textPath');
      var text = svg.querySelector('text');
      if (!tp || !text) return;
      curves.push({ svg: svg, tp: tp, text: text, speed: parseFloat(svg.getAttribute('data-speed')) || 20, unit: 0 });
    });
    if (curves.length) {
      var measure = function () {
        curves.forEach(function (c) { try { c.unit = c.text.getComputedTextLength() / 8; } catch (e) { c.unit = 0; } });
      };
      var ticking = false;
      var paint = function () {
        ticking = false;
        curves.forEach(function (c) {
          if (!c.unit) return;
          var r = c.svg.getBoundingClientRect();
          if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
          var off = (-(window.innerHeight - r.top) * c.speed / 40) % c.unit;
          if (off > 0) off -= c.unit;
          c.tp.setAttribute('startOffset', off.toFixed(1));
        });
      };
      var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
      measure();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); paint(); });
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', function () { measure(); onScroll(); });
      paint();
    }
  }
})();

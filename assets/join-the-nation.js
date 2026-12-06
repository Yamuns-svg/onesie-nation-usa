/* Join The Nation: card tilt and shimmer, scroll reveals, carousel arrows, moving curved text. */
(function () {
  var root = document.querySelector('[data-onu-club]');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasIO = 'IntersectionObserver' in window;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* Scroll reveals */
  if (hasIO && !reduce) {
    root.classList.add('onu-js');
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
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
    } else {
      /* Touch screens: the card sways on its own while it is on screen */
      var running = false, t0 = 0, raf = null;
      var loop = function (t) {
        if (!running) return;
        if (!t0) t0 = t;
        var s = (t - t0) / 1000;
        setTilt(0.5 + 0.32 * Math.sin(s * 0.9), 0.5 + 0.22 * Math.cos(s * 0.7));
        raf = requestAnimationFrame(loop);
      };
      var start = function () { if (running) return; running = true; stage.classList.add('is-auto'); raf = requestAnimationFrame(loop); };
      var stop = function () { running = false; if (raf) cancelAnimationFrame(raf); };
      if (hasIO) {
        new IntersectionObserver(function (entries) { entries[0].isIntersecting ? start() : stop(); }).observe(stage);
      } else { start(); }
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

  /* Pick your number: roster, card, form, ticket and sticky bar stay in step */
  var founding = parseInt(root.getAttribute('data-founding'), 10) || 0;
  var seats = root.querySelectorAll('[data-pick]');
  var pickSelect = root.querySelector('[data-pick-select]');
  var foundingRow = root.querySelector('[data-founding-row]');
  var meterDots = root.querySelectorAll('.onu-meter span');
  var ctaLabels = root.querySelectorAll('[data-cta-label]');
  ctaLabels.forEach(function (el) { el.setAttribute('data-orig', el.textContent); });
  var chosen = null;
  var choose = function (num, fromSelect) {
    chosen = num;
    root.querySelectorAll('[data-card-no]').forEach(function (el) {
      el.textContent = num || '';
      el.classList.toggle('has-no', !!num);
      el.classList.toggle('onu-foil', !!num);
    });
    root.querySelectorAll('[data-card-no-text]').forEach(function (el) {
      el.textContent = num || 'any open';
      var box = el.closest('.onu-dock__no');
      if (box && num) { box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump'); }
    });
    seats.forEach(function (btn) {
      var li = btn.closest('.onu-seat');
      var state = li.querySelector('.onu-seat__state');
      var on = btn.getAttribute('data-pick') === num;
      li.classList.toggle('is-chosen', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (state) state.textContent = on ? 'Your pick' : state.getAttribute('data-state');
    });
    meterDots.forEach(function (dot, i) { dot.classList.toggle('is-chosen', !!num && i + 1 === parseInt(num, 10)); });
    if (foundingRow) foundingRow.hidden = !(num && parseInt(num, 10) <= founding);
    if (pickSelect && !fromSelect) pickSelect.value = num || 'Any open number';
    ctaLabels.forEach(function (el) {
      el.textContent = num ? 'Request Nº ' + num : el.getAttribute('data-orig');
    });
  };
  seats.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var num = btn.getAttribute('data-pick');
      choose(chosen === num ? null : num);
    });
  });
  if (pickSelect) {
    pickSelect.addEventListener('change', function () {
      var v = pickSelect.value;
      choose(/^\d+$/.test(v) ? v : null, true);
    });
  }

  /* Sticky request bar: shows after the hero, hides at the request form */
  var dock = root.querySelector('[data-dock]');
  var heroEl = root.querySelector('.onu-hero');
  var applyEl = root.querySelector('#onu-apply');
  if (dock && heroEl && hasIO) {
    var pastHero = false, atApply = false;
    var sync = function () { dock.classList.toggle('is-on', pastHero && !atApply); };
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

  /* Gallery filter by event name */
  root.querySelectorAll('[data-gallery]').forEach(function (gal) {
    var chips = gal.querySelectorAll('[data-filter]');
    var items = gal.querySelectorAll('.onu-moment');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter');
        chips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        items.forEach(function (it) {
          var show = f === 'all' || it.getAttribute('data-event') === f;
          it.classList.toggle('is-hidden', !show);
          it.classList.remove('is-pop');
          if (show && !reduce) { void it.offsetWidth; it.classList.add('is-pop', 'is-in'); }
        });
      });
    });
  });

  /* Curved headings drift along their arc */
  if (!reduce) {
    root.querySelectorAll('[data-curve]').forEach(function (svg) {
      var tp = svg.querySelector('textPath');
      var text = svg.querySelector('text');
      if (!tp || !text) return;
      var speed = parseFloat(svg.getAttribute('data-speed')) || 30;
      var reps = 8, unit = 0, offset = 0, lastT = 0, on = false, raf = null;
      var measure = function () {
        try { unit = text.getComputedTextLength() / reps; } catch (e) { unit = 0; }
      };
      var tick = function (t) {
        if (!on) return;
        if (!unit) measure();
        var dt = lastT ? Math.min((t - lastT) / 1000, 0.1) : 0;
        lastT = t;
        offset -= speed * dt;
        if (unit) {
          if (offset <= -unit) offset += unit;
          if (offset > 0) offset -= unit;
        }
        tp.setAttribute('startOffset', offset.toFixed(1));
        raf = requestAnimationFrame(tick);
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      var start = function () { if (on) return; on = true; lastT = 0; raf = requestAnimationFrame(tick); };
      var stop = function () { on = false; if (raf) cancelAnimationFrame(raf); };
      if (hasIO) {
        new IntersectionObserver(function (entries) { entries[0].isIntersecting ? start() : stop(); }).observe(svg);
      } else { start(); }
    });
  }
})();

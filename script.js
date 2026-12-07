// ===== Snova – shared site script =====
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const header = document.getElementById('header');

  // ---------- loader (home only, once per session) ----------
  const loader = document.getElementById('loader');
  if (loader) {
    let seen = false;
    try { seen = sessionStorage.getItem('snova_seen') === '1'; sessionStorage.setItem('snova_seen', '1'); } catch (e) {}
    if (seen || reduce) loader.remove();
    else window.addEventListener('load', () => setTimeout(() => { loader.classList.add('is-done'); setTimeout(() => loader.remove(), 700); }, 650));
  }
  document.documentElement.classList.add('js');
  requestAnimationFrame(() => document.body.classList.add('is-loaded'));

  // ---------- mobile menu ----------
  burger && burger.addEventListener('click', () => {
    nav.classList.toggle('is-open'); burger.classList.toggle('is-open'); document.body.classList.toggle('menu-open');
  });

  // ---------- dropdowns ----------
  const dds = document.querySelectorAll('.dd');
  dds.forEach(dd => {
    const btn = dd.querySelector('.dd__btn');
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const open = !dd.classList.contains('is-open');
      dds.forEach(o => { o.classList.remove('is-open'); o.querySelector('.dd__btn').setAttribute('aria-expanded', 'false'); });
      if (open) { dd.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
  if (matchMedia('(hover:hover) and (min-width:1081px)').matches) dds.forEach(dd => dd.addEventListener('mouseenter', () => dds.forEach(o => { if (o !== dd) { o.classList.remove('is-open'); o.querySelector('.dd__btn').setAttribute('aria-expanded', 'false'); } })));
  document.addEventListener('click', e => { if (!e.target.closest('.dd')) dds.forEach(o => o.classList.remove('is-open')); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') dds.forEach(o => o.classList.remove('is-open')); });

  // ---------- scroll: header, progress bar, back-to-top ----------
  const progress = document.getElementById('progress');
  const toTop = document.getElementById('toTop');
  const onScroll = () => {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header && header.classList.toggle('is-scrolled', y > 10);
    progress && (progress.style.transform = `scaleX(${h > 0 ? y / h : 0})`);
    toTop && toTop.classList.toggle('is-shown', y > 700);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---------- reveal on scroll with stagger ----------
  const targets = document.querySelectorAll('.feature,.step,.vehicle,.send-card,.app-card,.perk,.service-type,.option-card,.banner,.tip,.value,.kpi,.veh-row,.check-list li,.area-list li,.chip-links a,.reveal-side,.section-head,.faq details,.stats > div,.emirates li,.price-card,.veh-card,.hero-stats > div');
  if ('IntersectionObserver' in window && !reduce) {
    const groups = new Map();
    targets.forEach(el => {
      el.classList.add('reveal');
      const p = el.parentElement; const i = groups.get(p) || 0; groups.set(p, i + 1);
      el.style.setProperty('--d', Math.min(i, 8) * 80 + 'ms');
    });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(el => io.observe(el));
  }

  // ---------- counters ----------
  const counters = document.querySelectorAll('[data-count]');
  const run = el => {
    const end = +el.dataset.count, dur = 1400, t0 = performance.now();
    const step = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !reduce) {
    counters.forEach(c => (c.textContent = '0'));
    const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } }), { threshold: .5 });
    counters.forEach(c => co.observe(c));
  } else counters.forEach(c => (c.textContent = c.dataset.count));

  // ---------- subtle tilt on phones (desktop) ----------
  if (!reduce && matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.hero__visual,.page-hero__phone,.captain-visual,.rvid').forEach(box => {
      box.addEventListener('mousemove', e => {
        const r = box.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        box.style.setProperty('--rx', (-y * 6) + 'deg'); box.style.setProperty('--ry', (x * 8) + 'deg');
      });
      box.addEventListener('mouseleave', () => { box.style.setProperty('--rx', '0deg'); box.style.setProperty('--ry', '0deg'); });
    });
  }


  // ---------- 3D tilt on stages ----------
  if (!reduce && matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.setProperty('--rx', (-y * 10) + 'deg'); el.style.setProperty('--ry', (x * 12) + 'deg');
      });
      el.addEventListener('mouseleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  // ---------- services explorer (auto-rotates, pauses on hover) ----------
  document.querySelectorAll('[data-explorer]').forEach(ex => {
    const tabs = [...ex.querySelectorAll('.xp-tab')];
    const parts = sel => [...ex.querySelectorAll(sel)];
    const TIME = 6000; let i = 0, timer = null, paused = false;
    ex.style.setProperty('--xp-time', TIME + 'ms');
    const show = n => {
      i = (n + tabs.length) % tabs.length;
      [tabs, parts('.stage__img'), parts('.stage__badge'), parts('.xp-panel')].forEach(list =>
        list.forEach(el => el.classList.toggle('is-active', +el.dataset.i === i)));
      tabs.forEach(t => t.setAttribute('aria-selected', +t.dataset.i === i));
      // restart the progress bar
      const bar = tabs[i].querySelector('.xp-tab__bar'); bar.style.animation = 'none'; bar.offsetWidth; bar.style.animation = '';
      schedule();
    };
    const schedule = () => { clearTimeout(timer); if (!paused && !reduce) timer = setTimeout(() => show(i + 1), TIME); };
    tabs.forEach(t => t.addEventListener('click', () => show(+t.dataset.i)));
    ex.addEventListener('keydown', e => {
      if (!e.target.classList.contains('xp-tab')) return;
      const rtl = document.dir === 'rtl';
      if (e.key === 'ArrowRight') { show(i + (rtl ? -1 : 1)); tabs[i].focus(); }
      if (e.key === 'ArrowLeft') { show(i + (rtl ? 1 : -1)); tabs[i].focus(); }
    });
    ex.addEventListener('mouseenter', () => { paused = true; ex.classList.add('is-paused'); clearTimeout(timer); });
    ex.addEventListener('mouseleave', () => { paused = false; ex.classList.remove('is-paused'); schedule(); });
    // start only when visible
    if ('IntersectionObserver' in window) {
      const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) schedule(); else clearTimeout(timer); }), { threshold: .3 });
      o.observe(ex);
    } else schedule();
  });

  // ---------- audience tabs ----------
  document.querySelectorAll('[data-aud]').forEach(box => {
    const tabs = [...box.querySelectorAll('.aud-tab')], panels = [...box.querySelectorAll('.aud-panel')];
    tabs.forEach(t => t.addEventListener('click', () => {
      tabs.forEach(x => x.classList.toggle('is-active', x === t));
      panels.forEach(p => p.classList.toggle('is-active', p.dataset.i === t.dataset.i));
    }));
  });

  // ---------- promo video with chapters ----------
  document.querySelectorAll('[data-video]').forEach(card => {
    const v = card.querySelector('video'), play = card.querySelector('.vcard__play'), bar = card.querySelector('.vcard__progress i');
    const chaps = [...card.querySelectorAll('.vchap')];
    const start = () => { v.controls = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    play.addEventListener('click', start);
    v.addEventListener('play', () => card.classList.add('is-playing'));
    v.addEventListener('ended', () => { card.classList.remove('is-playing'); v.controls = false; });
    v.addEventListener('timeupdate', () => {
      if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%';
      let k = 0; chaps.forEach((c, n) => { if (v.currentTime >= +c.dataset.t) k = n; });
      chaps.forEach((c, n) => c.classList.toggle('is-active', n === k));
    });
    chaps.forEach(c => c.addEventListener('click', () => { v.currentTime = +c.dataset.t; start(); }));
  });


  // ---------- video language switch ----------
  document.querySelectorAll('[data-video]').forEach(card => {
    const sec = card.closest('section'); if (!sec) return;
    const v = card.querySelector('video');
    sec.querySelectorAll('.vlang button').forEach(b => b.addEventListener('click', () => {
      const L = b.dataset.lang; if (b.classList.contains('is-active')) return;
      sec.querySelectorAll('.vlang button').forEach(x => x.classList.toggle('is-active', x === b));
      const playing = !v.paused; card.classList.add('is-switching');
      v.pause(); v.querySelector('source').src = card.dataset['src' + L[0].toUpperCase() + L.slice(1)];
      v.poster = card.dataset['poster' + L[0].toUpperCase() + L.slice(1)];
      card.querySelector('[data-vlen]').textContent = card.dataset['len' + L[0].toUpperCase() + L.slice(1)];
      card.querySelector('[data-vlabel]').textContent = L === 'ar' ? 'العربية' : 'English';
      v.load(); card.querySelector('.vcard__progress i').style.width = '0';
      v.addEventListener('loadeddata', () => { card.classList.remove('is-switching'); if (playing) v.play().catch(() => {}); }, { once: true });
      setTimeout(() => card.classList.remove('is-switching'), 1500);
    }));
  });

  // ---------- FAQ category filter ----------
  document.querySelectorAll('[data-ffilter]').forEach(box => {
    const chips = box.querySelectorAll('.fchip'), items = box.querySelectorAll('details');
    chips.forEach(c => c.addEventListener('click', () => {
      chips.forEach(x => x.classList.toggle('is-active', x === c));
      items.forEach(d => d.classList.toggle('is-hidden', c.dataset.cat !== 'all' && d.dataset.cat !== c.dataset.cat));
    }));
  });


  // ---------- spotlight on cards + magnetic buttons ----------
  if (!reduce && matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.feature,.send-card,.step,.step3,.story-card,.vehicle,.service-type,.option-card,.perk,.tip,.value,.moment,.speed,.trust__big,.kpi,.hstats > div').forEach(el => {
      el.classList.add('spot');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    document.querySelectorAll('.btn--primary,.btn--white').forEach(b => {
      b.classList.add('btn--magnetic');
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .15}px, ${(e.clientY - r.top - r.height / 2) * .25}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  // ---------- interactive order demo ----------
  document.querySelectorAll('[data-sim]').forEach(sim => {
    const screens = [...sim.querySelectorAll('.sim-screen')], steps = [...sim.querySelectorAll('.sim-step')];
    const fareEl = sim.querySelector('[data-fare]');
    let fare = 0, timers = [], cur = 0, chosen = null;
    const clear = () => { timers.forEach(clearTimeout); timers.forEach(clearInterval); timers = []; };
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const app = sim.querySelector('.sim-screen--app');
    const V = JSON.parse(app.dataset.vehJson);
    const curV = () => app.dataset.v;
    const fieldsFor = () => curV() === 'wash' ? ['c'] : ['a', 'b'];
    const filled = () => fieldsFor().every(k => app.querySelector(`.app-field[data-field="${k}"]`).classList.contains('is-filled'));
    // price like the app: "—" until the locations are set; 24h is a fixed price per vehicle; wash = package price
    const calc = () => {
      let target = 0;
      if (filled()) {
        const v = V[curV()];
        if (curV() === 'wash') {
          const pk = app.querySelector('[data-pack] .app-opt.is-active');
          target = pk ? +pk.dataset.price : 0;
        } else {
          const seg = app.querySelector('.app-seg__b.is-active'), m = +seg.dataset.mult;
          target = m === 0 ? v.h24 : Math.round(v.base * m);
        }
      }
      const from = fare, t0 = performance.now();
      const tick = t => { const p = Math.min((t - t0) / 450, 1), val = from + (target - from) * p; fareEl.textContent = target ? Math.round(val) + '.00' : '—'; if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick); fare = target;
    };
    // switch vehicle: every vehicle shows its own options (same as the app)
    const setVehicle = k => {
      const v = V[k]; app.dataset.v = k;
      app.querySelector('[data-veh-img]').src = v.img; app.querySelector('[data-veh-name]').textContent = v.name;
      app.querySelectorAll('.app-vpick__o').forEach(o => o.classList.toggle('is-active', o.dataset.veh === k));
      sim.querySelectorAll('.sim-vsw').forEach(o => o.classList.toggle('is-active', o.dataset.veh === k));
      const h = app.querySelector('[data-h24]'); if (v.h24) h.textContent = v.h24;
      const segs = [...app.querySelectorAll('.app-seg__b')];
      if (!segs.find(x => x.classList.contains('is-active') && x.offsetParent !== null) || (!v.h24 && segs[0].classList.contains('is-active'))) {
        segs.forEach(x => x.classList.toggle('is-active', +x.dataset.mult === 1));
      }
      app.querySelector('.app-veh').classList.remove('pop'); void app.offsetWidth; app.querySelector('.app-veh').classList.add('pop');
      app.classList.remove('vpick-open');
      app.querySelector('.app-sheet').scrollTop = 0;
      if (k === 'wash') { app.classList.remove('has-a', 'has-b', 'has-route'); if (app.querySelector('[data-field="c"]').classList.contains('is-filled')) app.classList.add('has-c'); }
      else { app.classList.remove('has-c'); ['a', 'b'].forEach(x => { if (app.querySelector(`[data-field="${x}"]`).classList.contains('is-filled')) app.classList.add('has-' + x); }); if (filled()) app.classList.add('has-route'); }
      calc();
    };
    app.querySelector('[data-vopen]').addEventListener('click', () => app.classList.toggle('vpick-open'));
    app.querySelectorAll('.app-vpick__o').forEach(o => o.addEventListener('click', () => setVehicle(o.dataset.veh)));
    sim.querySelectorAll('.sim-vsw').forEach(o => o.addEventListener('click', () => { if (cur !== 0) go(0); setVehicle(o.dataset.veh); }));
    // location fields: type the address, drop the pin, draw the route
    const fill = (f, instant) => new Promise(res => {
      if (f.classList.contains('is-filled')) return res();
      const txt = f.dataset.value, el = f.querySelector('.app-field__t');
      f.classList.add('is-typing'); el.textContent = '';
      let i = 0;
      const step = () => {
        el.textContent = txt.slice(0, ++i);
        if (i < txt.length && !instant) setTimeout(step, 26);
        else { el.textContent = txt; f.classList.remove('is-typing'); f.classList.add('is-filled'); app.classList.add('has-' + f.dataset.field); if (curV() !== 'wash' && filled()) app.classList.add('has-route'); calc(); res(); }
      };
      step();
    });
    app.querySelectorAll('.app-field').forEach(f => f.addEventListener('click', () => fill(f)));
    // dropdowns (weight, package type, wash vehicle & package)
    app.querySelectorAll('[data-sel]').forEach(sel => {
      sel.querySelector('.app-input').addEventListener('click', () => {
        const open = sel.classList.contains('is-open');
        app.querySelectorAll('[data-sel]').forEach(x => x.classList.remove('is-open'));
        if (!open) sel.classList.add('is-open');
      });
      sel.querySelectorAll('.app-opt').forEach(o => o.addEventListener('click', () => {
        sel.querySelectorAll('.app-opt').forEach(x => x.classList.toggle('is-active', x === o));
        const sp = sel.querySelector('.app-input span'); sp.textContent = o.textContent; sel.classList.add('is-set'); sel.classList.remove('is-open'); calc();
      }));
    });
    app.querySelectorAll('.app-seg__b').forEach(b => b.addEventListener('click', () => { app.querySelectorAll('.app-seg__b').forEach(x => x.classList.toggle('is-active', x === b)); calc(); }));
    app.querySelectorAll('.app-rsa__c').forEach(b => b.addEventListener('click', () => app.querySelectorAll('.app-rsa__c').forEach(x => x.classList.toggle('is-active', x === b))));
    app.querySelectorAll('.app-day__b').forEach(b => b.addEventListener('click', () => app.querySelectorAll('.app-day__b').forEach(x => x.classList.toggle('is-active', x === b))));
    app.querySelectorAll('.app-time').forEach(b => b.addEventListener('click', () => {
      app.querySelectorAll('.app-time').forEach(x => x.classList.toggle('is-active', x === b));
      const w = b.parentElement; w.scrollTo({ left: b.offsetLeft - w.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' });
    }));
    app.querySelector('[data-photo]').addEventListener('click', e => e.currentTarget.classList.toggle('has-photo'));
    const toast = msg => { const t = app.querySelector('[data-toast]'); if (msg) t.textContent = msg; t.classList.add('is-in'); setTimeout(() => t.classList.remove('is-in'), 1800); };
    const toastText = app.querySelector('[data-toast]').textContent;
    app.querySelector('[data-send]').addEventListener('click', () => {
      if (!filled()) {
        toast(toastText);
        app.querySelectorAll('.app-field:not(.is-filled)').forEach(f => { if (f.offsetParent) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); } });
        return;
      }
      if (curV() === 'wash' && !app.querySelector('[data-pack] .app-opt.is-active')) {
        const pk = app.querySelector('[data-pack]'); pk.classList.add('is-open', 'shake'); setTimeout(() => pk.classList.remove('shake'), 500); return;
      }
      go(1);
    });
    const autofill = async () => {
      for (const k of fieldsFor()) await fill(app.querySelector(`.app-field[data-field="${k}"]`), true);
      if (curV() === 'wash' && !app.querySelector('[data-pack] .app-opt.is-active')) app.querySelector('[data-pack] .app-opt').click();
    };
    const reset = () => {
      app.querySelectorAll('.app-field').forEach(f => { f.classList.remove('is-filled'); const el = f.querySelector('.app-field__t'); el.textContent = el.dataset.ph; });
      app.querySelectorAll('[data-sel]').forEach(sel => { sel.classList.remove('is-set', 'is-open'); sel.querySelectorAll('.app-opt').forEach(x => x.classList.remove('is-active')); const sp = sel.querySelector('.app-input span'); sp.textContent = sp.dataset.ph; });
      app.classList.remove('has-a', 'has-b', 'has-c', 'has-route'); app.querySelector('[data-photo]').classList.remove('has-photo'); calc();
    };
    setVehicle('bike');
    const go = n => {
      clear(); cur = n;
      screens.forEach((s, i) => s.classList.toggle('is-active', i === n));
      steps.forEach((s, i) => { s.classList.toggle('is-active', i === n); s.classList.toggle('is-done', i < n); });
      if (n === 1) offers();
      if (n === 2) track();
      if (n === 3) done();
    };
    // offers screen = the app's "accepting couriers" screen: one courier accepts, others still awaited
    const ETA = { bike: 2, car: 4, van: 7, cold: 8, rsa: 12, wash: 15 };
    const offerCard = sim.querySelector('[data-offer]'), panel = sim.querySelector('.ofr-panel');
    const offers = () => {
      const v = V[curV()], price = fare || 10;
      sim.querySelector('[data-trk]').textContent = 'TRK-' + (10000 + Math.floor(Math.random() * 89999));
      const dest = app.querySelector(curV() === 'wash' ? '[data-field="c"]' : '[data-field="b"]').dataset.value;
      sim.querySelector('[data-to]').textContent = dest;
      sim.querySelector('[data-ofr-price]').textContent = price;
      sim.querySelector('[data-ofr-eta]').textContent = ETA[curV()];
      sim.querySelectorAll('[data-ofr-vimg],[data-ofr-vimg2],[data-radar-img]').forEach(i => i.src = v.img);
      sim.querySelectorAll('[data-ofr-vname],[data-ofr-vname2]').forEach(i => i.textContent = v.name);
      sim.querySelector('[data-acc]').textContent = 0;
      panel.classList.remove('has-offer'); offerCard.classList.remove('is-in', 'show-veh');
      later(() => { panel.classList.add('has-offer'); offerCard.classList.add('is-in'); sim.querySelector('[data-acc]').textContent = 1; }, 1600);
    };
    sim.querySelector('[data-vtip]').addEventListener('click', () => offerCard.classList.toggle('show-veh'));
    const pickOffer = () => {
      chosen = offerCard;
      sim.querySelector('[data-cap-name]').textContent = sim.querySelector('[data-cap-co]').textContent;
      sim.querySelector('[data-cap-r]').textContent = '—';
      sim.querySelector('[data-cap-price]').textContent = sim.querySelector('[data-ofr-price]').textContent;
      sim.querySelector('[data-eta]').textContent = ETA[curV()];
      offerCard.dataset.eta = ETA[curV()];
      go(2);
    };
    sim.querySelector('[data-pick]').addEventListener('click', pickOffer);
    const track = () => {
      const path = sim.querySelector('#simRoute'), bike = sim.querySelector('.sim-bike'), eta = sim.querySelector('[data-eta]');
      const len = path.getTotalLength(), total = 7000, start = +(chosen ? chosen.dataset.eta : 6), t0 = performance.now();
      path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
      sim.querySelectorAll('[data-tl]').forEach(l => l.classList.remove('is-done'));
      later(() => sim.querySelector('[data-tl="1"]').classList.add('is-done'), 900);
      later(() => sim.querySelector('[data-tl="2"]').classList.add('is-done'), 1800);
      let raf;
      const step = t => {
        if (cur !== 2) return;
        const p = Math.min((t - t0) / total, 1), pt = path.getPointAtLength(len * p);
        bike.setAttribute('transform', `translate(${pt.x},${pt.y})`);
        path.style.strokeDashoffset = len * (1 - p);
        eta.textContent = Math.max(0, Math.ceil(start * (1 - p)));
        if (p < 1) raf = requestAnimationFrame(step);
        else { sim.querySelector('[data-tl="3"]').classList.add('is-done'); later(() => go(3), 700); }
      };
      raf = requestAnimationFrame(step);
    };
    const done = () => {
      sim.querySelectorAll('.sim-stars button').forEach(b => b.classList.remove('is-on'));
      sim.querySelector('.sim-thanks').classList.remove('is-in');
    };
    sim.querySelectorAll('.sim-stars button').forEach(b => {
      b.addEventListener('click', () => {
        sim.querySelectorAll('.sim-stars button').forEach(x => x.classList.toggle('is-on', +x.dataset.star <= +b.dataset.star));
        sim.querySelector('.sim-thanks').classList.add('is-in');
      });
    });
    sim.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { if (+b.dataset.go === 0 && cur === 3) reset(); go(+b.dataset.go); }));
    steps.forEach(s => s.addEventListener('click', async () => {
      const n = +s.dataset.step;
      if (n > 0 && !filled()) await autofill();
      if (n === 2) { if (cur !== 1) offers(); pickOffer(); } else go(n);
    }));
  });


  // ---------- companies guide (journey) ----------
  document.querySelectorAll('[data-journey]').forEach(box => {
    const TIME = 4500; let timer = null, playing = !reduce, hover = false, visible = false;
    const panel = () => box.querySelector('.jr-panel.is-active');
    const state = new Map();
    const show = (p, n) => {
      const dots = [...p.querySelectorAll('.jr-dot')], cards = [...p.querySelectorAll('.jr-card')];
      n = (n + dots.length) % dots.length; state.set(p, n);
      dots.forEach((d, i) => { d.classList.toggle('is-active', i === n); d.classList.toggle('is-done', i < n); });
      cards.forEach((c, i) => c.classList.toggle('is-active', i === n));
      p.querySelector('.jr-line').style.setProperty('--p', n / (dots.length - 1));
      const line = p.querySelector('.jr-line'); if (line.scrollWidth > line.clientWidth) line.scrollTo({ left: dots[n].offsetLeft - line.clientWidth / 2 + 55, behavior: 'smooth' });
      schedule();
    };
    const schedule = () => { clearTimeout(timer); if (playing && !hover && visible) timer = setTimeout(() => show(panel(), (state.get(panel()) || 0) + 1), TIME); };
    box.querySelectorAll('.jr-panel').forEach(p => {
      state.set(p, 0); p.querySelector('.jr-line').style.setProperty('--p', 0);
      p.querySelectorAll('.jr-dot').forEach(d => d.addEventListener('click', () => show(p, +d.dataset.i)));
      p.querySelector('.jr-prev').addEventListener('click', () => show(p, state.get(p) - 1));
      p.querySelector('.jr-next').addEventListener('click', () => show(p, state.get(p) + 1));
      const pb = p.querySelector('.jr-play');
      pb.textContent = playing ? '❚❚' : '▶';
      pb.addEventListener('click', () => { playing = !playing; box.querySelectorAll('.jr-play').forEach(b => b.textContent = playing ? '❚❚' : '▶'); schedule(); });
    });
    box.querySelectorAll('.jr-tab').forEach(tb => tb.addEventListener('click', () => {
      box.querySelectorAll('.jr-tab').forEach(x => x.classList.toggle('is-active', x === tb));
      box.querySelectorAll('.jr-panel').forEach(p => p.classList.toggle('is-active', p.dataset.track === tb.dataset.track));
      show(panel(), 0);
    }));
    box.addEventListener('mouseenter', () => { hover = true; clearTimeout(timer); });
    box.addEventListener('mouseleave', () => { hover = false; schedule(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; if (visible) schedule(); else clearTimeout(timer); }), { threshold: .35 }).observe(box);
  });


  // ---------- referral videos (vertical) ----------
  document.querySelectorAll('[data-rvid]').forEach(box => {
    const v = box.querySelector('video'), bar = box.querySelector('.rvid__bar i');
    box.querySelector('.rvid__play').addEventListener('click', () => {
      document.querySelectorAll('video').forEach(o => { if (o !== v) o.pause(); });
      v.controls = true; const p = v.play(); if (p && p.catch) p.catch(() => {});
    });
    v.addEventListener('play', () => box.classList.add('is-playing'));
    v.addEventListener('ended', () => { box.classList.remove('is-playing'); v.controls = false; bar.style.width = '0'; });
    v.addEventListener('timeupdate', () => { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; });
  });

  // ---------- typing effect for codes ----------
  document.querySelectorAll('[data-typing]').forEach(el => {
    if (reduce) return;
    const full = el.dataset.typing, chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let n = 0;
    const tick = () => {
      el.textContent = full.slice(0, n) + [...Array(full.length - n)].map(() => chars[Math.floor(Math.random() * chars.length)]).join('');
      if (n++ < full.length) setTimeout(tick, 120); else setTimeout(() => { n = 0; tick(); }, 3500);
    };
    tick();
  });

  // ---------- copy buttons ----------
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
    try { navigator.clipboard.writeText(b.dataset.copy); } catch (e) {}
    const o = b.textContent; b.textContent = '✓'; setTimeout(() => (b.textContent = o), 1300);
  }));

  // ---------- year ----------
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();

  // ---------- simple forms ----------
  document.querySelectorAll('[data-demo-form]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); f.classList.add('is-sent'); }));

  // ---------- multi-step form ----------
  document.querySelectorAll('[data-stepper]').forEach(form => {
    const steps = [...form.querySelectorAll('.stepper__step')];
    const navs = [...form.querySelectorAll('.stepper__nav li')];
    const prev = form.querySelector('[data-prev]'), next = form.querySelector('[data-next]'), submit = form.querySelector('[data-submit]');
    let i = 0;
    const show = () => {
      steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
      navs.forEach((s, n) => { s.classList.toggle('is-active', n === i); s.classList.toggle('is-done', n < i); });
      prev.style.visibility = i ? 'visible' : 'hidden';
      next.style.display = i < steps.length - 1 ? '' : 'none';
      submit.style.display = i === steps.length - 1 ? '' : 'none';
    };
    const valid = () => {
      for (const el of steps[i].querySelectorAll('input,select,textarea')) if (!el.checkValidity()) { el.reportValidity(); return false; }
      return true;
    };
    next.addEventListener('click', () => { if (valid()) { i++; show(); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
    prev.addEventListener('click', () => { i--; show(); });
    form.addEventListener('submit', e => { e.preventDefault(); if (valid()) form.classList.add('is-sent'); });
    // vehicle type only for delivery companies
    const row = form.querySelector('[data-vehicle-row] label');
    form.querySelectorAll('input[name=service]').forEach(r => r.addEventListener('change', () => {
      if (row) row.style.display = form.querySelector('input[name=service]:checked').value === '0' ? '' : 'none';
    }));
    show();
  });
})();

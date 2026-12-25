// VPS Towing & Recovery, version 5: scroll scenes
(() => {
  const $ = id => document.getElementById(id), nav = $('nav'), menu = $('menu');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = () => setMenu(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
  if (!document.documentElement.classList.contains('go')) return;

  // phones and tablets: the page scrolls natively, the scenes follow the finger, and the services stand still
  const still = location.search.includes('still'), FREE = innerWidth < 800 || matchMedia('(pointer:coarse)').matches;
  if (FREE) document.documentElement.classList.add('touch');
  // all lengths below are in screens of scrolling; bigger = slower
  const PHONE = matchMedia('(max-width:599px), (max-height:599px) and (pointer:coarse)').matches;
  const RISE = FREE ? .8 : .44, DROP = FREE ? .5 : .85, LIFT = FREE ? .35 : .22, PARK = RISE + DROP + LIFT;      // road and truck come up, the hook lowers the block, the hook leaves
  const NIGHT = 2.2, NINE = .36;      // the day-to-night scene, and the point in it where the clock reads 9:00 PM and dusk begins
  const READ = FREE ? PARK + .75 : PARK, LEAVE = PHONE ? 1.15 : FREE ? 1.15 : 1, LONG = READ + (PHONE ? 1.55 : LEAVE);      // services are read, the truck drives off, the scene ends
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const part = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  const move = (el, x, y, more = '') => { el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${more}`; };
  const haul = $('haul'), hours = $('hours'), area = $('area'), truck = $('truck'), truck2 = $('truck2'), panel = $('panel');
  const spin = (t, deg) => t.querySelectorAll('.wheel').forEach(w => { w.style.transform = `rotate(${deg.toFixed(1)}deg)`; });
  let W, H, view, ground, tw, th, bw, rw, px, py, trackW, tapeW, haulTop, haulLen, areaTop, areaH, at = scrollY, last = '';

  function measure() {
    W = document.documentElement.clientWidth; view = haul.querySelector('.stage').clientHeight; H = $('svh').offsetHeight;      // H stays put when a phone's address bar comes and goes
    ground = Math.round(H * (W < 700 && W < H ? .37 : H < 480 ? .42 : H < 800 ? .45 : .5)); haul.style.setProperty('--ground', ground + 'px');
    tw = Math.min(W < 800 && W < H ? W * .92 : W * .46, H * 1.08, 1750); th = tw * 600 / 1812;
    haul.style.setProperty('--tw', tw + 'px');
    const p = $('lp'), size = parseFloat(getComputedStyle(p).fontSize);
    $('lp').style.transform = '';
    const r = p.getBoundingClientRect(), s = haul.querySelector('.stage').getBoundingClientRect();
    bw = size * .8; rw = bw * .42;
    px = r.left - s.left + r.width / 2; py = r.top - s.top + r.height / 2 + bw / 2;   // bottom centre of the block in the word
    haul.style.setProperty('--bw', bw + 'px'); haul.style.setProperty('--rw', rw + 'px');
    trackW = $('track').scrollWidth; tapeW = $('tape').scrollWidth;
    const top = el => el.getBoundingClientRect().top + scrollY;
    haulTop = top(haul); haulLen = haul.offsetHeight - view; areaTop = top(area); areaH = area.offsetHeight;
    last = ''; past = false;
    const u = haulLen / LONG, end = haulTop + haulLen;
    stops = [haulTop, haulTop + u * PARK, end + H * .08, end + H * NIGHT, areaTop].map(Math.round);
  }

  // one screen of scrolling = 1 on this clock; the truck scene runs from 0 to 2.5
  function clock(y) {
    const s = clamp((y - haulTop) / haulLen) * LONG;
    return part(s, 0, RISE) * .44 + part(s, RISE, RISE + DROP) * .18 + part(s, RISE + DROP, PARK) * .22 + part(s, READ, READ + LEAVE) * 1.66;      // the truck stays parked while the services are being read
  }
  const stage = haul.querySelector('.stage');
  function sceneHaul(y) {
    const t = clock(y), sink = tw * (0.035638 + .008);
    // the word leaves, the block stays on the hook
    const gone = ease(part(t, 0, .36)); move($('lv'), -gone * W * .75, 0); move($('ls'), gone * W * .75, 0);
    $('under').style.opacity = 1 - part(t, 0, .1); $('intro').style.opacity = 1 - part(t, .03, .22);
    $('intro').style.visibility = t > .24 ? 'hidden' : '';
    move($('under'), 0, gone * H * .1); move($('intro'), 0, 0);
    // the road rises with the truck already standing on it
    const up = ease(part(t, .07, .5)), below = view - ground + H * .02 + th * 1.1, road = ground + (1 - up) * below; move(panel, 0, (1 - up) * below);
    // the block is lowered on, then the truck pulls away in one movement and keeps gathering speed
    const small = Math.min(1, tw * .155 / bw), hitch = W < 800 && W < H ? W * .04 : W * .16, load = .62;
    const go = part(t, .84, 2.5), run = PHONE ? go * go * (1.35 - .35 * go) : go * go * (.42 + .58 * go * go), slide = ease(part(t, .84, 1.6));
    const tx = hitch + run * (W * 1.3 - hitch), ty = road + sink - th * 0.99894;
    move(truck, tx, ty);
    const dist = tx + slide * (trackW - W); move($('dash'), -(((dist % 200) + 200) % 200), 0); spin(truck, dist / (tw * .062) * 57.3 * .5);
    const shrink = ease(part(t, .04, .44)), drop = ease(part(t, .44, load)), rest = hitch + tw * 0.094431, deck = ty + th * 0.78453;
    const wait = Math.max(H * .3, ground - th * .62), towed = t >= load;
    const bx = towed ? tx + tw * 0.094431 : mix(px, rest, shrink), by = towed ? deck : mix(mix(py, wait, shrink), deck, drop), k = mix(1, small, shrink);
    const bump = go > 0 && go < 1 ? Math.sin(dist / 38) * .8 : 0;
    move($('block'), bx - bw / 2, by - bw + bump, ` scale(${k.toFixed(4)})`);
    // hook and chain
    const free = ease(part(t, load, .83)), hookScale = mix(1, Math.max(small, .42), shrink), hh = rw * 1040 / 700;
    const hy = (towed ? deck : by) - bw * k * 1.4 - free * H * 1.3;
    move($('rig'), (towed ? rest : bx) - rw / 2, hy - hh * .93 * hookScale, ` scale(${hookScale.toFixed(4)})`);
    $('rig').style.transformOrigin = '50% 0';
    $('block').firstElementChild.style.opacity = 1 - part(t, load, load + .06);
    move($('track'), -slide * Math.max(0, trackW - W), 0); move($('tape'), -part(t, .2, 2.5) * Math.max(0, tapeW - W), 0);
    if (PHONE) move(stage, 0, -part(y, haulTop + haulLen - H, haulTop + haulLen) * H * .2);      // drifts back while the next section slides over it
    // the truck draws the photo in behind it
    const show = part(t, 1.7, 2.5), tail = tx - W * .03, e = mix(-W * .2, tail, ease(part(t, 1.7, 2.2))), lean = Math.min(W * .1, H * .18);
    $('frame').style.clipPath = show >= 1 ? 'none' : `polygon(-1px 0,${(e + lean).toFixed(1)}px 0,${(e - lean).toFixed(1)}px 100%,-1px 100%)`;
    $('frame').style.visibility = show > 0 ? '' : 'hidden';
    $('day').style.transform = `scale(${(1.07 - .07 * ease(show)).toFixed(4)})`;
  }

  function sceneHours(y) {
    const t = (y - haulTop - haulLen) / H, n = part(t, .14, NIGHT - .08), said = ease(part(t, -.3, .02)), under = clamp((y - areaTop + H) / H);
    $('dusk').style.opacity = (ease(part(n, NINE, .74)) * .97).toFixed(3);
    $('night').style.opacity = ease(part(n, .6, 1)).toFixed(3);
    $('cap').style.opacity = said * (1 - part(under, 0, .28)); move($('cap'), 0, (1 - said) * 40);
    move($('frame'), 0, -under * H * .22);      // drifts slower than the section sliding over it
    const min = Math.round((8 * 60 + part(n, 0, NINE) * 780 + part(n, NINE, 1) * 360) / 5) * 5, h = Math.floor(min / 60) % 24;
    const text = `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    if ($('clock').textContent !== text) $('clock').textContent = text;
  }

  function sceneArea(y) {
    const t = FREE ? part(y, areaTop - H * .7, areaTop + H * .12) : part(y, areaTop - H * .85, areaTop - H * .02), e = FREE ? ease(t) : 1 - Math.pow(1 - t, 3), x = -(1 - e) * W * 1.05;
    move(truck2, x, 0); spin(truck2, x / (truck2.offsetWidth * .062) * 57.3 * .5);
  }

  let then = performance.now(), before = scrollY;
  function frame(now) {
    if (still) at = scrollY;
    const top = document.querySelector('header'), down = scrollY - before; if (Math.abs(down) > 4) { top.classList.toggle('away', down > 0 && scrollY > areaTop - H * .6 && !nav.classList.contains('open')); before = scrollY; }
    top.classList.toggle('solid', scrollY > areaTop - 90);
const dt = Math.min(100, now - then); then = now;
    if (run) {                                   // a scene is playing: time decides, not the scroll wheel
      const k = clamp((now - run.start) / run.time);
      at = mix(run.from, run.to, mix(k, ease(k), .7)); scrollTo({ top: at, behavior: 'instant' });
      if (k === 1) { at = run.to; stop = run.index; run = null; ended = now; }
    } else if (FREE && !still) { at += (scrollY - at) * (1 - Math.exp(-dt / 115)); if (Math.abs(scrollY - at) < .4) at = scrollY; }
    else if (still || scrollY >= areaTop || at >= areaTop) at = scrollY;
    else at += clamp(scrollY - at, -dt * H / PACE, dt * H / PACE);   // scrollbar dragged: follow at the same pace
    const key = at.toFixed(1), q = clock(at);
    logo.style.opacity = W < 800 && W < H ? 1 - part(q, .08, .25) + part(q, .74, .84) : 1;   // small screens: the chain hangs where the logo is

    if (key !== last) {
      last = key;
      if (at < haulTop + haulLen || !past) sceneHaul(at);
      past = at >= haulTop + haulLen;
      if (hours.offsetParent !== null && at > haulTop + haulLen - H && at < areaTop + H) sceneHours(at);
      if (at > areaTop - H * 1.1 && at < areaTop + areaH) sceneArea(at);
    }
    requestAnimationFrame(frame);
  }
  const logo = document.querySelector('.logo');
  // Scenes play at one fixed pace. A scroll or key press starts the next one; how hard you scroll makes no difference.
  const html = document.documentElement, PACE = 1300;      // milliseconds for one screen of movement
  let stops = [0], stop = 0, run = null, ended = 0, wheelAt = 0, wheelBy = 0, idle = 0;
  const play = index => {
    index = clamp(index, 0, stops.length - 1); const to = stops[index], from = at < areaTop ? at : scrollY;
    if (Math.abs(to - from) < 2) { stop = index; return; }
    clearTimeout(idle); const time = Math.max(450, Math.abs(to - from) / H * PACE);
    run = { from, to, index, start: performance.now(), time };
  };
  const inside = dir => scrollY < areaTop - 2 || (dir < 0 && scrollY <= areaTop + 2);
  const step = dir => {                                    // the next resting point from wherever the page is
    if (dir > 0) play(stops.findIndex(y => y > scrollY + 4)); else play(stops.length - 1 - [...stops].reverse().findIndex(y => y < scrollY - 4));
  };
  if (!still && !FREE) {
    addEventListener('wheel', e => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
      const now = performance.now(), by = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : 1), gap = now - wheelAt, before = wheelBy, dir = Math.sign(e.deltaY);
      wheelAt = now; wheelBy = by;
      if (run) { e.preventDefault(); return; }
      const fresh = gap > 140 || (by >= 20 && by >= before && now - ended > 250);   // not the tail of a trackpad flick
      if (now - ended < 1500 && !fresh) { e.preventDefault(); return; }
      if (inside(dir) || (dir < 0 && scrollY - by < areaTop)) { e.preventDefault(); if (now - ended > 120) step(dir); }
    }, { passive: false });
    addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.key === ' ' && e.target.closest('a,button'))) return;
      const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (dir && (run || inside(dir))) { e.preventDefault(); if (!run) step(dir); }
    });
    let was = scrollY;
    addEventListener('scroll', () => {
      const up = scrollY < was; was = scrollY; if (run) return;
      clearTimeout(idle); if (scrollY >= areaTop - 2) return;
      if (up && at >= areaTop) { step(-1); return; }   // came up from the sections below
      idle = setTimeout(settle, 220);
    }, { passive: true });
  }
  const settle = () => { if (!run && scrollY < areaTop - 2) play(stops.reduce((b, y, i) => Math.abs(y - scrollY) < Math.abs(stops[b] - scrollY) ? i : b, 0)); };
  // menu links go straight to their section instead of racing through the scenes
  const main = document.querySelector('main');
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.hash.slice(1), el = $(id); if (!el) return; e.preventDefault();
    run = null; ended = 0; clearTimeout(idle);
    const y = id === 'top' ? 0 : id === 'managers' ? stops[1] : Math.round(el.getBoundingClientRect().top + scrollY);
    scrollTo({ top: y, behavior: 'instant' }); at = scrollY; last = ''; past = false; history.pushState(null, '', a.hash);
    main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
    if (id !== 'top') { el.tabIndex = -1; el.focus({ preventScroll: true }); }
  }));
  let past = false, wide = 0;
  const again = () => { if (innerWidth !== wide || (!FREE && Math.abs(innerHeight - H) > 130)) { wide = innerWidth; const held = !still && !FREE && !run && scrollY < areaTop - 2 && wide ? stop : -1; run = null; measure(); if (held > 0) { scrollTo({ top: stops[held], behavior: 'instant' }); at = scrollY; } } };
  addEventListener('resize', again); again();
  addEventListener('load', () => { measure(); if (!still && !FREE && scrollY > 2) settle(); }); if (document.fonts) document.fonts.ready.then(measure);
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); o.disconnect(); } }), { threshold: .3 }).observe($('permits'));
  requestAnimationFrame(frame);
  setTimeout(() => document.querySelector('.wipe').remove(), 1700);
})();

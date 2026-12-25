// VPS Towing & Recovery, version 5: scroll scenes
(() => {
  const $ = id => document.getElementById(id), nav = $('nav'), menu = $('menu');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  nav.onclick = () => setMenu(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
  if (!document.documentElement.classList.contains('go')) return;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const part = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  const move = (el, x, y, more = '') => { el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${more}`; };
  const haul = $('haul'), area = $('area'), truck = $('truck'), truck2 = $('truck2'), panel = $('panel');
  const spin = (t, deg) => t.querySelectorAll('.wheel').forEach(w => { w.style.transform = `rotate(${deg.toFixed(1)}deg)`; });
  let W, H, tw, th, bw, rw, px, py, trackW, tapeW, haulTop, haulLen, areaTop, areaH, at = scrollY, last = '';

  function measure() {
    W = document.documentElement.clientWidth; H = haul.querySelector('.stage').clientHeight;
    tw = Math.min(W < 800 ? W * .92 : W * .46, H * 1.08, 1750); th = tw * 600 / 1812;
    haul.style.setProperty('--tw', tw + 'px');
    const p = $('lp'), size = parseFloat(getComputedStyle(p).fontSize);
    $('lp').style.transform = '';
    const r = p.getBoundingClientRect(), s = haul.querySelector('.stage').getBoundingClientRect();
    bw = size * .8; rw = bw * .42;
    px = r.left - s.left + r.width / 2; py = r.top - s.top + r.height / 2 + bw / 2;   // bottom centre of the block in the word
    haul.style.setProperty('--bw', bw + 'px'); haul.style.setProperty('--rw', rw + 'px');
    trackW = $('track').scrollWidth; tapeW = $('tape').scrollWidth;
    const top = el => el.getBoundingClientRect().top + scrollY;
    haulTop = top(haul); haulLen = haul.offsetHeight - H; areaTop = top(area); areaH = area.offsetHeight;
    last = ''; past = false;
  }

  // one screen of scrolling = 1 on this clock; the truck scene runs from 0 to 2.5
  function sceneHaul(y) {
    const t = clamp((y - haulTop) / haulLen) * 2.5, ground = H / 2, sink = tw * (0.035638 + .008);
    // the word leaves, the block stays on the hook
    const gone = ease(part(t, 0, .36)); move($('lv'), -gone * W * .75, 0); move($('ls'), gone * W * .75, 0);
    $('under').style.opacity = 1 - part(t, 0, .1); $('intro').style.opacity = 1 - part(t, .03, .22);
    $('intro').style.visibility = t > .24 ? 'hidden' : '';
    move($('under'), 0, gone * H * .1); move($('intro'), 0, 0);
    // the road rises with the truck already standing on it
    const up = ease(part(t, .08, .58)), below = H * .52 + th * 1.1, road = ground + (1 - up) * below; move(panel, 0, (1 - up) * below);
    // the block is lowered on, then the truck pulls away in one movement and keeps gathering speed
    const small = Math.min(1, tw * .155 / bw), hitch = W < 800 ? W * .04 : W * .16, load = .78;
    const go = part(t, .84, 2.5), run = go * go * (.42 + .58 * go * go), slide = ease(part(t, .84, 1.95));
    const tx = hitch + run * (W * 1.3 - hitch), ty = road + sink - th * 0.99894;
    move(truck, tx, ty);
    const dist = tx + slide * (trackW - W); move($('dash'), -(((dist % 200) + 200) % 200), 0); spin(truck, dist / (tw * .062) * 57.3 * .5);
    const shrink = ease(part(t, .05, .5)), drop = ease(part(t, .5, load)), rest = hitch + tw * 0.094431, deck = ty + th * 0.78453;
    const wait = Math.max(H * .3, ground - th * .62), towed = t >= load;
    const bx = towed ? tx + tw * 0.094431 : mix(px, rest, shrink), by = towed ? deck : mix(mix(py, wait, shrink), deck, drop), k = mix(1, small, shrink);
    const bump = go > 0 && go < 1 ? Math.sin(dist / 38) * .8 : 0;
    move($('block'), bx - bw / 2, by - bw + bump, ` scale(${k.toFixed(4)})`);
    // hook and chain
    const free = ease(part(t, load, 1.1)), hookScale = mix(1, Math.max(small, .42), shrink), hh = rw * 1040 / 700;
    const hy = (towed ? deck : by) - bw * k * 1.4 - free * H * 1.3;
    move($('rig'), (towed ? rest : bx) - rw / 2, hy - hh * .93 * hookScale, ` scale(${hookScale.toFixed(4)})`);
    $('rig').style.transformOrigin = '50% 0';
    $('block').firstElementChild.style.opacity = 1 - part(t, load, load + .06);
    move($('track'), -slide * Math.max(0, trackW - W), 0); move($('tape'), -part(t, .2, 2.5) * Math.max(0, tapeW - W), 0);
    // the truck draws the photo in behind it
    const show = part(t, 1.7, 2.5), tail = tx - W * .03, e = mix(-W * .2, tail, ease(part(t, 1.7, 2.2))), lean = Math.min(W * .1, H * .18);
    $('frame').style.clipPath = show >= 1 ? 'none' : `polygon(-1px 0,${(e + lean).toFixed(1)}px 0,${(e - lean).toFixed(1)}px 100%,-1px 100%)`;
    $('frame').style.visibility = show > 0 ? '' : 'hidden';
    $('day').style.transform = `scale(${(1.07 - .07 * ease(show)).toFixed(4)})`;
  }

  function sceneHours(y) {
    const t = (y - haulTop - haulLen) / H, n = part(t, .2, .95), said = ease(part(t, -.3, .02)), under = clamp((y - areaTop + H) / H);
    const edge = 122 - ease(n) * 144;
    $('night').style.clipPath = `polygon(${edge + 11}% 0,130% 0,130% 100%,${edge - 11}% 100%)`;
    $('nite').style.opacity = part(n, .35, .8);
    $('cap').style.opacity = said * (1 - part(under, 0, .28)); move($('cap'), 0, (1 - said) * 40);
    move($('frame'), 0, -under * H * .22);      // drifts slower than the section sliding over it
    const min = Math.round(mix(8 * 60, 23 * 60, n) / 5) * 5, h = Math.floor(min / 60);
    const text = `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    if ($('clock').textContent !== text) $('clock').textContent = text;
  }

  function sceneArea(y) {
    const t = part(y, areaTop - H * .85, areaTop - H * .02), e = 1 - Math.pow(1 - t, 3), x = -(1 - e) * W * 1.05;
    move(truck2, x, 0); spin(truck2, x / (truck2.offsetWidth * .062) * 57.3 * .5);
  }

  const still = location.search.includes('still'); let then = performance.now(), before = scrollY;
  function frame(now) {
    if (still) at = scrollY;
    const top = document.querySelector('header'), down = scrollY - before; if (Math.abs(down) > 4) { top.classList.toggle('away', down > 0 && scrollY > areaTop - H * .6 && !nav.classList.contains('open')); before = scrollY; }
    top.classList.toggle('solid', scrollY > areaTop - 90);
    at += (scrollY - at) * (1 - Math.exp(-Math.max(0, Math.min(400, now - then)) / 95)); then = now; if (Math.abs(scrollY - at) < .4) at = scrollY;
    const key = at.toFixed(1), q = clamp((at - haulTop) / haulLen) * 2.5;
    logo.style.opacity = W < 800 ? 1 - part(q, .08, .25) + part(q, 1, 1.15) : 1;   // small screens: the chain hangs where the logo is

    if (key !== last) {
      last = key;
      if (at < haulTop + haulLen || !past) sceneHaul(at);
      past = at >= haulTop + haulLen;
      if (at > haulTop + haulLen - H && at < areaTop + H) sceneHours(at);
      if (at > areaTop - H * 1.1 && at < areaTop + areaH) sceneArea(at);
    }
    requestAnimationFrame(frame);
  }
  const logo = document.querySelector('.logo');
  let past = false, wide = 0;
  const again = () => { if (innerWidth !== wide || Math.abs(innerHeight - H) > 130) { wide = innerWidth; measure(); } };
  addEventListener('resize', again); again();
  addEventListener('load', measure); if (document.fonts) document.fonts.ready.then(measure);
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); o.disconnect(); } }), { threshold: .3 }).observe($('permits'));
  requestAnimationFrame(frame);
  setTimeout(() => document.querySelector('.wipe').remove(), 1700);
})();

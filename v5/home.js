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
  const haul = $('haul'), hours = $('hours'), area = $('area'), truck = $('truck'), truck2 = $('truck2'), panel = $('panel');
  const spin = (t, deg) => t.querySelectorAll('.wheel').forEach(w => { w.style.transform = `rotate(${deg.toFixed(1)}deg)`; });
  let W, H, tw, th, bw, rw, px, py, trackW, tapeW, haulTop, haulLen, hoursTop, hoursLen, areaTop, areaH, at = scrollY, last = '';

  function measure() {
    W = document.documentElement.clientWidth; H = haul.querySelector('.stage').clientHeight;
    tw = Math.min(W < 800 ? W * .92 : W * .46, H * 1.18, 1750); th = tw * 640 / 1830;
    truck.style.setProperty('--tw', tw + 'px');
    const p = $('lp'), size = parseFloat(getComputedStyle(p).fontSize);
    $('lp').style.transform = '';
    const r = p.getBoundingClientRect(), s = haul.querySelector('.stage').getBoundingClientRect();
    bw = size * .8; rw = bw * .42;
    px = r.left - s.left + r.width / 2; py = r.top - s.top + r.height / 2 + bw / 2;   // bottom centre of the block in the word
    haul.style.setProperty('--bw', bw + 'px'); haul.style.setProperty('--rw', rw + 'px');
    trackW = $('track').scrollWidth; tapeW = $('tape').scrollWidth;
    const top = el => el.getBoundingClientRect().top + scrollY;
    haulTop = top(haul); haulLen = haul.offsetHeight - H; hoursTop = top(hours); hoursLen = hours.offsetHeight - H; areaTop = top(area); areaH = area.offsetHeight;
    last = '';
  }

  function sceneHaul(y) {
    const p = clamp((y - haulTop) / haulLen), ground = H / 2;
    // the word leaves, the block stays on the hook
    const out = ease(part(p, 0, .15));
    move($('lv'), -out * W * .12, -out * H * .75); move($('ls'), out * W * .12, -out * H * .75);
    $('under').style.opacity = $('intro').style.opacity = 1 - part(p, .01, .09);
    $('intro').style.visibility = p > .09 ? 'hidden' : '';
    move($('under'), 0, -out * H * .3); move($('intro'), 0, -out * H * .2);
    // the road rises
    const up = ease(part(p, .06, .24)); move(panel, 0, (1 - up) * H * .51);
    const road = mix(H * 1.01, ground, up);
    // the truck backs in, takes the block and drives on
    const small = Math.min(1, tw * .155 / bw), hitch = W < 800 ? W * .04 : W * .16;
    const back = ease(part(p, .14, .34)), go = part(p, .46, 1), slide = part(p, .46, .93);
    const tx = mix(W * 1.08, hitch, back) + ease(slide) * Math.max(0, W - tw - hitch * 2) * .82 + ease(part(p, .9, 1)) * W * .95;
    move(truck, tx, road - th * .982);
    const dist = tx + (slide * (trackW - W)); spin(truck, dist / (tw * .062) * 57.3 * .5);
    // block: from its place in the word, down to the wheel lift
    const shrink = ease(part(p, .02, .2)), drop = ease(part(p, .33, .42)), rest = hitch + tw * .098, deck = ground - th * .982 + th * .785;
    const wait = Math.max(H * .3, ground - th * .62), towed = p >= .42;
    const bx = towed ? tx + tw * .098 : mix(px, rest, shrink), by = towed ? deck : mix(mix(py, wait, shrink), deck, drop), k = mix(1, small, shrink);
    const bump = towed && go < 1 ? Math.sin(dist / 38) * .8 : 0;
    move($('block'), bx - bw / 2, by - bw + bump, ` scale(${k.toFixed(4)})`);
    // hook and chain
    const free = ease(part(p, .43, .54)), hookScale = mix(1, Math.max(small, .42), shrink), hh = rw * 1040 / 700;
    const hy = (towed ? deck : by) - bw * k * 1.4 - free * H * 1.3;
    move($('rig'), (towed ? rest : bx) - rw / 2, hy - hh * .93 * hookScale, ` scale(${hookScale.toFixed(4)})`);
    $('rig').style.transformOrigin = '50% 0';
    $('block').firstElementChild.style.opacity = 1 - part(p, .43, .45);
    move($('track'), -slide * Math.max(0, trackW - W), 0); move($('tape'), -part(p, .1, 1) * Math.max(0, tapeW - W), 0);
  }

  function sceneHours(y) {
    const come = ease(part(y, hoursTop - H, hoursTop)), p = clamp((y - hoursTop) / hoursLen), n = part(p, .22, .78);
    const inX = (1 - come) * 14, inY = (1 - come) * 10;
    $('frame').style.clipPath = come < 1 ? `inset(${inY}% ${inX}% ${inY}% ${inX}%)` : 'none';
    const edge = 122 - ease(n) * 144;
    $('night').style.clipPath = `polygon(${edge + 11}% 0,130% 0,130% 100%,${edge - 11}% 100%)`;
    $('nite').style.opacity = part(n, .35, .8);
    const min = Math.round(mix(8 * 60, 23 * 60, n) / 5) * 5, h = Math.floor(min / 60);
    const text = `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    if ($('clock').textContent !== text) $('clock').textContent = text;
  }

  function sceneArea(y) {
    const t = part(y, areaTop - H * .85, areaTop - H * .02), e = 1 - Math.pow(1 - t, 3), x = -(1 - e) * W * 1.05;
    move(truck2, x, 0); spin(truck2, x / (truck2.offsetWidth * .062) * 57.3 * .5);
  }

  let then = performance.now();
  function frame(now) {
    at += (scrollY - at) * (1 - Math.exp(-Math.max(0, Math.min(400, now - then)) / 95)); then = now; if (Math.abs(scrollY - at) < .4) at = scrollY;
    const key = at.toFixed(1);
    if (key !== last) {
      last = key;
      if (at < haulTop + haulLen + H) sceneHaul(at);
      if (at > hoursTop - H * 1.1 && at < hoursTop + hoursLen + H) sceneHours(at);
      if (at > areaTop - H * 1.1 && at < areaTop + areaH) sceneArea(at);
    }
    requestAnimationFrame(frame);
  }
  let wide = 0;
  const again = () => { if (innerWidth !== wide || Math.abs(innerHeight - H) > 130) { wide = innerWidth; measure(); } };
  addEventListener('resize', again); again();
  addEventListener('load', measure); if (document.fonts) document.fonts.ready.then(measure);
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); o.disconnect(); } }), { threshold: .3 }).observe($('permits'));
  requestAnimationFrame(frame);
  setTimeout(() => document.querySelector('.wipe').remove(), 1700);
})();

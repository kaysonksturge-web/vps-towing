{
  const $ = id => document.getElementById(id);

  // Mobile menu
  const setMenu = open => {
    $('nav').classList.toggle('open', open);
    $('menu').setAttribute('aria-expanded', open);
    if (open) $('nav').querySelector('a').focus();
  };
  $('menu').onclick = () => setMenu(!$('nav').classList.contains('open'));
  $('nav').onclick = e => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('nav').classList.contains('open')) { setMenu(false); $('menu').focus(); } });

  // Photo viewer
  const shots = [...document.querySelectorAll('.photos img, .photos video')];
  let at = 0;
  const show = i => {
    at = (i + shots.length) % shots.length;
    const film = shots[at].tagName === 'VIDEO', alt = film ? shots[at].dataset.alt : shots[at].alt;
    $('big').hidden = film; $('clip').hidden = !film; $('clip').pause();
    if (film) { $('clip').src = shots[at].src; $('clip').setAttribute('aria-label', alt); $('clip').play().catch(() => {}); }
    else { $('big').src = shots[at].dataset.full || shots[at].src; $('big').alt = alt; }
    $('cap').textContent = `${alt} (${at + 1} of ${shots.length})`;
  };
  shots.forEach((img, i) => { img.parentElement.onclick = () => { show(i); $('box').showModal(); }; });
  $('shut').onclick = () => $('box').close();
  $('prev').onclick = () => show(at - 1);
  $('next').onclick = () => show(at + 1);
  $('box').onclick = e => { if (e.target === $('box')) $('box').close(); };
  $('box').addEventListener('close', () => $('clip').pause());
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) document.querySelectorAll('.photos video').forEach(v => { v.autoplay = false; v.pause(); });
  $('box').onkeydown = e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  };

  // Contact form: hands the message to the visitor's own email app
  if ($('msg')) $('msg').querySelector('button').disabled = false;
  if ($('msg')) $('msg').onsubmit = e => {
    e.preventDefault();
    const blank = [...$('msg').querySelectorAll('[required]')].find(f => !f.value.trim());
    if (blank) { blank.value = ''; blank.reportValidity(); return; }
    const v = id => $(id).value.trim();
    const body = [v('f-body'), v('f-place') && 'Property or company: ' + v('f-place'), v('f-name'), v('f-phone')].filter(Boolean).join('\n\n');
    location.href = 'mailto:vpstowingrecovery@gmail.com?subject=' + encodeURIComponent('Property management inquiry') + '&body=' + encodeURIComponent(body);
  };

  // Homepage slideshow. The stylesheet plays it; this adds the dots, Pause/Play and swiping.
  if ($('slides')) {
    const track = $('slides').querySelector('.track'), pics = [...track.children], n = pics.length;
    let now = 0, startX = 0, startY = 0;
    const mark = i => {
      now = (i + n) % n;
      dots.forEach((d, k) => k === now ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
    };
    const hold = i => {
      mark(i);
      pics.forEach((p, k) => p.classList.toggle('on', k === now));
      track.classList.add('held');
      $('play').textContent = 'Play';
    };
    const play = () => {
      mark(now + 1);
      pics.forEach((p, k) => { p.style.animationDelay = `${-2 * ((now - k + n) % n)}s`; });
      track.classList.remove('held');
      $('play').textContent = 'Pause';
    };
    const dots = pics.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'dot'; b.setAttribute('aria-label', `Photo ${i + 1} of ${n}`);
      b.onclick = () => hold(i);
      $('play').before(b);
      p.addEventListener('animationiteration', () => mark(i));
      return b;
    });
    $('play').onclick = () => track.classList.contains('held') ? play() : hold(now);
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    track.addEventListener('touchend', e => {
      const x = e.changedTouches[0].clientX - startX, y = e.changedTouches[0].clientY - startY;
      if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) hold(now + (x < 0 ? 1 : -1));
    }, { passive: true });
    track.onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); hold(now + (e.key === 'ArrowRight' ? 1 : -1)); } };
    mark(0);
  }
}

{
  const $ = id => document.getElementById(id);

  // Mobile menu
  const setMenu = open => {
    $('nav').classList.toggle('open', open);
    $('menu').setAttribute('aria-expanded', open);
  };
  $('menu').onclick = () => setMenu(!$('nav').classList.contains('open'));
  $('nav').onclick = e => { if (e.target.closest('a')) setMenu(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Photo viewer
  const shots = [...document.querySelectorAll('.photos img')];
  let at = 0;
  const show = i => {
    at = (i + shots.length) % shots.length;
    $('big').src = shots[at].dataset.full || shots[at].src;
    $('big').alt = shots[at].alt;
    $('cap').textContent = `${shots[at].alt} (${at + 1} of ${shots.length})`;
  };
  shots.forEach((img, i) => { img.parentElement.onclick = () => { show(i); $('box').showModal(); }; });
  $('shut').onclick = () => $('box').close();
  $('prev').onclick = () => show(at - 1);
  $('next').onclick = () => show(at + 1);
  $('box').onclick = e => { if (e.target === $('box')) $('box').close(); };
  $('box').onkeydown = e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  };

  // Contact form: hands the message to the visitor's own email app
  if ($('msg')) $('msg').onsubmit = e => {
    e.preventDefault();
    const phone = $('f-phone').value.trim();
    const body = `${$('f-body').value.trim()}\n\n${$('f-name').value.trim()}${phone ? '\n' + phone : ''}`;
    location.href = 'mailto:vpstowingrecovery@gmail.com?subject=' +
      encodeURIComponent(`Website: ${$('f-topic').value}`) + '&body=' + encodeURIComponent(body);
  };

  // Homepage slideshow: swipe it, use the dots, or let it play
  if ($('slides')) {
    const track = $('slides').querySelector('.track'), n = track.children.length;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let now = 0, playing = !calm;
    const go = i => track.scrollTo({ left: ((i + n) % n) * track.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    const play = on => { playing = on; $('play').textContent = on ? 'Pause' : 'Play'; };
    const dots = [...track.children].map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'dot'; b.setAttribute('aria-label', `Photo ${i + 1} of ${n}`);
      b.onclick = () => { play(false); go(i); };
      return $('play').before(b), b;
    });
    const mark = () => {
      now = Math.round(track.scrollLeft / track.clientWidth);
      dots.forEach((d, i) => i === now ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
    };
    track.onscroll = mark;
    track.onpointerdown = () => play(false);
    track.onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); play(false); go(now + (e.key === 'ArrowRight' ? 1 : -1)); } };
    addEventListener('resize', () => track.scrollTo({ left: now * track.clientWidth, behavior: 'auto' }));
    $('play').onclick = () => play(!playing);
    setInterval(() => { if (playing && !document.hidden) go(now + 1); }, 5000);
    play(playing); mark();
  }
}

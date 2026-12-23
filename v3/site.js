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
  if ($('msg')) $('msg').querySelector('button').disabled = false;
  if ($('msg')) $('msg').onsubmit = e => {
    e.preventDefault();
    const blank = [...$('msg').querySelectorAll('[required]')].find(f => !f.value.trim());
    if (blank) { blank.value = ''; blank.reportValidity(); return; }
    const v = id => $(id).value.trim();
    const body = [v('f-body'), v('f-place') && 'Property: ' + v('f-place'), v('f-name'), v('f-phone')].filter(Boolean).join('\n\n');
    location.href = 'mailto:vpstowingrecovery@gmail.com?subject=' + encodeURIComponent('Parking enforcement for my property') + '&body=' + encodeURIComponent(body);
  };
}

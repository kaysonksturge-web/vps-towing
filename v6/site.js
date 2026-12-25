(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const menu = $('menu'), nav = $('nav');
  const narrow = matchMedia('(max-width:960px)');
  menu.hidden = false;
  document.querySelector('header').classList.add('enhanced');
  function setOpen(open) {
    nav.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.onclick = () => setOpen(!nav.classList.contains('open'));
  nav.onclick = () => setOpen(false);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {setOpen(false);menu.focus();}
  });
  const outside = e => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) setOpen(false);
  };
  document.addEventListener('pointerdown',outside);
  document.addEventListener('focusin',outside);
  narrow.addEventListener('change', () => setOpen(false));

  const hero = document.querySelector('.hero');
  if (hero) {
    const find = s => hero.querySelector(s);
    const truck = find('.truck'), hull = find('.bodywork'), sign = find('.load');
    const sling = find('.cables'), rig = find('.rig'), wheels = hero.querySelectorAll('.rim');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const ease = n => n*n*(3-2*n);
    const clamp = n => Math.max(0,Math.min(1,n));
    let pending=false, last=-1;
    // A short lift and release with a damped landing. The document always scrolls normally.
    function frame(){
      pending=false;
      const h=hero.offsetHeight;
      const progress = reduced.matches ? 0 : clamp(scrollY / (h*.85));
      if(last===progress) return;
      last=progress;
      const settle=clamp((progress-.39)*8);
      const travel=clamp((progress-.57)/.43);
      const lower=ease(clamp((progress-.06)/.33));
      const weight=settle===1 ? 0 : 1.6*Math.sin(2*Math.PI*settle)*Math.exp(-4*settle);
      const free=ease(clamp((progress-.44)/.13));
      const offset=travel*travel*117;
      const width=truck.clientWidth || 1, distance=width*offset/100;
      sign.style.transform='translateY('+(-(innerWidth<=574?66:85)*(1-lower))+'%) rotate('+(2.1*Math.sin(progress*16)*(1-lower))+'deg)';
      hull.style.transform='translateY('+weight+'%)';
      sling.style.opacity=String(1-free);
      rig.style.transform='translateY('+(-free*1000)+'%)';
      truck.style.transform='translateX('+offset+'%)';
      wheels.forEach(w => {w.style.transform='rotate('+(distance/(width*.065))+'rad)'});
    }
    const queue=()=>{if(!pending){pending=true;requestAnimationFrame(frame)}};
    addEventListener('scroll',queue,{passive:true});
    addEventListener('resize',()=>{last=-1;queue()});
    reduced.addEventListener('change',queue);
    frame();

    const photos=document.querySelector('.daynight'), controls=document.querySelector('.switch');
    const buttons=[...controls.querySelectorAll('button')];
    const day=photos.querySelector('img'), night=photos.querySelector('.night');
    night.hidden=false;controls.hidden=false;
    let chosen=false;
    function selectNight(show){
      photos.classList.toggle('dark',show);
      day.setAttribute('aria-hidden',String(show));
      night.setAttribute('aria-hidden',String(!show));
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===Number(show))));
    }
    buttons.forEach((button,i)=>button.onclick=()=>{chosen=true;selectNight(i===1)});
    selectNight(false);
    function light(){
      if(chosen||reduced.matches) return;
      const {top,height}=photos.getBoundingClientRect();
      const dark=top+height/2<innerHeight*.45;
      if (dark!==photos.classList.contains('dark')) selectNight(dark);
    }
    addEventListener('scroll',light,{passive:true});light();

    const form=$('inquiry');
    form.onsubmit=e=>{
      e.preventDefault();
      for (const field of form.querySelectorAll('[required]')) {
        if (!field.value.trim()){field.value='';field.reportValidity();return;}
      }
      const val=id=>$(id).value.trim();
      const body=['Property: '+val('place'),val('message'),val('person'),val('phone')].join('\r\n\r\n');
      $('hint').textContent='Send the draft in your email app. If it didn’t open, email vpstowingrecovery@gmail.com. Your details are still here.';
      location.href='mailto:vpstowingrecovery@gmail.com?subject=Parking%20enforcement%20inquiry&body='+encodeURIComponent(body);
    };
    form.hidden=false;
  }
  if ($('box')) {
    // Gallery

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
  $('box').onkeydown = e => {
    if (e.target === $('clip')) return;
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  };

  
  }
})();

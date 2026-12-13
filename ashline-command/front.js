'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const text = (sel,value) => { $(sel).textContent = value; };
  const pad = n => String(n).padStart(2,'0');
  const wrap = (i,count) => (i+count)%count;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const langMenu = $('#locale');
  const cover = $('.hero');
  const audioButton = $('#sound');
  const art = ['rifle_infantry','rocket_infantry','light_armor','battle_tank','mobile_anti_air','attack_helicopter','transport_helicopter'];
  const classes = ['INFANTRY','INFANTRY','LIGHT ARMOR','HEAVY ARMOR','AIR DEFENSE','AIR SUPPORT','TRANSPORT'];
  const unitImage = i => 'art/'+art[i]+'.webp';
  const zones = i => 'art/zone'+(i+1)+'.webp';
  const routes = [
    [[11,69],[47,28],[85,54]],
    [[6,68],[26,47],[46,61],[69,28],[92,37]],
    [[7,57],[29,31],[50,45],[68,70],[92,48]],
    [[8,27],[29,52],[44,71],[69,47],[92,34]],
    [[6,72],[23,38],[48,25],[68,54],[93,39]],
    [[8,24],[27,49],[48,69],[70,36],[92,60]]
  ];
  let locale, words, data, chapter=0, mission=0, unit=3;
  const total = campaigns.ja.chapters.flatMap(([,levels],i) => levels.map((_,j)=>[i,j]));
  const tag = value => {
    const [language,...parts] = String(value || '').toLowerCase().replaceAll('_','-').split('-');
    if (language==='zh') return !parts.includes('hans') && parts.some(p=>['hant','tw','hk','mo'].includes(p)) ? 'zh-Hant' : 'zh-Hans';
    if (language==='pt') return 'pt-BR';
    return Object.hasOwn(campaigns,language) ? language : null;
  };
  const params = new URLSearchParams(location.search);
  const localeKey='ashline-site-language';
  let favorite;
  try {favorite=localStorage.getItem(localeKey);} catch {}
  for (const [key,{base}] of Object.entries(campaigns)) {
    const option = new Option(base[0],key);
    option.lang=key; langMenu.add(option);
  }
  function highlight(button,on) {button.setAttribute('aria-pressed',String(on));}
  function tile(path, label, num, click) {
    const el=document.createElement('button');
    el.className='tile';
    const pic=new Image();
    pic.loading='lazy';pic.alt='';pic.src=path;
    el.append(pic);
    if(num){
      const tag=document.createElement('span');
      tag.className='mono';tag.textContent='CH. '+pad(num);
      el.append(tag);
    }
    const title=document.createElement('strong');
    title.textContent=label;
    title.dir='auto';
    el.append(title);
    el.addEventListener('click',click);
    return el;
  }
  function flash(el) {
    if (!reduce.matches && el.animate) el.animate([{opacity:.42,filter:'grayscale(1)'},{opacity:1,filter:'grayscale(0)'}],{duration:420});
  }
  function setMission(c,m,reset=false) {
    const changed=reset || c!==chapter;
    chapter=c; mission=m;
    const levels=data.chapters[c][1], route=routes[c];
    const ordinal=total.findIndex(([i,j])=>i===c && j===m);
    const [name,goal]=levels[m];
    text('#mission-id','MISSION  '+pad(c+1)+'–'+pad(m+1));
    text('#mission-name',name);
    text('#objective',goal);
    text('#number',pad(ordinal+1));
    const path=route.map(([x,y],j)=>(j?'L':'M')+x*7+' '+y*2.9);
    if (changed) {
      $('#landscape').src=zones(c);
      $('#route-path').setAttribute('d',path.join(' '));
      $('#points').replaceChildren(...levels.map(([name],index)=>{
        const button=document.createElement('button');
        button.className='point';
        button.title=name;
        button.setAttribute('aria-label',pad(index+1)+' · '+name);
        button.textContent=pad(index+1);
        button.style.left=route[index][0]+'%';button.style.top=route[index][1]+'%';
        button.addEventListener('click',()=>setMission(c,index));
        return button;
      }));
      all('#chapter-list button').forEach((b,i)=>highlight(b,c===i));
      if(!reset) flash($('#landscape'));
    }
    $('#trace').setAttribute('d',path.slice(0,m+1).join(' '));
    all('.point').forEach((b,i)=>highlight(b,i===m));
    if(!reset) flash($('.brief'));
  }
  function moveMission(step) {
    const i=total.findIndex(([c,m])=>chapter===c&&mission===m);
    setMission(...total[wrap(i+step,total.length)]);
  }
  function setUnit(i,reset=false) {
    unit=wrap(i,art.length);
    const [name,desc]=data.units[unit];
    $('#vehicle').src=unitImage(unit);
    $('#vehicle').alt=name;
    text('#unit-code','AC  /  '+pad(unit+1));
    text('#call-sign',classes[unit]);text('#unit-no',pad(unit+1));
    text('#unit-name',name);text('#unit-desc',desc);
    all('#unit-list button').forEach((btn,j)=>highlight(btn,unit===j));
    if (!reset) {
      const stripe=$('#hangar .scanline');
      stripe.replaceWith(stripe.cloneNode());
      flash($('#vehicle'));
    }
  }
  function render(lang) {
    locale=lang;
    data=campaigns[lang];
    words=Object.fromEntries(fields.map((k,i)=>[k,uiCopy[lang][i]]));
    const html=document.documentElement;
    html.lang=lang;html.dir=lang==='ar'?'rtl':'ltr';
    document.title='ASHLINE COMMAND | '+(lang==='ja'?'公式サイト':data.base[1]);
    $('meta[name=description]').content=data.base[3];
    langMenu.value=lang;langMenu.setAttribute('aria-label',data.base[10]);
    text('#language-name',data.base[0]);
    all('[data-t]').forEach(el=>el.textContent=words[el.dataset.t]);
    all('[data-base]').forEach(el=>el.textContent=data.base[el.dataset.base]);
    all('[data-a]').forEach(el=>el.setAttribute('aria-label',words[el.dataset.a]));
    $('#menu').setAttribute('aria-label',words.menu);
    audioButton.setAttribute('aria-label',words.sound);
    const shot=$('#shot');
    shot.src='../ashline/screens/'+lang+'.jpg';
    shot.alt=data.alt;
    $('#gallery').setAttribute('aria-label',data.alt);
    $('#document-lang').hidden=lang==='ja';
    $('#document-lang').textContent=data.base[11];
    all('[data-store]').forEach(a=>{
      const apple=a.dataset.store==='ios';
      a.setAttribute('aria-label',data.base[apple?5:6]);
      if(apple) a.href=lang==='ja'?'https://apps.apple.com/jp/app/ashline-command/id6825717745':'https://apps.apple.com/app/id6825717745';
    });
    $('#chapter-list').replaceChildren(...data.chapters.map(([name],i)=>tile(zones(i),name,i+1,()=>setMission(i,0))));
    $('#unit-list').replaceChildren(...data.units.map(([name],i)=>tile(unitImage(i),name,0,()=>setUnit(i))));
    setMission(chapter,mission,true);
    setUnit(unit,true);
    all('.spot').forEach(b=>b.setAttribute('aria-label',data.units[Number(b.dataset.spot)][0]));
  }
  langMenu.addEventListener('change',()=>{
    const value=langMenu.value;
    render(value);
    try {localStorage.setItem(localeKey,value);} catch {}
    const url=new URL(location.href);
    url.searchParams.set('lang',value);
    try {history.replaceState(null,'',url);} catch {}
  });
  // Display the same destination as a scannable link for desktop players.
  all('.stores a').forEach(link=>{
    const copy=link.cloneNode(true);
    const qr=new Image();
    qr.alt='';qr.loading='lazy';qr.width=160;qr.height=160;
    qr.src='art/'+link.dataset.store+'.png';
    const name=document.createElement('span');
    name.append(...copy.childNodes);
    copy.append(qr,name);
    $('.store-grid').append(copy);
  });
  const start=[params.get('lang'),favorite,...(navigator.languages||[]),navigator.language].map(tag).find(Boolean)||'en';
  render(start);
  all('[data-action]').forEach(btn=>btn.addEventListener('click',()=>moveMission(btn.dataset.action==='prev'?-1:1)));
  all('[data-unit]').forEach(btn=>btn.addEventListener('click',()=>setUnit(unit+Number(btn.dataset.unit))));
  function steps(section,surface,move){
    let down;
    $(surface).addEventListener('touchstart',e=>{down=e.touches.length===1?e.touches[0]:null;},{passive:true});
    $(surface).addEventListener('touchend',e=>{
      if(!down || e.touches.length)return;
      const x=down.clientX-e.changedTouches[0].clientX,y=down.clientY-e.changedTouches[0].clientY;
      down=null;
      if(Math.abs(x)>50 && Math.abs(x)>Math.abs(y)*1.5){move(Math.sign(x));chirp(470);}
    },{passive:true});
    $(section).addEventListener('keydown',e=>{
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const wasPoint=e.target.classList.contains('point');
      const tab=e.target.closest('.tile');
      const direction=e.key==='ArrowRight'?1:-1;
      if(tab){
        const tiles=[...tab.parentNode.children];
        const next=tiles[wrap(tiles.indexOf(tab)+direction,tiles.length)];
        next.focus({preventScroll:true});next.click();
      }else{
        move(direction);
        if(wasPoint) $('#points [aria-pressed=true]').focus({preventScroll:true});
        chirp(510);
      }
    });
  }
  steps('#units','#hangar',n=>setUnit(unit+n));
  steps('#map','#route',moveMission);
  // Scan the key art and unlock the link to the last operation.
  const found=new Set();
  function updateScan(index) {
    all('.spot').forEach(btn=>{
      const no=Number(btn.dataset.spot);
      btn.classList.toggle('found',found.has(no)&&no!==index);
      highlight(btn,no===index);
    });
    $('#scanned').hidden=index==null;
    if(index==null) {
      text('#signal-name',words.scan);text('#signal-desc',words.target);
    }else{
      $('#scanned').src=unitImage(index);
      text('#signal-name',data.units[index][0]);
      text('#signal-desc',data.units[index][1]);
      flash($('#scanned'));
    }
    text('#scan-count','SCAN  '+pad(found.size)+' / 03');
    $('#bonus').hidden=found.size!==3;
  }
  all('.spot').forEach(btn=>btn.addEventListener('click',()=>{
    const i=Number(btn.dataset.spot);found.add(i);updateScan(i);
    chirp(680+i*55,.17);
    if(found.size===3) $('#bonus').scrollIntoView({block:'nearest'});
  }));
  $('#bonus').addEventListener('click',()=>{
    $('#scanner').close();
    $('#echo').src='art/echo.webp';
    text('#echo-text',data.chapters[5][1][4][0]);
    $('#intercept').showModal();
    chirp(99,1.4);
  });
  $('#last-stage').addEventListener('click',()=>{
    $('#intercept').close();setMission(5,4);location.hash='map';
    $('#map').scrollIntoView({block:'start'});
    $('#points [aria-pressed=true]').focus({preventScroll:true});
  });
  const clip=$('video');
  all('[data-open]').forEach(el=>el.addEventListener('click',e=>{
    if(!('showModal' in document.createElement('dialog')))return;
    e.preventDefault();
    const id=el.dataset.open;
    if(id==='scanner')updateScan();
    if(id==='gallery'){
      $('#full-shot').src=$('#shot').src;$('#full-shot').alt=data.alt;
      $('#zoom').classList.remove('zoomed');
    }
    const modal=$('#'+id);
    modal.showModal();modal.scrollTop=0;
    if(id==='cinema') clip.play().catch(()=>{});
  }));
  $('#full-shot').addEventListener('click',()=>$('#zoom').classList.toggle('zoomed'));
  all('dialog').forEach(modal=>{
    modal.querySelector('.x').addEventListener('click',()=>modal.close());
    modal.addEventListener('click',event=>{
      const r=modal.getBoundingClientRect();
      if(event.target===modal && (event.clientX<r.x || event.clientX>r.right || event.clientY<r.y || event.clientY>r.bottom)) modal.close();
    });
  });
  $('#cinema').addEventListener('close',()=>{clip.pause();clip.currentTime=0;});
  const menu=$('#menu'), bar=$('#bar');
  function toggle(open) {
    menu.setAttribute('aria-expanded',String(open));bar.classList.toggle('open',open);
  }
  menu.addEventListener('click',()=>toggle(!bar.classList.contains('open')));
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) toggle(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){toggle(false);menu.focus();}});
  document.addEventListener('focusin',e=>{if(!bar.contains(e.target))toggle(false);});
  $('#copy').addEventListener('click',async()=>{
    const link='https://ochamecompany.github.io/ashline-command/?lang='+encodeURIComponent(locale);
    try{await navigator.clipboard.writeText(link);text('#copy span',words.copied);}
    catch{window.prompt(words.share,link);}
    setTimeout(()=>text('#copy span',words.share),2300);
  });
  // A quiet, synthesized signal bed. Nothing plays before the visitor opts in.
  let ctx,master,enabled=false;
  function createEngine() {
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
    [48.9,73.42,98.1,147.1,195.8].forEach((freq,i)=>{
      const osc=ctx.createOscillator(),g=ctx.createGain(),lfo=ctx.createOscillator(),mod=ctx.createGain();
      osc.frequency.value=freq;g.gain.value=.045/(1+i*.8);mod.gain.value=g.gain.value*.7;
      lfo.frequency.value=.058+i*.021;lfo.connect(mod).connect(g.gain);
      osc.connect(g).connect(master);osc.start();lfo.start();
    });
  }
  function chirp(hz,duration=.075) {
    if(!enabled||ctx.state!=='running')return;
    const now=ctx.currentTime;
    const t=ctx.createOscillator(),g=ctx.createGain();
    t.type='sine'; t.frequency.value=hz;t.frequency.exponentialRampToValueAtTime(hz*1.25,now+duration);
    g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.045,now+.006);
    g.gain.exponentialRampToValueAtTime(.0001,now+duration);
    t.connect(g).connect(master);t.start();t.stop(now+duration+.01);
  }
  audioButton.addEventListener('click',async()=>{
    if(!ctx)createEngine();
    if(!enabled)await ctx.resume();
    enabled=!enabled;highlight(audioButton,enabled);
    text('#sound b',enabled?'ON':'OFF');
    master.gain.setTargetAtTime(enabled ? .75 : 0,ctx.currentTime,.11);
    if(enabled)chirp(440,.3);
    else setTimeout(()=>{if(!enabled)ctx.suspend();},650);
  });
  if(!window.AudioContext&&!window.webkitAudioContext){audioButton.hidden=true;$('.divider').hidden=true;}
  document.addEventListener('click',e=>{if(e.target.closest('a,button:not(.spot)')&&!e.target.closest('#sound'))chirp(525);});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {if(ctx)ctx.suspend();clip.pause();}
    else if(enabled)ctx.resume();
    animate();
  });
  // Scroll feedback, independent of scroll speed and direction.
  const links=all('nav a');
  const sections=links.map(l=>$(l.hash));
  let raf=0;
  function scrollUI(){
    const maxY=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const progress=Math.min(1,Math.max(0,scrollY/maxY));
    let active=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.36)active=i;});
    if(progress>=.997) active=sections.length-1;
    links.forEach((l,i)=>{
      l.classList.toggle('current',active===i);
      if(active===i)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');
    });
    $('#progress').style.transform='scaleX('+progress+')';
    bar.classList.toggle('solid',scrollY>22);
    raf=0;
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(scrollUI);}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  scrollUI();
  if('IntersectionObserver' in window) {
    const show=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('visible');show.unobserve(e.target);}
    }),{threshold:.08});
    document.body.classList.add('enhanced');
    all('.reveal').forEach(el=>show.observe(el));
  }
  // Wind and sparks use a single canvas, throttled on smaller displays.
  const canvas=$('#ash'),pen=canvas.getContext('2d');
  const sky=$('.sky');
  let w,h,dust=[],hover=0,loop=0,previous=0,inView=true;
  function particle(initial) {
    return {x:Math.random()*w,y:initial?Math.random()*h:h+2,
      r:Math.random()**2*1.45+.4,s:12+Math.random()*49,
      offset:Math.random()*6.28,glow:Math.random()>.24};
  }
  function size() {
    w=cover.clientWidth;h=cover.clientHeight;
    const scale=Math.min(devicePixelRatio||1,1.6);
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    pen.setTransform(scale,0,0,scale,0,0);
    dust=Array.from({length:Math.min(120,Math.round(w*h/10500))},()=>particle(true));
  }
  function frame(now) {
    loop=requestAnimationFrame(frame);
    if(now-previous<(w<700?39:30))return;
    const delta=Math.min(.09,(now-previous)*.001);previous=now;
    pen.clearRect(0,0,w,h);
    for(let i=0;i<dust.length;i++){
      const a=dust[i];a.y-=delta*a.s;
      a.x+=delta*(a.s*(.4+hover)+Math.sin(now/1100+a.offset)*20);
      if(a.y<0||a.x>w+10){dust[i]=particle(false);continue;}
      pen.globalAlpha=Math.min(1,a.y/h*1.3)*(.51+Math.sin(a.offset+now*.002)*.36);
      pen.strokeStyle=a.glow?'#ff843c':'#ded6c5';
      pen.shadowColor='#ff5815';pen.shadowBlur=a.glow && a.r>1?6:0;
      pen.lineWidth=a.r;pen.beginPath();pen.moveTo(a.x,a.y);pen.lineTo(a.x+a.r*1.7,a.y-a.r*1.1);pen.stroke();
    }
  }
  function animate() {
    if(loop)cancelAnimationFrame(loop);loop=0;
    if(inView&&!document.hidden&&!reduce.matches&&pen){size();loop=requestAnimationFrame(frame);}
  }
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;animate();}).observe(cover);
  cover.addEventListener('pointermove',e=>{
    if(reduce.matches || e.pointerType!=='mouse' || w<701) return;
    hover=(e.clientX/w-.5)*.55;
    sky.style.setProperty('--mx',(-hover*32)+'px');
    sky.style.setProperty('--my',((.5-e.clientY/h)*11)+'px');
  },{passive:true});
  cover.addEventListener('pointerleave',()=>{hover=0;sky.style.removeProperty('--mx');sky.style.removeProperty('--my');});
  addEventListener('resize',animate);
  reduce.addEventListener('change',animate);
  animate();
})();

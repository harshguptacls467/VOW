'use strict';
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const mobile=matchMedia('(max-width:680px)').matches;
 const gs=window.gsap, st=window.ScrollTrigger;
 const motion=!!(gs&&st&&!reduced);
 const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
 const nav=document.getElementById('nav');
 let lenis=null;
 if(motion)gs.registerPlugin(st);
 if(window.Lenis&&!reduced){
   lenis=new Lenis({autoRaf:false,lerp:.078,smoothWheel:true,syncTouch:false,wheelMultiplier:.79,anchors:false});
   if(motion){lenis.on('scroll',st.update);gs.ticker.add(t=>lenis.raf(t*1000));gs.ticker.lagSmoothing(0)}
   else {const loop=t=>{lenis.raf(t);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
 }

 const music=document.querySelector('#music'),track=document.querySelector('#flute');
 track.volume=.45;
 function reflect(){
   const on=!track.paused;
   music.setAttribute('aria-pressed',String(on));
   music.setAttribute('aria-label',(on?'Pause':'Play')+' Jashn-E-Bahaaraa instrumental');
   music.querySelector('span').textContent=on?'Sound on':'Sound off';
 }
 let opted=false;
 function play(){track.play().catch(()=>{reflect();music.querySelector('span').textContent='Retry audio'})}
 music.onclick=()=>{opted=true;if(track.paused)play();else track.pause()};
 track.onplay=track.onpause=reflect;
 document.querySelector('.hero-cta').addEventListener('click',()=>{if(!opted){opted=true;play()}});
 const main=document.querySelector('main');
 const clips=[...document.querySelectorAll('[data-scene]')].map(section=>({section,video:section.querySelector('video'),target:0,active:false,attached:false,lastSeek:0}));
 let dirty=true;
 function seek(c,now,force=false){
   const v=c.video;
   if(!c.active||!c.attached||v.readyState<1||!Number.isFinite(v.duration)||v.seeking||(!force&&now-c.lastSeek<30))return;
   const time=c.target*Math.max(.01,v.duration-.07);
   if(Math.abs(v.currentTime-time)>.037){c.lastSeek=now;try{v.currentTime=time}catch{}}
 }
 for(const c of clips){
   const v=c.video;
   v.addEventListener('loadedmetadata',()=>seek(c,performance.now(),true));
   v.addEventListener('loadeddata',()=>{if(c.attached){v.classList.add('ready');seek(c,performance.now(),true)}});
   v.addEventListener('seeked',()=>{if(c.attached&&v.readyState>=2)v.classList.add('ready')});
   v.addEventListener('error',()=>v.classList.remove('ready'));
 }
 function attach(c){
  if(c.attached||reduced)return;
  c.attached=true;c.section.querySelector('img').loading='eager';c.video.preload='metadata';
  c.video.src='assets/'+(mobile?'video-mobile/':'video/')+c.section.dataset.scene+'.mp4';
  c.video.load();
 }
 function detach(c){
  c.attached=false;c.active=false;c.video.classList.remove('ready');c.video.pause();c.video.removeAttribute('src');c.video.preload='none';c.video.load();
 }

 if(motion){
   const stage=document.createElement('div');
   stage.className='stage';
   const hero=document.querySelector('.hero'),invite=document.querySelector('.invitation');
   const finale=clips[7].section;
   const celebration=document.querySelector('#celebrations');
   const intro=celebration.querySelector('.celebrations-intro');
   const finalText=finale.querySelector('.finale-copy');
   finalText.append(intro.querySelector('.event-jump'),intro.querySelector('.schedule-note'));
   finalText.id='celebrations';
   const runway=celebration.querySelector('.runway');
   const layers=[hero,...clips.map(c=>c.section),runway,invite];
   stage.append(...layers,hero.querySelector('.petals'));
   main.replaceChildren(stage);
   main.classList.add('film');
   layers.forEach((el,i)=>{el.classList.add('shot');el.style.zIndex=i;el.inert=true});
   const gallery=runway.firstElementChild;
   const events=[...gallery.querySelectorAll('.event')],links=[...gallery.querySelectorAll('.chooser a')];
   const scenery=gallery.querySelector('.scenery');
   const views=events.map((event,i)=>{
     const image=event.querySelector('img'),back=document.createElement('div');
     back.className='backdrop';back.dataset.art=image.getAttribute('src');
     scenery.append(back);
     const figure=event.querySelector('figure');
     const legend=document.createElement('figcaption');
     legend.innerHTML='<span>JAIPUR &nbsp; / &nbsp; INDIA</span><b>✳</b><span>FEB '+(12+i)+' &nbsp; 2027</span>';
     figure.append(legend);
     return {image,back,figure,content:event.querySelector('.event-content')};
   });
   const paint=()=>views.forEach(({image})=>image.loading='eager');
     runway.classList.add('pinned');
     runway.dataset.theme='dark';
     events.forEach(e=>e.dataset.theme='dark');
     const marks=[1.1,3.1,5.1];
     let active=-1;
     function select(n){
       if(n===active)return;
       active=n;
       events.forEach((event,i)=>{
         event.setAttribute('aria-hidden',String(i!==n));
         if(i===n)links[i].setAttribute('aria-current','true');else links[i].removeAttribute('aria-current');
       });
     }
     const tl=gs.timeline({paused:true,defaults:{ease:'power2.inOut'}});
     views.forEach(({figure,content,back,image},i)=>{
       const t=2*i,sign=i===1?-1:1;
       gs.set(figure,{zIndex:6+i});
       tl.fromTo(figure,{autoAlpha:0,yPercent:()=>innerWidth<=800||innerHeight>=innerWidth?24:145,xPercent:()=>sign*(innerWidth<=800||innerHeight>=innerWidth?155:32),rotation:sign*19,rotationX:18,scale:.73},
          {autoAlpha:1,yPercent:0,xPercent:0,rotation:sign*3.5,rotationX:0,scale:1,duration:1,ease:'power3.out'},t)
         .fromTo(content,{autoAlpha:0,yPercent:-50,y:32},{autoAlpha:1,yPercent:-50,y:0,duration:.5,ease:'power2.out'},t+.32)
         .fromTo(figure,{rotateY:sign*6},{rotateY:0,duration:2,ease:'none'},t);
       if(i)tl.fromTo(back,{opacity:0},{opacity:1,duration:.85},t);
       if(i<2){
         tl.to(content,{autoAlpha:0,y:-28,duration:.39},t+1.93)
           .to(figure,{scale:.88,xPercent:-sign*9,rotation:-sign*8,yPercent:-6,duration:.72},t+1.94)
           .to(figure,{xPercent:-sign*17,yPercent:-84,rotation:-sign*22,autoAlpha:0,duration:.65},t+2.57);
       }
     });
     tl.eventCallback('onUpdate',()=>select(tl.time()<2.32?0:tl.time()<4.32?1:2));
     select(0);
   const copy=layers.map(el=>el.querySelector('.hero-title,.entrance-heading,.letter-content,.portrait-copy,.scene-copy,.finale-copy,.invitation-content'));
   const art=layers.map(el=>el.querySelector('.hero-art,.film-frame,.letter-art,.scenery,.invitation-art'));
   const total=13.6;
   // Give the letter extra travel without changing the other chapter cues.
   const distanceAt=p=>p+clamp((p-1.46)/1.00)*.64;
   const timeAt=d=>d<1.46?d:d<3.10?1.46+(d-1.46)/1.64:d-.64;
   const stops={home:0,story:1.21,letter:2.35,celebrations:8.3,mehndi:9.65,sangeet:10.77,wedding:11.94,invitation:total};
   const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
   const span=()=>Math.max(1,main.offsetHeight-stage.offsetHeight);
   const curtain=document.createElement('div');
   curtain.className='curtain';curtain.textContent='A & M';curtain.setAttribute('aria-hidden','true');document.body.append(curtain);
   let crossing;
   function jump(id,instant=false){
     if(!(id in stops))return;
     const y=span()*distanceAt(stops[id])/distanceAt(total);
     crossing?.kill();
     const distance=Math.abs(y-scrollY);
     if(!instant&&distance>innerHeight*4.2){
       crossing=gs.timeline().set(curtain,{visibility:'visible'})
        .fromTo(curtain,{clipPath:'ellipse(0% 0% at 50% 100%)'},{clipPath:'ellipse(125% 132% at 50% 100%)',duration:.46,ease:'power2.inOut'})
        .call(()=>{if(lenis)lenis.scrollTo(y,{immediate:true});else scrollTo(0,y);draw(performance.now())})
        .to(curtain,{clipPath:'ellipse(0% 0% at 50% 0%)',duration:.52,delay:.12,ease:'power2.inOut'})
        .set(curtain,{visibility:'hidden'});
       return;
     }
     curtain.style.visibility='hidden';
     if(lenis)lenis.scrollTo(y,{immediate:instant,duration:1.5});
     else scrollTo({top:y,behavior:instant?'instant':'smooth'});
   }
   document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{
     const id=a.hash.slice(1);if(id in stops){e.preventDefault();jump(id)}
   });
   if(location.hash)requestAnimationFrame(()=>jump(location.hash.slice(1),true));
   // All scenes occupy the same viewport. Only the incoming layer is masked.
   function mask(i,q){
     const r=1-q;
     if(i===1||i===7||i===10)return 'ellipse('+q*83+'% '+q*110+'% at 50% 55%)';
     if(i===4||i===5){
       const x=i===4?r*112-12:q*112;
       return i===4?'polygon('+x+'% 0,100% 0,100% 100% '+', '+(x+12)+'% 100%)':
         'polygon(0 0,'+x+'% 0,'+(x-12)+'% 100%,0 100%)';
     }
     if(i===6)return 'inset(0 '+r*50+'% 0 '+r*50+'% round '+r*48+'%)';
     if(i===9)return 'inset('+r*100+'% '+r*29+'% 0 round '+r*46+'% '+r*46+'% 0 0)';
     return 'inset('+r*100+'% '+r*34+'% 0 round '+r*46+'% '+r*46+'% 0 0)';
   }
   let last=-1,painted=false,focused=-1;
   const bell=document.querySelector('.hero-ornament');
   const endParts=[...invite.querySelectorAll('.invitation-content > *')];
   const starts=[0,1,2,3,4,5,6,7,8,9,13];
   // First fill the viewport with the closed envelope. Only then open it.
   let reveal=0,previousTick=0;
   const sheet=clips[1],ink=sheet.section.querySelector('.letter-content');
   function renderLetter(p,now){
     const dt=Math.min(.06,(now-previousTick)/1000);
     previousTick=now;
     if(p<1.46 || p>=3){reveal=p>=3?1:0;return}
     const full=p>=1.76;
     // Keep the current frame still during the reverse wipe.
     if(full && reveal<1){
       const goal=smooth((p-1.76)/.57);
       reveal=Math.min(1,reveal+dt*(.30+1.65*Math.max(0,goal-reveal)));
     }
     sheet.target=clamp(reveal/.82);
     if(reveal===1 && letter.style.getPropertyValue("--words")==="1")return;
     const paper=smooth((reveal-.55)/.32);
     const names=smooth((reveal-.69)/.28);
     const words=smooth((reveal-.747)/.253);
     letter.style.setProperty('--paper',paper);
     letter.style.setProperty('--names',names);
     letter.style.setProperty('--words',words);
     ink.inert=words<.45;
   }
   const letter=clips[1].section;
   let travel=span();
   new ResizeObserver(()=>{travel=span();dirty=true}).observe(main);
   window.addEventListener('resize',()=>{travel=span();dirty=true});
   function draw(now){
     const p=timeAt(clamp(scrollY/travel)*distanceAt(total));
     if(last!==p||dirty){
       dirty=false;last=p;
       letter.style.opacity=p>1.46?1:0;
       letter.classList.toggle('opening',p>=1.76 || reveal>0);
       let k=starts.findLastIndex(x=>x<=p);
       let q=k===10?0:smooth((p-starts[k+1]+.54)/.54);
       const focus=q>.54?k+1:k;
       if(focus!==focused){
         focused=focus;
         layers.forEach((el,i)=>el.inert=i!==focus);
         nav.classList.toggle('is-light',focus===2||focus===3);
       }
       if(!painted&&p>7.25){paint();painted=true}
       layers.forEach((el,i)=>{
         const incoming=i===k+1&&q>0;
         if(i!==k&&!incoming){if(!el.hidden)el.hidden=true;return}
         el.hidden=false;
         el.style.clipPath=incoming&&i!==8&&i!==2?mask(i,q):'none';
         const edge=132*smooth((p-1.46)/.29);
         const iris=i===2&&p<1.75?'linear-gradient(165deg,#000 '+(edge-32)+'%,transparent '+edge+'%)':incoming&&i===8?'radial-gradient(ellipse at 50% 50%,black '+(q*130-29)+'%,transparent '+q*130+'%)':'none';
         el.style.maskImage=iris;
         const away=incoming?0:q;
         const enter=incoming?q:1;
         if(art[i]&&i!==2){
           const zoom=i===0?.22:i===7?.35:.085;
           art[i].style.transform='scale('+(1+zoom*away+.08*(1-enter))+')';
         }
         if(i===2){
           el.style.setProperty('--letter-out',1-smooth(away/.55));
         }else if(copy[i]&&i!==10){
           const a=smooth((enter-.48)/.52)*(1-smooth(away/.55));
           copy[i].style.opacity=a;
           copy[i].style.transform='translateY('+((1-enter)*54-away*55)+'px)';
           if(i===0)bell.style.opacity=hero.querySelector('.hero-bottom').style.opacity=a;
         }
       });
       tl.time(clamp((p-8.57)/3.98)*tl.duration());
       if(p>=12.46)endParts.forEach((el,i)=>{
         const a=smooth((p-12.74-i*.044)/.38);
         el.style.opacity=a;el.style.transform='translateY('+((1-a)*34)+'px)';
       });
       clips.forEach((c,n)=>{
         const i=n+1;
         c.active=k===i||k+1===i&&q>0;
         if(p>i-1.05&&p<i+1.2){
           attach(c);if(i!==2)c.target=clamp((p-i+.22)/.94);
           if(c.active)c.video.preload='auto';
         }else if(c.attached)detach(c);
       });
     }
     renderLetter(p,now);
     for(const c of clips)seek(c,now);
   }
   draw(performance.now());
   gs.ticker.add(()=>draw(performance.now()));
   gs.from('.hero-title > *',{opacity:0,y:22,duration:1,stagger:.11,ease:'power2.out'});
   gs.to('.seal',{rotation:7,y:-4,repeat:-1,yoyo:true,duration:2,ease:'sine.inOut'});

 }else{
   document.querySelectorAll('.cinema').forEach(el=>el.style.height='auto');
   nav.style.background='#102b21';
 }
 if(!reduced){
  for(const petals of document.querySelectorAll('.petals,.confetti')){
  for(let i=0;i<12;i++){const p=document.createElement('i');p.style.setProperty('--x',((i*37+11)%100)+'%');p.style.setProperty('--delay',(-i*1.57)+'s');p.style.setProperty('--duration',(12+i%6)+'s');petals.append(p)}
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>entries.forEach(e=>petals.style.display=e.isIntersecting?'':'none')).observe(petals.parentElement);
  }
 }
 const open=document.getElementById('open-letter'),close=document.getElementById('close-letter'),message=document.getElementById('letter-message');
 function letter(show){
   open.setAttribute('aria-expanded',String(show));open.hidden=show;
   if(show){message.hidden=false;if(motion)gs.fromTo(message,{y:12,opacity:0},{y:0,opacity:1,duration:.5,ease:'power2.out'});close.focus({preventScroll:true})}
   else {message.hidden=true;open.hidden=false;open.focus({preventScroll:true})}
   dirty=true;
 }
 open.addEventListener('click',()=>letter(true));close.addEventListener('click',()=>letter(false));
 // Fallback images preserve an attractive experience if a device cannot play a clip.
 document.querySelectorAll('[data-fallback]').forEach(img=>{const fallback=()=>{if(img.getAttribute('src')!==img.dataset.fallback)img.src=img.dataset.fallback};img.addEventListener('error',fallback);if(img.complete&&!img.naturalWidth)fallback()});
 document.getElementById('calendar').addEventListener('click',()=>{
  const content=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Vow//Wedding Invitation//EN','BEGIN:VEVENT','UID:vow-demo-20270214@local','DTSTAMP:20261226T000000Z','DTSTART:20270214T113000Z','DTEND:20270214T143000Z','SUMMARY:Aarav and Meera - Wedding (sample)','LOCATION:The Ivory Courtyard\\, Jaipur\\, India','DESCRIPTION:Concept invitation. Sample wedding details; please confirm before attending.','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const url=URL.createObjectURL(new Blob([content],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='Aarav-Meera-Wedding.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 addEventListener('resize',()=>{dirty=true;},{passive:true});
 if(document.fonts)document.fonts.ready.then(()=>{dirty=true;});
})();

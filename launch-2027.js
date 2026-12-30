// The countdown is a presentation layer on a public static site, not access control.
(()=>{
 const panel=document.getElementById('launch');
 const root=document.documentElement;
 const ownerKey='shine.preview.2027';
 const fingerprint='167c4028e080ded3ededd772baa837ddd7a002e0e721321c8c17434887b19f53';
 const title=document.title;
 // Let the owner check the public countdown without changing the saved preview.
 const publicView=new URLSearchParams(location.search).get('view')==='public';
 const incoming=!publicView&&location.hash.match(/^#preview=([a-f0-9]{64})$/);
 if(incoming)history.replaceState(history.state,'',location.pathname+location.search);
 const read=()=>{try{return localStorage.getItem(ownerKey)}catch{return null}};
 const clear=()=>{try{localStorage.removeItem(ownerKey)}catch{}};
 const expires=()=>new Date(2027,0,1,0,0,0,0).getTime();
 let active=true,timeout,owner=false,zone='';
 const output=[...panel.querySelectorAll('[data-unit]')];
 const message=panel.querySelector('#dawn-message');
 // Keep the welcome independent of the countdown and owner preview.
 // A page token stays in this tab only. It never contains a URL, query or preview key.
 const visitKey='shine.lastPage.v1';
 const pageToken=Math.random().toString(36).slice(2);
 const lastPage=()=>{try{return sessionStorage.getItem(visitKey)}catch{return null}};
 const navType=performance.getEntriesByType?.('navigation')?.[0]?.type;
 function arriving(){
  // Reloading and traversing within the site continue the current visit.
  if(navType==='reload')return false;
  if(navType==='back_forward'){
   const activation=window.navigation?.activation;
   if(activation)return !activation.from;
   return !lastPage();
  }
  if(document.referrer){
   try{return new URL(document.referrer).origin!==location.origin}catch{}
  }
  return !window.navigation?.activation?.from;
 }
 let pending=arriving(),ready=false;
 window.addEventListener('pagehide',()=>{
  try{sessionStorage.setItem(visitKey,pageToken)}catch{}
 });
 function welcome(){
  ready=true;
  if(!pending||document.hidden)return;
  pending=false;
  if(!matchMedia('screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)').matches)return;
  try{
   const prefs=JSON.parse(localStorage.getItem('shine.reading.v1'));
   if(prefs?.still || prefs?.contrast)return;
  }catch{}
  const greeting=document.createElement('div');
  greeting.className='shine-welcome';
  greeting.setAttribute('aria-hidden','true');
  greeting.hidden=true; // Invisible unless the matching animation CSS is available.
  const label=document.createElement('small');
  label.textContent='Welcome to';
  const seal=document.createElement('span');
  seal.className='welcome-seal';
  const logo=new Image();
  logo.alt='';
  logo.fetchPriority='high';
  logo.src='/d5870638c6efe12b2721dfed64f79392.jpg';
  logo.onerror=()=>seal.remove();
  seal.append(logo);
  greeting.append(seal,label,'Shine Ministry');
  (root.classList.contains("waiting") ? panel : document.body).appendChild(greeting);
  const events=['pointerdown','keydown','wheel','touchstart','pagehide'];
  function dismiss(event){
   clearTimeout(timer);
   for(const event of events)window.removeEventListener(event,dismiss,true);
   greeting.remove();
   if(event?.type!=='pagehide')document.dispatchEvent(new Event('shine-welcome-end'));
  }
  const timer=setTimeout(dismiss,2000);
  for(const event of events)window.addEventListener(event,dismiss,{capture:true,passive:true});
  greeting.addEventListener('animationend',event=>{
   if(event.target===greeting)dismiss();
  });
 }
 document.addEventListener('visibilitychange',()=>{if(ready&&pending)welcome()});
 window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  // The same document was the last one to leave this origin when returning
  // from outside. A different token means another ministry page was just open.
  const last=lastPage();
  pending=last ? last===pageToken : !window.navigation?.activation?.from;
  if(ready)welcome();
 });
 function openSite(){
  if(!active)return;
  active=false;
  clearTimeout(timeout);
  document.title=title;
  panel.remove();
  root.classList.remove('waiting');
  document.dispatchEvent(new Event('shine-open'));
  welcome();
  const skin=document.createElement('link');
  skin.rel='stylesheet';skin.href='/seasons.css?v=28';document.head.append(skin);
  const seasons=document.createElement('script');
  seasons.src='/seasons.js?v=28';document.head.append(seasons);
  for(const src of ['/ministry.js?v=23','/visitor.js?v=27']){
   const s=document.createElement('script');s.async=false;s.src=src;document.head.append(s);
  }
  if(location.hash){
   try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()}catch{}
  }
 }
 // The public film is available before launch, independently of owner preview.
 let presenting=false;
 function prepareFilm(){
  const section=document.createElement('section');
  section.id='launch-film';
  section.innerHTML=`
   <p>Shine Ministry presents</p>
   <h2>Our journey to a new home</h2>
   <video controls playsinline muted preload="none" aria-label="Shine Ministry website trailer, silent with on-screen text"></video>
   <details><summary>Read the trailer · 44 seconds</summary>
   <p>Our original homepage gives way to the renovated Shine Ministry website. Choose a date for Daily Mass Readings. Visit the Prayer Room, pray the Rosary or a novena, light a candle and send intentions to the Prayer Wall.</p>
   <p>Find family prayers, the liturgical calendar and Saint of the Day. Explore ShineMusic, Shine Voice TV and Marian meetings. Adjust text size, contrast and motion, search the site and follow Catholic news.</p>
   <p>Thank you for watching our trailer. We look forward to welcoming you.</p></details>`;
  panel.querySelector('.dawn-bottom').before(section);
  const jump=document.createElement('button');
  jump.textContent='Watch trailer ↓';
  panel.querySelector('.dawn-actions').append(jump);
  const film=section.querySelector('video');
  if(location.hash==='#launch-film')requestAnimationFrame(()=>section.scrollIntoView({block:'center'}));
  const phone=matchMedia('(max-width: 760px) and (orientation: portrait)');
  function choose(){
   if(!film.paused||film.currentTime>0||presenting)return;
   const version=phone.matches?'portrait':'wide';
   film.src='/launch-'+version+'.mp4';
   film.poster='/launch-'+version+'.jpg';
  }
  choose();
  phone.addEventListener?.('change',choose);
  jump.onclick=()=>{film.scrollIntoView({block:'center'});film.focus({preventScroll:true});film.play().catch(()=>{})};
  const finale=document.createElement('dialog');
  finale.id='launch-finale';
  finale.setAttribute('aria-label','Shine Ministry launch trailer');
  finale.innerHTML=`<button class="enter-now">Skip to website →</button>
    <div class="film-finish" hidden>
    <img alt="" src="/d5870638c6efe12b2721dfed64f79392.jpg">
    <h2>Thank you for watching our trailer.</h2>
    <p>You can now visit our newly renovated Shine Ministry website.</p>
    <button>Enter Shine Ministry →</button> <button>Watch again</button></div>`;
  panel.append(finale);
  const [skip,enter,replay]=finale.querySelectorAll('button'),end=finale.querySelector('.film-finish');
  function visit(){
   film.pause();finale.close();pending=false;openSite();
   if(!location.hash||location.hash==='#launch-film'){
    window.scrollTo({top:0,behavior:'instant'});
    document.querySelector('main')?.focus({preventScroll:true});
   }
  }
  function finish(){
   film.pause();
   film.hidden=skip.hidden=true;
   end.hidden=false;
   enter.focus();
  }
  function play(){
   end.hidden=true;
   film.hidden=skip.hidden=false;
   skip.focus();
   film.currentTime=0;
   film.play().catch(()=>{if(film.error)visit()});
  }
  skip.onclick=enter.onclick=visit;
  replay.onclick=play;
  finale.oncancel=e=>{e.preventDefault();visit()};
  film.onended=()=>{if(presenting)finish()};
  film.onerror=()=>{if(presenting)visit()};
  return ()=>{
   if(film.error||!finale.showModal){openSite();return}
   presenting=true;
   pending=false;
   document.title='Welcome to Shine Ministry';
   film.pause();
   finale.prepend(film);
   finale.showModal();
   let still=matchMedia('(prefers-reduced-motion: reduce)').matches;
   try{still ||= JSON.parse(localStorage.getItem('shine.reading.v1'))?.still}catch{}
   if(still){finish();end.querySelector('h2').textContent='Welcome to Shine Ministry';return}
   for(let i=0;i<60;i++){
    const spark=document.createElement('i');
    spark.setAttribute('aria-hidden','true');
    spark.textContent='✦';
    spark.style.cssText='left:'+Math.random()*98+'%;top:'+Math.random()*96+'%;animation-delay:'+Math.random()*.55+'s';
    finale.append(spark);
   }
   play();
  };
 }
 let premiere;
 function update(){
  if(!active||presenting)return;
  clearTimeout(timeout);
  const remaining=expires()-Date.now();
  if(remaining<=0){
   output.forEach(el=>el.textContent='00');
   clear();
   try{if(premiere)premiere();else openSite()}catch{openSite()}
   return;
  }
  if(!active)return;
  const seconds=Math.ceil(remaining/1000);
  [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].forEach((value,i)=>{
   const next=String(value).padStart(2,'0');
   if(output[i].textContent!==next)output[i].textContent=next;
  });
  const currentZone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  if(currentZone&&zone!==currentZone){
   zone=currentZone;
   panel.querySelector('#dawn-zone').textContent='Your local time · '+zone.replaceAll('_',' ');
  }
  timeout=setTimeout(update,(remaining-1)%1000+1);
 }
 async function isPreview(key){
  if(!key||!/^[a-f0-9]{64}$/.test(key))return false;
  try{
   const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
   return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')===fingerprint;
  }catch{return false}
 }
 async function start(){
  if(Date.now()>=expires()){clear();openSite();return}
  const saved=publicView?null:read();
  if(incoming&&await isPreview(incoming[1])){
   try{localStorage.setItem(ownerKey,incoming[1])}catch{}
   owner=true;
  }else if(saved&&await isPreview(saved)){owner=true}
  if(owner){openSite();return}
  if(incoming)message.textContent='This preview link could not be verified.';
  document.title='New Year launch | Shine Catholic Media Ministry';
  welcome();
  try{premiere=prepareFilm()}catch{}
  const copy=panel.querySelector('#dawn-copy');
  copy.hidden=false;
  copy.onclick=async()=>{
   const publicLink=location.origin+'/';
   try{await navigator.clipboard.writeText(publicLink);message.textContent='Public link copied.'}
   catch{window.prompt('Copy the public link',publicLink)}
  };
  update();
 }
 window.addEventListener('pageshow',update);
 document.addEventListener('visibilitychange',update);
 window.addEventListener('storage',async event=>{
  if(event.key!==ownerKey&&event.key!==null)return;
  if(Date.now()>=expires()){update();return}
  if(publicView)return;
  if(await isPreview(read())){owner=true;openSite()}
  else if(owner)location.reload();
 });
 start();
})();

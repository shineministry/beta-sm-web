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
 const emblem=panel.querySelector('.dawn-emblem svg')?.cloneNode(true);
 function welcome(){
  if(!emblem || document.hidden || !matchMedia('screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)').matches)return;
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
  greeting.append(emblem.cloneNode(true),label,'Shine Ministry');
  (root.classList.contains("waiting") ? panel : document.body).appendChild(greeting);
  const events=['pointerdown','keydown','wheel','touchstart','pagehide'];
  function dismiss(){
   clearTimeout(timer);
   for(const event of events)window.removeEventListener(event,dismiss,true);
   greeting.remove();
  }
  const timer=setTimeout(dismiss,2000);
  for(const event of events)window.addEventListener(event,dismiss,{capture:true,passive:true});
  greeting.addEventListener('animationend',event=>{
   if(event.target===greeting)dismiss();
  });
 }
 window.addEventListener('pageshow',event=>{if(event.persisted)welcome()});
 function openSite(){
  if(!active)return;
  active=false;
  clearTimeout(timeout);
  document.title=title;
  panel.remove();
  root.classList.remove('waiting');
  welcome();
  for(const src of ['/ministry.js','/visitor.js?v=4']){
   const s=document.createElement('script');s.async=false;s.src=src;document.head.append(s);
  }
  if(location.hash){
   try{document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()}catch{}
  }
 }
 function update(){
  clearTimeout(timeout);
  const remaining=expires()-Date.now();
  if(remaining<=0){clear();openSite();return}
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
  if(Date.now()>=expires()){clear();openSite();return}
  if(publicView)return;
  if(await isPreview(read())){owner=true;openSite()}
  else if(owner)location.reload();
 });
 start();
})();
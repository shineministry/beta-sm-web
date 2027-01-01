// Public entry after the 2027 launch. Retire the pre-launch preview locally.
(()=>{
 const root=document.documentElement;
 try{localStorage.removeItem('shine.preview.2027')}catch{}
 if(location.hash.startsWith('#preview='))history.replaceState(history.state,'',location.pathname+location.search);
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
  if(appeal){appeal.remove();appeal=null}
  try{sessionStorage.setItem(visitKey,pageToken)}catch{}
 });
 // Follow the same arrival rules as the welcome, even with reduced motion.
 let appealDue=pending,appeal;
 function offerPrayer(){
  if(!appealDue||document.hidden||pending||document.querySelector('.shine-welcome,dialog[open]'))return;
  appealDue=false;
  const box=document.createElement('dialog');
  if(!box.showModal)return;
  appeal=box;
  box.id='europe-prayer';
  box.setAttribute('aria-labelledby','europe-title');
  box.setAttribute('aria-describedby','europe-intention');
  const stars=Array.from({length:12},(_,i)=>{
   const a=i*Math.PI/6;
   return '<path transform="translate('+(60+46*Math.sin(a))+' '+(60-46*Math.cos(a))+')" d="M0 -5.7 1.4 -1.7 5.7 -1.7 2.2 .9 3.5 5 0 2.5 -3.5 5 -2.2 .9 -5.7 -1.7 -1.4 -1.7Z"/>';
  }).join('');
  box.innerHTML=`
   <div class="appeal-head">
    <strong><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2 23 21H1Z"/><path d="M12 9v5m0 2v2"/></svg>Urgent call to prayer</strong>
    <button type="button" aria-label="Close prayer for Europe" autofocus>×</button>
   </div>
   <div class="appeal-body">
    <svg class="europe-seal" aria-hidden="true" viewBox="0 0 120 120">
     <circle cx="60" cy="60" r="59" fill="#961c30"/>
     <circle cx="60" cy="60" r="55" fill="none" stroke="#f4cf89"/>
     <g fill="#ffe2a1">${stars}</g>
     <path fill="#fffaf0" d="M55 29h10v17h16v9H65v35H55V55H39v-9h16Z"/>
    </svg>
    <h2 id="europe-title">Pray for Europe</h2>
    <p id="europe-intention">Across the whole continent, let us pray for all who have left the Catholic Church, drifted away from the faith or felt forgotten by their parish.</p>
    <blockquote>Lord Jesus, call your children home. Heal the wounds that have kept us apart. Give us the courage to reach out, the patience to listen and the joy of welcoming one another back to your Church. <strong>Amen.</strong></blockquote>
    <button type="button">Amen · Continue</button>
    <a href="/prayer-room#rosary">Pray the Rosary for Europe →</a>
   </div>`;
  document.body.append(box);
  const finish=()=>{
   if(appeal!==box)return;
   appeal=null;box.remove();
   document.dispatchEvent(new Event('shine-prayer-end'));
  };
  box.addEventListener('close',finish,{once:true});
  box.querySelector('a').onclick=()=>box.close();
  for(const button of box.querySelectorAll('button'))button.onclick=()=>box.close();
  try{box.showModal()}catch{finish()}
 }
 document.addEventListener('shine-welcome-end',offerPrayer);
 document.addEventListener('close',()=>{if(appealDue)offerPrayer()},true);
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
  document.body.appendChild(greeting);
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
 document.addEventListener('visibilitychange',()=>{if(ready&&pending)welcome();offerPrayer()});
 window.addEventListener('pageshow',event=>{
  if(!event.persisted)return;
  // The same document was the last one to leave this origin when returning
  // from outside. A different token means another ministry page was just open.
  const last=lastPage();
  pending=last ? last===pageToken : !window.navigation?.activation?.from;
  appealDue=pending;
  if(ready)welcome();
  offerPrayer();
 });
 welcome();
 offerPrayer();
 if('serviceWorker' in navigator && location.protocol==='https:'){
  window.addEventListener('load',()=>{
   navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(()=>{});
  },{once:true});
 }
})();

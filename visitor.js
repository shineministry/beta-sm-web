// The page stays functional without storage or optional providers.
(()=>{
const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
const consentKey='shine.services.v1',accessKey='shine.reading.v1';
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
let timer;
function tell(text){
 const msg=one('#message');msg.textContent=text;
 clearTimeout(timer);timer=setTimeout(()=>msg.textContent='',4500);
}
const sizes=['50','75','90','100','112','125','150','200'];
const scaleMenu=one('#scale');
scaleMenu.replaceChildren(...sizes.map(v=>new Option(v+'%',v)));
const prefs=['contrast','space','plain','links','still'];
function applyReading(settings){
 const size=sizes.includes(settings?.scale)?settings.scale:'100';
 root.style.fontSize=size+'%';one('#scale').value=size;
 root.classList.toggle('large',Number(size)>112);
 for(const id of prefs){
  const on=settings?.[id]===true;
  one('#'+id).checked=on;root.classList.toggle('use-'+id,on);
 }
}
applyReading(read(accessKey));
function saveReading(){
 const next={scale:one('#scale').value};
 for(const id of prefs)next[id]=one('#'+id).checked;
 applyReading(next);
 if(!write(accessKey,next))tell('Settings apply to this page only. Browser storage is unavailable.');
}
one('#access').addEventListener('change',saveReading);
one('#resetAccess').onclick=()=>{applyReading(null);saveReading()};
const notice=one('#notice'), privacy=one('#privacy');
const valid=s=>typeof s?.media==='boolean'&&typeof s?.fonts==='boolean';
let choice=null, panelFromBanner=false;
// GA4 only loads after a separate visitor consent choice.
const measurementId='G-218VDZ25WW';
const stats=one('#allowStats');
const configured=/^G-[A-Z0-9]{6,16}$/.test(measurementId)&&!!stats;
let loaded=false,enabled=false;
function tag(){window.dataLayer.push(arguments)}
if(configured){
 stats.disabled=false;
 one('#statsNote').textContent='Allow Google to measure page visits using cookies. Google advertising features are off.';
}
function analytics(allowed){
 if(!configured||enabled===allowed)return;
 enabled=allowed;
 window['ga-disable-'+measurementId]=!allowed;
 if(!allowed){
  if(loaded)tag('consent','update',{analytics_storage:'denied'});
  for(const name of ['_ga','_ga_'+measurementId.slice(2)]){
   document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax; Secure';
  }
  return;
 }
 if(loaded){
  tag('consent','update',{analytics_storage:'granted'});
  return;
 }
 loaded=true;
 window.dataLayer=window.dataLayer||[];

 tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
 tag('js',new Date());
 const publicUrl=one('link[rel="canonical"]')?.href||location.origin+'/404';
 tag('config',measurementId,{
  page_title:document.title,send_page_view:false,
  page_location:publicUrl,
  page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false,
  cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure'
 });
 const script=document.createElement('script');
 script.async=true;
 script.referrerPolicy='no-referrer';
 tag('event','page_view',{page_location:publicUrl,page_referrer:'',page_title:document.title});
 // No form, search, intention, prayer or URL parameters in custom events.
 one('#launch-film video')?.addEventListener('play',()=>{
  if(enabled)tag('event','launch_trailer_play',{page_location:publicUrl});
 },{once:true});
 script.src='https://www.googletagmanager.com/gtag/js?id='+measurementId;
 document.head.append(script);
}

// CleanMedia supplies one footer manager per document. It controls ad fill and layout.
const adsChoice=one('#allowAds');
let adStarted=false;

const mobileAdView=matchMedia('(max-width:760px), (max-width:1024px) and (hover:none) and (pointer:coarse)');
const promoDismissKey='shine.mobile-ministry.dismissed.v1';
let promoDismissed=false,promoTimer=null;
const promoInterval=5*60*1000;
try{promoDismissed=sessionStorage.getItem(promoDismissKey)==='1'}catch{}
const promoStyle=document.createElement('style');
promoStyle.textContent=`
#shine-mobile-ministry{display:none}
@media (max-width:760px), (max-width:1024px) and (hover:none) and (pointer:coarse){
 #ministry-sponsor,[data-shine-ad-dock]{display:none!important}
 #shine-mobile-ministry{box-sizing:border-box;position:fixed;inset:auto auto env(safe-area-inset-bottom,0px) 50%;transform:translateX(-50%);z-index:18;display:block;width:min(320px,100%);min-height:100px;max-width:100%;border:1px solid #c6c6c6;border-radius:0;background:#fff;color:#161616;box-shadow:0 -3px 12px #0005;font-family:Arial,system-ui,sans-serif}
 #shine-mobile-ministry .ministry-promo-creative{position:relative;box-sizing:border-box;width:100%;min-height:100px;display:grid;grid-template-columns:104px minmax(0,1fr);align-items:stretch;gap:0;margin:0;padding:0;border:0;border-radius:0;background:var(--promo-bg,#fff);color:var(--promo-fg,#171717);text-align:left;cursor:pointer;overflow:hidden;font:inherit}
 #shine-mobile-ministry .ministry-promo-emblem{position:relative;min-height:100px;overflow:hidden;background:var(--promo-accent,#283f6b)}
 #shine-mobile-ministry .ministry-promo-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 25%}
 #shine-mobile-ministry .ministry-promo-symbol{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font:50px/1 Georgia,serif;text-shadow:0 2px 6px #0006}
 #shine-mobile-ministry .ministry-promo-photo:not([hidden])+.ministry-promo-symbol{visibility:hidden}
 #shine-mobile-ministry .ministry-promo-copy{position:relative;min-width:0;display:grid;align-content:center;justify-items:start;gap:3px;padding:7px 8px;overflow-wrap:anywhere;z-index:1}
 #shine-mobile-ministry .ministry-promo-brand{display:flex;align-items:center;gap:4px;color:inherit;font:700 9px/1.1 Arial,sans-serif;letter-spacing:.03em}
 #shine-mobile-ministry .ministry-promo-logo{width:12px;height:12px;object-fit:contain;border-radius:2px;background:#fff}
 #shine-mobile-ministry .ministry-promo-disclosure{position:absolute;top:3px;right:4px;box-sizing:border-box;padding:2px 4px;background:#fff;color:#5a5a5a;border:1px solid #ddd;font:9px/1 Arial,sans-serif;z-index:2;pointer-events:none}
 #shine-mobile-ministry strong{font:800 17px/1.05 Arial,system-ui,sans-serif;letter-spacing:-.3px;color:inherit}
 #shine-mobile-ministry .ministry-promo-action{font:11px/1.18 Arial,system-ui,sans-serif;max-width:100%}
 #shine-mobile-ministry .ministry-promo-cta{display:inline-flex;align-items:center;gap:8px;box-sizing:border-box;padding:5px 12px;margin-top:1px;border-radius:2px;background:var(--promo-accent,#164dc0);color:#fff;font:800 10px/1 Arial,sans-serif;letter-spacing:.04em}
 #shine-mobile-ministry .ministry-promo-close{position:absolute;top:-35px;right:0;width:44px;height:44px;display:grid;place-items:center;box-sizing:border-box;margin:0;padding:0;border:0;border-radius:0;background:transparent;color:#202124;cursor:pointer;z-index:3}
 #shine-mobile-ministry .ministry-promo-x{width:28px;height:28px;display:grid;place-items:center;box-sizing:border-box;border:1px solid #c8c8c8;border-radius:50%;background:#fff;color:#202124;box-shadow:0 1px 5px #0004;font:24px/1 Arial,sans-serif;padding-bottom:2px}
 #shine-mobile-ministry[data-theme="mercy"]{--promo-bg:#fff2ee;--promo-fg:#351311;--promo-accent:#a51d35}
 #shine-mobile-ministry[data-theme="hope"]{--promo-bg:#fff8e4;--promo-fg:#412c12;--promo-accent:#9f5d00}
 #shine-mobile-ministry[data-theme="peace"]{--promo-bg:#eefbf2;--promo-fg:#173a24;--promo-accent:#176746}
 #shine-mobile-ministry[data-theme="mary"]{--promo-bg:#f0f6ff;--promo-fg:#173757;--promo-accent:#194b98}
 #shine-mobile-ministry[data-theme="faith"]{--promo-bg:#152e4e;--promo-fg:#fff;--promo-accent:#1f61b0}
 #shine-mobile-ministry[data-theme="renewal"]{--promo-bg:#f9f1fb;--promo-fg:#45274e;--promo-accent:#793988}
 #shine-mobile-ministry[data-layout="right"] .ministry-promo-creative{grid-template-columns:minmax(0,1fr) 104px}
 #shine-mobile-ministry[data-layout="right"] .ministry-promo-emblem{grid-column:2;grid-row:1}
 #shine-mobile-ministry[data-layout="right"] .ministry-promo-copy{grid-column:1;grid-row:1}
 #shine-mobile-ministry[data-layout="poster"] .ministry-promo-creative{grid-template-columns:1fr;color:#fff}
 #shine-mobile-ministry[data-layout="poster"] .ministry-promo-emblem{position:absolute;inset:0}
 #shine-mobile-ministry[data-layout="poster"] .ministry-promo-photo{object-position:center 30%}
 #shine-mobile-ministry[data-layout="poster"] .ministry-promo-creative:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0b1425f5 0%,#0b1425d9 48%,#0b142518 100%);pointer-events:none}
 #shine-mobile-ministry[data-layout="poster"] .ministry-promo-copy{width:min(222px,84%);padding-inline:10px}
 #shine-mobile-ministry :is(button):focus-visible{outline:2px solid #045ac6;outline-offset:-3px}
 #shine-mobile-ministry-dialog .promo-prayer{padding:1rem;background:#edf3f9;border-radius:8px;color:#122f4b}
 html.has-mobile-ministry{scroll-padding-bottom:calc(158px + env(safe-area-inset-bottom,0px))}
 html.has-mobile-ministry body{padding-bottom:calc(158px + env(safe-area-inset-bottom,0px))}
 html.has-mobile-ministry #message:not(:empty){bottom:calc(158px + env(safe-area-inset-bottom,0px))}
 html.waiting #shine-mobile-ministry,body:has(.shine-welcome,dialog[open]) #shine-mobile-ministry{visibility:hidden!important;pointer-events:none!important}
 html.use-contrast #shine-mobile-ministry .ministry-promo-creative{background:#000;color:#fff;--promo-accent:#1852a0}
 html.use-contrast #shine-mobile-ministry .ministry-promo-emblem{display:none}
 html.use-contrast #shine-mobile-ministry .ministry-promo-creative{grid-template-columns:1fr}
 html.use-contrast #shine-mobile-ministry .ministry-promo-copy{grid-column:1;width:100%}
}
@media print{#shine-mobile-ministry{display:none!important}html.has-mobile-ministry body{padding-bottom:0}}
`;
document.head.append(promoStyle);
function removeMobilePromo(){
 clearTimeout(promoTimer);promoTimer=null;
 one('#shine-mobile-ministry-dialog')?.remove();
 one('#shine-mobile-ministry')?.remove();
 root.classList.remove('has-mobile-ministry');
}
function showMobilePromo(){
 if(promoDismissed||one('#shine-mobile-ministry')||document.hidden||root.classList.contains('waiting')||one('.shine-welcome,#europe-prayer[open]'))return;
 const main=one('#main');if(!main)return;
 // Original micro-devotions, not replicas of on-page navigation or links.
 // Each ad is complete in itself: no outside content and no duplicate CTA.
 const promos=[
  ['hope','✦','A small act, a great love','Offer one quiet act of kindness today.'],
  ['peace','♡','A minute for peace','Jesus, bring peace to every troubled heart.'],
  ['mary','✧','Under Mary’s mantle','Mary, walk beside those who feel alone.'],
  ['mercy','✝','Mercy starts here','Forgive someone in your heart today.'],
  ['faith','✝','Make room for God','Pause. Breathe. Whisper a prayer of trust.'],
  ['renewal','✦','Begin again with grace','Let today be a fresh start with Christ.'],
  ['hope','☀','Gratitude changes the day','Thank God for one gift you received today.'],
  ['peace','♡','Remember the forgotten','Pray for someone who has no one to pray for them.'],
  ['mary','✧','A quiet yes to God','Let Mary inspire one courageous act of faith.'],
  ['mercy','✝','Love beyond words','Lord, help me listen before I speak.'],
  ['faith','✦','Faith in the everyday','Offer your next ordinary task to God.'],
  ['renewal','✧','Hope has the last word','Do not let yesterday steal today’s hope.'],
  ['hope','☀','Be someone’s light','Encourage a person who needs hope today.'],
  ['peace','♡','Pray across borders','May families divided by conflict find peace.'],
  ['mary','✧','With a mother’s tenderness','Pray for all mothers and their children.'],
  ['mercy','✝','The courage to reconcile','Take a gentle first step towards peace.'],
  ['faith','✦','One heart, one prayer','Lord, teach us to see your presence in others.'],
  ['renewal','✝','A moment of surrender','Jesus, guide what I cannot control today.'],
  ['hope','☀','A faithful little step','Choose patience in one difficult moment.'],
  ['peace','♡','A prayer for Europe','May faith, mercy and welcome flourish in every home.'],
  ['mary','✧','Comfort in uncertainty','Mother Mary, pray for all who are afraid.'],
  ['mercy','✝','Make mercy visible','Help someone without expecting anything in return.'],
  ['faith','✦','A light in the darkness','Pray for the sick and those caring for them.'],
  ['renewal','✧','Send a blessing','Ask God to bless someone you met today.']
 ];
 // Use existing devotional artwork already published in the ministry site.
 const artwork={
  hope:['/Novenas/b8fba487ac15163fab4d1ab3af2f6ee0.jpg','/HOME/bc15987a767e76ef3c9b921e10d8106a.jpg'],
  peace:['/Novenas/9bbbeee2d9fdddefd43234710a788963.jpg','/Novenas/b8fba487ac15163fab4d1ab3af2f6ee0.jpg'],
  mary:['/Novenas/cecae1282b4a3b225bb64d4054804651.jpg','/Novenas/eb91be0c597eddbb9cfe0f19672c2314.jpg'],
  mercy:['/Novenas/43fb67588a06816ba47b8f4f53eb77e3.jpg','/HOME/bc15987a767e76ef3c9b921e10d8106a.jpg'],
  faith:['/HOME/bc15987a767e76ef3c9b921e10d8106a.jpg','/Novenas/43fb67588a06816ba47b8f4f53eb77e3.jpg'],
  renewal:['/Way%20Of%20The%20Cross/cd9aad2c3eaa292ee120403a81711ec8.jpg','/Novenas/06402d47917d77aa2d016524c4f83d1f.jpg']
 };
 const reflections={
  hope:'Lord, open my eyes to the small blessings You place before me. Let me carry hope into the lives of others. Amen.',
  peace:'Jesus, calm our restless hearts and teach us to choose kindness. May Your peace reach all those who suffer. Amen.',
  mary:'Mary, Mother of Jesus, intercede for us and teach us to trust in God with courage and tenderness. Amen.',
  mercy:'Merciful Father, soften my heart. Help me receive Your mercy and offer that same forgiveness to others. Amen.',
  faith:'Lord Jesus, help me recognize Your presence in ordinary moments and stay faithful to You throughout this day. Amen.',
  renewal:'Holy Spirit, renew my courage and patience. Guide my next step and help me begin again with grace. Amen.'
 };
 const hash=Array.from(location.pathname).reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
 let index=(hash+Math.floor(Date.now()/86400000))%promos.length;
 const card=document.createElement('aside');card.id='shine-mobile-ministry';card.setAttribute('aria-label','Shine Ministry advertisement');
 const close=document.createElement('button');close.type='button';close.className='ministry-promo-close';close.setAttribute('aria-label','Close Shine Ministry advertisement');const cross=document.createElement('span');cross.className='ministry-promo-x';cross.setAttribute('aria-hidden','true');cross.textContent='×';close.append(cross);
 close.onclick=()=>{promoDismissed=true;try{sessionStorage.setItem(promoDismissKey,'1')}catch{}removeMobilePromo()};
 function openMessage(title,action,theme,source){
  if(one('#shine-mobile-ministry-dialog'))return;
  const dialog=document.createElement('dialog');dialog.id='shine-mobile-ministry-dialog';dialog.setAttribute('aria-labelledby','shine-ad-title');
  const top=document.createElement('div');top.className='row';
  const heading=document.createElement('h2');heading.id='shine-ad-title';heading.textContent=title;
  const exit=document.createElement('button');exit.type='button';exit.className='dismiss';exit.textContent='×';exit.setAttribute('aria-label','Close message');exit.onclick=()=>dialog.close();
  top.append(heading,exit);
  const prayer=document.createElement('p');prayer.className='promo-prayer';prayer.textContent=reflections[theme];
  const body=document.createElement('p');body.textContent=action;
  const share=document.createElement('button');share.type='button';share.className='action';share.textContent='Share this prayer';
  share.onclick=async()=>{
   const text=title+' — '+action+' '+reflections[theme]+' · Shine Ministry';
   if(typeof navigator.share==='function'){try{await navigator.share({text});return}catch(error){if(error?.name==='AbortError')return}}
   try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);share.textContent='Copied';return}}catch{}
   share.textContent='Sharing unavailable';
  };
  dialog.append(top,body,prayer,share);document.body.append(dialog);
  dialog.addEventListener('close',()=>{dialog.remove();if(source.isConnected)source.focus()},{once:true});
  if(typeof dialog.showModal==='function'){dialog.showModal()}else{dialog.remove();tell(action+' '+reflections[theme])}
 }
 function render(){
  const [theme,symbol,title,action]=promos[index];
  card.dataset.theme=theme;card.dataset.layout=['left','right','poster'][index%3];
  const creative=document.createElement('button');creative.type='button';creative.className='ministry-promo-creative';creative.setAttribute('aria-label','Open '+title+' — '+action);
  const emblem=document.createElement('span');emblem.className='ministry-promo-emblem';
  const mark=document.createElement('span');mark.className='ministry-promo-symbol';mark.setAttribute('aria-hidden','true');mark.textContent=symbol;
  const photo=document.createElement('img');photo.className='ministry-promo-photo';photo.alt='';photo.decoding='async';
  const choices=artwork[theme];
  const onPage=new Set([...main.querySelectorAll('img[src]')].map(img=>{const src=img.getAttribute('src')||'';return src.startsWith('/')?src.slice(1):src}));
  const ordered=[choices[Math.floor(index/6)%choices.length],...choices];
  const src=ordered.find(path=>!onPage.has(path.slice(1)))||Object.values(artwork).flat().find(path=>!onPage.has(path.slice(1)))||ordered[0];
  photo.src=src;photo.onerror=()=>{photo.hidden=true};emblem.append(photo,mark);
  const copy=document.createElement('span');copy.className='ministry-promo-copy';
  const name=document.createElement('span');name.className='ministry-promo-brand';const logo=document.createElement('img');logo.className='ministry-promo-logo';logo.src='/d5870638c6efe12b2721dfed64f79392.jpg';logo.alt='';name.append(logo,'SHINE MINISTRY');
  const disclosure=document.createElement('span');disclosure.className='ministry-promo-disclosure';disclosure.textContent='Ad';
  const heading=document.createElement('strong');heading.textContent=title;
  const caption=document.createElement('span');caption.className='ministry-promo-action';caption.textContent=action;
  const cta=document.createElement('span');cta.className='ministry-promo-cta';cta.textContent='PRAY NOW  ›';
  copy.append(name,heading,caption,cta);creative.append(emblem,copy,disclosure);
  creative.onclick=()=>openMessage(title,action,theme,creative);
  card.replaceChildren(creative,close);
 }
 function rotate(){
  promoTimer=null;
  if(promoDismissed||!mobileAdView.matches||!card.isConnected)return;
  // Do not change the creative in a hidden tab or while someone is reading a dialog.
  if(document.hidden||one('.shine-welcome,dialog[open]')||card.contains(document.activeElement)){promoTimer=setTimeout(rotate,30000);return}
  index=(index+1)%promos.length;render();promoTimer=setTimeout(rotate,promoInterval);
 }
 render();document.body.append(card);root.classList.add('has-mobile-ministry');
 promoTimer=setTimeout(rotate,promoInterval);
}
mobileAdView.addEventListener('change',resumeAdvertising);

window.addEventListener('hashchange',adReport);
let report;
const status={consent:'Off',loader:'Not requested',network:'Not detected',placement:'No banner detected'};
function adReport(){
 if(location.hash!=='#ad-check'){
  report?.remove();
  report=null;
  return;
 }
 if(!report){
  report=document.createElement('section');
  report.id='delivery-report';
  report.setAttribute('aria-label','Advertising check');
  const title=document.createElement('strong');
  title.textContent='CatholicAdNet · Delivery check 22';
  const lines=document.createElement('div');
  const exit=document.createElement('a');
  exit.href='#main';
  exit.textContent='Close check';
  report.append(title,lines,exit);
  one('#main').before(report);
 }
 const w=one('.CANBMDDisplayAD')?.clientWidth||0;
 report.children[1].innerText=[location.hostname+' · '+w+' px available','Advertising consent · '+status.consent,
  'Provider script · '+status.loader,'Banner script · '+status.network,status.placement].join('\n');
}
function watchNetwork(){
 function networkEvent(e){
  if(e.target?.id!=='cadnet-bmd-js')return;
  status.network=e.type==='load'?'Loaded':'Failed or blocked';
  adReport();
 }
 document.addEventListener('load',networkEvent,true);
 document.addEventListener('error',networkEvent,true);
}
// The welcome may still be pending in a background tab. Always recheck
// the current consent when it ends, including after an early dismissal.
function resumeAdvertising(){
 if(!document.hidden)advertising(choice?.ads===true);
}
document.addEventListener('shine-welcome-end',resumeAdvertising);
document.addEventListener('shine-prayer-end',resumeAdvertising);
document.addEventListener('visibilitychange',resumeAdvertising);
window.addEventListener('pageshow',resumeAdvertising);
function advertising(allowed){
 status.consent=allowed?'On':'Off · review Cookie settings in the footer';
 adReport();
 if(!one('link[rel="canonical"]')||!adsChoice)return;
 // Mobile uses only first-party recommendations, even if advertising was consented to.
 // If an existing desktop session changes to mobile, unload the entire provider.
 if(mobileAdView.matches){
  status.loader='Disabled on mobile · first-party content only';
  status.network='Not requested';
  status.placement=promoDismissed?'Ministry banner dismissed':'Original Shine Ministry devotional';
  adReport();
  if(adStarted){adStarted=false;location.reload();return}
  showMobilePromo();
  return;
 }
 removeMobilePromo();
 if(!adStarted){status.loader='Not requested';status.network='Not detected';status.placement='No banner detected';adReport()}
 if(!allowed){
  if(adStarted){
   // Reload to unload partner scripts, timers and dynamically created frames.
   adStarted=false;
   location.reload();
  }
  return;
 }
 if(document.hidden||one('.shine-welcome,#europe-prayer[open]'))return;
 // The provider includes the full page URL in its request. Avoid private parameters.
 if(adStarted||location.hash.startsWith('#preview='))return;
 for(const key of new URLSearchParams(location.search).keys()){
  if(!['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].includes(key))return;
 }
 adStarted=true;
 // A restored page can already have a live footer. Keep it and its close
 // control hidden for the whole greeting, including the fade-out.
 const welcomeStyle=document.createElement('style');
 welcomeStyle.textContent='body:has(.shine-welcome,#europe-prayer[open]) :is(#ministry-sponsor,[data-shine-ad-dock]){opacity:0!important;visibility:hidden!important;pointer-events:none!important}';
 document.head.append(welcomeStyle);
 status.loader='Requested';
 watchNetwork();
 const slot=document.createElement('aside');
 slot.id='ministry-sponsor';
 slot.setAttribute('aria-label','Ministry resources');
 const unit=document.createElement('ins');
 unit.className='CANBMDDisplayAD';
 unit.dataset.bmdAdUnit='1334238920260423T1127266101F30B5CAA60B4413AE400ABF4FE9CF4E';
 unit.style.display='block';
 const loader=document.createElement('script');
 loader.async=true;
 loader.src='https://secureaddisplay.com/au/bmd/';
 loader.referrerPolicy='strict-origin-when-cross-origin';
 // Keep a first-party ministry notice when no creative fills the placement.
 const fallback=document.createElement('a');
 fallback.href='/prayer-room';
 fallback.textContent='Shine Ministry · Take a moment in the Prayer Room →';
 const label=document.createElement('small');
 label.textContent='Advertisement';
 // A close button or an empty dock can have height even without an ad.

 const media='img,iframe,video,canvas,object,embed';
 function rendered(el){
  const box=el.getBoundingClientRect();
  if(box.width<80||box.height<30)return false;
  for(let n=el;n&&n!==slot;n=n.parentElement){
   const style=getComputedStyle(n);
   if(style.visibility==='hidden'||style.opacity==='0')return false;
  }
  if(el.tagName==='IMG')return el.complete&&el.naturalWidth>1;
  if(el.tagName==='IFRAME'){
   // An accessible blank frame can be populated later by the ad script.
   const doc=el.contentDocument;
   if(!doc)return true;
   return !!doc.body&&(!!doc.body.innerText.trim()||!!doc.querySelector(media));
  }
  if(el.matches(media))return true;
  if(getComputedStyle(el).backgroundImage!=='none')return true;
  return el.matches('a[href]')&&el.innerText.trim().length>=8;
 }
 let pending=0;
 function schedule(){if(!pending)pending=requestAnimationFrame(checkPlacement)}
 const resize=window.ResizeObserver?new ResizeObserver(schedule):null;
 const tracked=new Set();
 // CleanMedia creates a separate fixed footer with a same-origin wrapper
 // and an external delivery frame. Inspect geometry only, never ad contents.
 const watched=new WeakSet();
 function watchFrameDoc(doc){
  if(watched.has(doc))return;
  watched.add(doc);
  doc.addEventListener('load',schedule,true);
  new MutationObserver(schedule).observe(doc,{childList:true,subtree:true,attributes:true,attributeFilter:['src','hidden','style']});
 }
 function findDock(){
  for(const outer of document.querySelectorAll('iframe')){
   if(slot.contains(outer)||outer.closest('main,footer,dialog,header'))continue;
   const doc=outer.contentDocument;
   const frames=doc?[outer,...doc.querySelectorAll('iframe[src]')]:[outer];
   const delivery=frames.find(f=>{
    if(!f.src)return false;
    try{
     const u=new URL(f.src);
     return /^https:$/.test(u.protocol)&&/(^|\.)(cleanmediaadserver\.com|cleanmediaads\.com|secureaddisplay\.com)$/.test(u.hostname);
    }catch{return false}
   });
   if(!delivery)continue;
   if(doc)watchFrameDoc(doc);
   let dock=outer;
   while(dock&&dock!==document.body&&getComputedStyle(dock).position!=='fixed')dock=dock.parentElement;
   if(!dock||dock===document.body)continue;
   dock.setAttribute('data-shine-ad-dock','');
   const rect=outer.getBoundingClientRect();
   const inner=delivery.getBoundingClientRect();
   const view=window.visualViewport;
   const width=view?.width||innerWidth,height=view?.height||innerHeight;
   const size=Math.round(inner.width)+' × '+Math.round(inner.height);
   if(!rendered(outer)||inner.width<80||inner.height<30||delivery.hidden||delivery.ownerDocument.defaultView.getComputedStyle(delivery).visibility==='hidden'){
    return {visible:false,message:'Floating frame collapsed or hidden · '+size};
   }
   // Only correct a bottom dock that is clipped on a narrow screen. Never
   // force a closed frame open, resize an advert or touch its click target.
   const box=dock.getBoundingClientRect();
   if(width<=600&&(!view||view.scale===1)&&box.width<=width&&box.height<=160&&box.height>=30&&
      rect.bottom>height-160&&rect.top<height&&rect.bottom>0&&rect.width<=width){
    if(rect.right>width+1||rect.left< -1){
     dock.style.setProperty('left',Math.max(0,(width-box.width)/2)+'px','important');
     dock.style.setProperty('right','auto','important');
     dock.style.setProperty('margin-inline','0','important');
    }
    if(rect.bottom>height+1){
     dock.style.setProperty('bottom','env(safe-area-inset-bottom, 0px)','important');
    }
   }
   const r=outer.getBoundingClientRect();
   const clipped=r.left< -1||r.right>width+1||r.bottom>height+1||r.top<0||
    (outer!==delivery&&(inner.left< -1||inner.right>outer.clientWidth+1||inner.bottom>outer.clientHeight+1||inner.top<0));
   return {visible:!clipped,message:'Floating frame · '+size+(clipped?' · clipped':' · on screen')+'\nAd image controlled by CleanMedia'};
  }
  return null;
 }
 function checkPlacement(){
  pending=0;
  const items=new Set(unit.querySelectorAll(media+',a[href],[role="img"],[style*="background"]'));
  for(const el of tracked)if(!items.has(el)){
   resize?.unobserve(el);
   tracked.delete(el);
  }
  let filled=false;
  for(const el of items){
   if(!tracked.has(el)){tracked.add(el);resize?.observe(el)}
   if(rendered(el))filled=true;
  }
  for(const el of unit.querySelectorAll('div,span,a')){
   const close=!el.childElementCount&&/^[×✕✖xX]$/.test(el.textContent.trim());
   if(close!==el.hasAttribute('data-empty-control'))el.toggleAttribute('data-empty-control',close);
  }
  // A dock can use an image-only close control with no title or class.
  for(const img of unit.querySelectorAll('img')){
   const box=img.getBoundingClientRect();
   const tiny=box.width>0&&box.width<=36&&box.height>0&&box.height<=36;
   if(tiny!==img.hasAttribute('data-small-icon'))img.toggleAttribute('data-small-icon',tiny);
  }
  slot.setAttribute('aria-label',filled?'Advertisement':'Ministry resources');
  const frame=[...items].find(el=>el.tagName==='IFRAME'&&rendered(el)&&!el.contentDocument);
  const dock=findDock();
  status.placement=dock?dock.message:frame?'External frame present · contents unknown':filled?'Banner element detected':
   unit.querySelector('img')?.complete&&unit.querySelector('img').naturalWidth===0?'Image failed to load':
   unit.childElementCount?'Waiting for a recognised ad frame':'No ad frame found';
  adReport();
  label.hidden=!filled;
  fallback.hidden=filled||!!dock?.visible;
  slot.classList.toggle('floating-only',!filled&&!!dock?.visible);
  slot.classList.toggle('awaiting-banner',!filled);
  root.classList.toggle('has-sponsor',filled||!!dock?.visible);
 }
 slot.classList.add('awaiting-banner');
 slot.append(label,unit,fallback);
 // Keep the unit within the initial viewport, including on long prayers.
 one('#main').before(slot);
 checkPlacement();
 document.addEventListener('shine-welcome-end',schedule);
 resize?.observe(unit);
 const frameChanged=records=>records.some(r=>r.target.tagName==='IFRAME'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.tagName==='IFRAME'||n.querySelector('iframe'))));
 new MutationObserver(records=>{if(frameChanged(records))schedule()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','hidden','style']});
 document.addEventListener('load',e=>{if(e.target.tagName==='IFRAME')schedule()},true);
 window.visualViewport?.addEventListener('resize',schedule);
 new MutationObserver(schedule).observe(unit,{subtree:true,childList:true,attributes:true,characterData:true});
 for(const event of ['load','error'])unit.addEventListener(event,schedule,true);
 window.addEventListener('resize',schedule);
 window.addEventListener('pageshow',schedule);
 loader.onerror=()=>{status.loader='Failed or blocked';schedule()};
 loader.onload=()=>{status.loader='Loaded';schedule()};
 // Some providers write into an already loaded blank iframe.
 for(const ms of [1000,4000,10000,20000])setTimeout(schedule,ms);
 slot.append(loader);
}
function applyConsent(s){
 choice=valid(s)?s:null;notice.hidden=!!choice;
 analytics(choice?.analytics===true);
 advertising(choice?.ads===true);
 const fonts=one('#externalFonts');
 if(choice?.fonts&&!fonts){
  const link=document.createElement('link');link.id='externalFonts';link.rel='stylesheet';
  link.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap';
  document.head.append(link);
 }else if(!choice?.fonts)fonts?.remove();
 for(const container of all('.external')){
  const slot=container.querySelector('.placeholder'),frame=container.querySelector('iframe');
  slot.hidden=!!choice?.media;
  if(!choice?.media){frame?.remove();continue}
  if(frame)continue;
  const item=document.createElement('iframe');
  item.title=container.dataset.title;item.loading='lazy';item.allowFullscreen=true;
  item.referrerPolicy='strict-origin-when-cross-origin';item.src=container.dataset.url;
  container.append(item);
 }
}
function refresh(){applyConsent(read(consentKey));applyReading(read(accessKey))}
applyConsent(read(consentKey));
window.addEventListener('storage',e=>{if([consentKey,accessKey,null].includes(e.key))refresh()});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
function saveConsent(next){
 const fromBanner=notice.contains(document.activeElement)||panelFromBanner;
 if(privacy.open)privacy.close();
 panelFromBanner=false;
 const target=document.activeElement?.closest('.placeholder');
 const saved=write(consentKey,next);
 if(!saved&&adStarted&&!next.ads){
  try{localStorage.removeItem(consentKey)}catch{}
 }
 applyConsent(next);
 if(fromBanner||notice.contains(document.activeElement))one('#main').focus({preventScroll:true});
 if(target&&next.media)target.parentNode.focus({preventScroll:true});
 tell(saved?'Cookie choices saved. You can change them in the footer.':'Choice applied for this page only. Browser storage is unavailable.');
}
for(const btn of all('[data-consent]'))btn.onclick=()=>{
 const yes=btn.dataset.consent==='yes';saveConsent({media:yes,fonts:yes,ads:yes,analytics:yes&&configured});
};
one('#saveConsent').onclick=()=>saveConsent({media:one('#allowMedia').checked,fonts:one('#allowFonts').checked,ads:!!adsChoice?.checked,analytics:configured&&stats.checked});
const roomLink=document.createElement('a');roomLink.href='/prayer-room';roomLink.textContent='Prayer Room';one('footer .grid div:nth-child(2) h2')?.after(roomLink);
const pages=[["Home","/","Start here"],["Ministry directory","/sitemap","Start here"],["Prayer Room","/prayer-room","Start here"],["Encounter God Almighty","/encounter","Scripture reflections"],["Guided Rosary","/prayer-room#rosary","Prayer Room"],["Divine Mercy Chaplet","/prayer-room#mercy","Prayer Room"],["Novena tracker","/prayer-room#novena","Prayer Room"],["Silent prayer","/prayer-room#silence","Prayer Room"],["Evening Examen","/prayer-room#examen","Prayer Room"],["Lectio Divina","/prayer-room#lectio","Prayer Room"],["Works of mercy","/prayer-room#kindness","Prayer Room"],["Family prayer","/prayer-room#family","Prayer Room"],["Daily prayers","/prayers","Prayer and devotion"],["Simple Prayers","/simple-prayers","Prayer and devotion"],["Holy Rosary","/rosary","Prayer and devotion"],["Novenas","/novena","Prayer and devotion"],["Confessions","/confession","Prayer and devotion"],["Way of the Cross","/way-of-the-cross","Prayer and devotion"],["Lent","/lent","Prayer and devotion"],["Light a Candle","/light-a-candle","Prayer and devotion"],["Prayer Wall","/prayer-wall","Prayer and devotion"],["Bronze Serpent Prayer","/bronze-serpent-prayer","Daily prayers"],["Morning Prayer · Long","/morning-prayer","Daily prayers"],["Morning Prayer · Short","/short-morning-prayer","Daily prayers"],["Evening Prayer · Long","/evening-prayer","Daily prayers"],["Evening Prayer · Short","/short-evening-prayer","Daily prayers"],["Prayers before and after meals","/meal-prayers","Daily prayers"],["Prayers before and after study","/study-prayers","Daily prayers"],["Prayer in time of sickness","/prayer-in-sickness","Daily prayers"],["Prayer to the Guardian Angel","/guardian-angel","Daily prayers"],["Binding and Casting Out Prayer","/binding-and-casting-out","Daily prayers"],["Divine Mercy Chaplet · Second form","/divine-mercy-chaplet","Daily prayers"],["Holy Intercessory Rosary","/intercessory-rosary","Daily prayers"],["Eucharistic Prayer I","/eucharistic-prayer-1","The Order of Mass"],["Eucharistic Prayer II","/eucharistic-prayer-2","The Order of Mass"],["Eucharistic Prayer III","/eucharistic-prayer-3","The Order of Mass"],["Eucharistic Prayer IV","/eucharistic-prayer-4","The Order of Mass"],["Liturgical Calendar","/liturgical-calendar","Faith and learning"],["Saint of the Day","/saint-of-the-day","Faith and learning"],["Bible Verses","/bible-verses","Faith and learning"],["E-Books","/ebooks","Faith and learning"],["Kids Section","/kids","Faith and learning"],["Pope Leo XIV","/pope-leo-xiv","Faith and learning"],["Wallpapers","/wallpapers","Faith and learning"],["Calendar","/calendar","Events and media"],["Videos","/videos","Events and media"],["Our Lady of Fatima Shrine, Karjat","/fatima-shrine-karjat","Events and media"],["St. Joseph Church, Khandala","/st-joseph-khandala","Events and media"],["ShineVoiceTV","/shine-voice-tv","Events and media"],["ShineMusic","/shine-music","Events and media"],["Linktree","/social-links","Events and media"],["Shine Ministry","/about","Ministry and community"],["History","/history","Ministry and community"],["Share a testimony","/testimony","Ministry and community"],["Testimonials","/testimonials","Ministry and community"],["Subscribe","/subscribe","Ministry and community"],["Contact Us","/contact","Ministry and community"],["Feedback","/feedback","Ministry and community"],["Questions and answers","/faq","Ministry and community"],["Analytics","/analytics","Site information"],["Website Status","/status","Site information"],["Privacy Policy","/privacy","Site information"],["Terms and Conditions","/terms","Site information"],["Holy Bible","https://bible.shine-ministry.com","More resources"],["Compendium of the Catechism","https://cccc.shine-ministry.com","More resources"],["Daily Mass readings","/readings","More resources"],["Logosian Prayers","https://logos.shine-ministry.com","More resources"],["Promise Words","https://drive.google.com/drive/folders/1886DSUd95zMMOsiqfIewCXD4NgokQv-X","More resources"],["ShineVoiceTV online","https://www.youtube.com/@shinevoicetv23","More resources"],["Share this ministry","https://gravatar.com/shinuspirituality2024","More resources"],["Ministry AI","https://t.me/controlstats953_bot","More resources"]];
const searchKey=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bsaints?\b|\bsts?\./g,'st').replace(/[’']/g,'');
const query=one('#query');
function search(){
 const words=searchKey(query.value.trim()).split(/\s+/);
 const matches=pages.filter(([title,url,group])=>{
  const tags=title.includes('sickness')?' healing comfort':title.includes('Confessions')?' reconciliation':title.includes('Testimon')?' stories':'';
  return words.every(w=>searchKey(title+' '+group+tags).includes(w));
 });
 const list=one('#results');list.replaceChildren();
 for(const [name,url,group] of matches){
  const link=document.createElement('a');link.href=url;link.textContent=name;
  const small=document.createElement('small');small.textContent=group;link.append(small);list.append(link);
 }
 one('#count').textContent=matches.length?matches.length+' result'+(matches.length===1?'':'s'):'No matches. Try a different word.';
}
query.oninput=search;
function openPanel(id){
 const panel=one('#'+id);
 if(id==='privacy'){if(adsChoice){let note=one('#mobileAdsNote');if(mobileAdView.matches&&!note){note=document.createElement('small');note.id='mobileAdsNote';note.textContent=' This preference applies to desktop advertising. Mobile shows only Shine Ministry content.';adsChoice.parentElement.querySelector('span')?.append(note)}else if(!mobileAdView.matches)note?.remove()}panelFromBanner=notice.contains(document.activeElement);one('#allowMedia').checked=!!choice?.media;one('#allowFonts').checked=!!choice?.fonts;if(adsChoice)adsChoice.checked=choice?.ads===true;stats.checked=configured&&choice?.analytics===true}
 if(id==='finder'){query.value='';search()}
 panel.showModal();panel.scrollTop=0;
 if(id==='finder')query.focus();
}

// The directory remains linkable. Ordinary Menu clicks stay on this document.
const menu=document.createElement('dialog');
menu.id='siteMenu';
menu.setAttribute('aria-labelledby','menuHeading');
menu.innerHTML=`
 <div class="menu-head">
  <div class="row"><div><span class="kicker">Shine Ministry</span><h2 id="menuHeading">Explore</h2></div>
  <button type="button" class="dismiss" aria-label="Close menu" autofocus>×</button></div>
  <input type="search" id="menuFilter" aria-label="Search the ministry menu" placeholder="Search prayers, readings and more" autocomplete="off">
 </div>
 <nav id="menuItems" aria-label="Ministry pages"></nav>
 <p role="status" id="noMenuResults" hidden>No matches. Try another word.</p>`;
document.body.append(menu);
const filter=one('#menuFilter'),items=one('#menuItems'),trigger=one('header .menu');
const groups=new Map();
// Use the four existing destinations in their original order.
const shortcutBar=one('.phone-links');
const shortcuts=Array.from(shortcutBar?.querySelectorAll('a')||[],a=>[a.textContent.trim(),a.getAttribute('href'),'Popular']);
const added=new Set();
for(const [title,url,group] of [...shortcuts,...pages]){
 if(added.has(url))continue;
 added.add(url);
 if(!groups.has(group)){
  const section=document.createElement('section'),heading=document.createElement('h3');
  heading.textContent=group;
  section.append(heading);items.append(section);groups.set(group,section);
 }
 const link=document.createElement('a');
 link.textContent=title;link.href=url;
 if(link.origin!==location.origin)link.className='outbound';
 if(group==='Popular')link.dataset.alias=pages.find(page=>page[1]===url)?.[0]||'';
 groups.get(group).append(link);
}
shortcutBar?.remove();
function markPage(){
 for(const link of items.querySelectorAll('a')){
  const current=link.origin===location.origin&&link.pathname===location.pathname&&link.hash===location.hash;
  if(current)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 }
}
function filterMenu(){
 const words=searchKey(filter.value.trim()).split(/\s+/);
 let found=false;
 for(const [group,section] of groups){
  let visible=false;
  for(const a of section.querySelectorAll('a')){
   const text=searchKey(group+' '+a.textContent+' '+(a.dataset.alias||''));
   a.hidden=!words.every(word=>text.includes(word));
   if(!a.hidden)visible=true;
  }
  section.hidden=!visible;
  if(visible)found=true;
 }
 one('#noMenuResults').hidden=found;
 items.scrollTop=0;
}
filter.addEventListener('input',()=>{offset=0;filterMenu()});
let offset=0,opener=trigger;
function openMenu(from){
 opener=from||trigger;
 markPage();
 menu.showModal();
 trigger.setAttribute('aria-expanded','true');
 items.scrollTop=offset;
}
menu.addEventListener('close',()=>{

 trigger.setAttribute('aria-expanded','false');
 if(document.activeElement===document.body)opener.focus({preventScroll:true});
});
items.addEventListener('scroll',()=>{if(menu.open)offset=items.scrollTop});

menu.addEventListener('click',e=>{
 if(e.target===menu){
  const r=menu.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close();
 }
});
trigger.onclick=()=>openMenu(trigger);
for(const a of all('a[href="/sitemap"]')){
 a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  const panel=a.closest('dialog');
  if(panel)panel.close();
  openMenu(panel?trigger:a);
 });
}

// Store only view state on the current history entry. Never copy forms or page HTML.
const panels=all('main details');
const directory=one('#search');
function remember(){
 const point={y:scrollY,menu:menu.open,offset:menu.open?items.scrollTop:offset,
  filter:filter.value,focus:items.contains(document.activeElement)?document.activeElement.getAttribute('href'):null,
  open:panels.flatMap((p,i)=>p.open?[i]:[]),directory:directory?.value,
  finder:one('#finder').open,query:query.value,results:one('#results').scrollTop,
  saintDay:one('#saintDate')?.value,saintSearch:one('#findSaint')?.value,day:one('#readingDate')?.value,candle:one('#light')?.getAttribute('aria-pressed')==='true'};
 try{history.replaceState({...history.state,shineView:point},'')}catch{}
}
function restore(point){
 if(!point)return;
 panels.forEach((p,i)=>p.open=point.open.includes(i));
 if(directory){directory.value=point.directory||'';directory.dispatchEvent(new Event('input'))}
 if(point.candle&&one('#light')?.getAttribute('aria-pressed')==='false')one('#light').click();
 filter.value=point.filter;filterMenu();offset=point.offset;
 const position=()=>window.scrollTo({top:point.y,behavior:'instant'});
 position();
 if(point.menu){
  if(!menu.open)openMenu(trigger);
  const target=[...items.querySelectorAll('a')].find(a=>a.getAttribute('href')===point.focus);
  target?.focus({preventScroll:true});
  items.scrollTop=point.offset;
 }else if(point.finder&&!one('#finder').open){
  openPanel('finder');query.value=point.query;search();one('#results').scrollTop=point.results;
 }
 if(point.day&&one('#readingDate')&&!one('#passages section'))document.addEventListener('shine-readings-ready',position,{once:true});
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
 remember();
 if((menu.contains(a)||one('#finder').contains(a))&&a.origin===location.origin&&a.pathname===location.pathname&&a.search===location.search){
  if(menu.open)menu.close();
  if(one('#finder').open)one('#finder').close();
  if(a.hash===location.hash)e.preventDefault();
 }
});
window.addEventListener('pagehide',remember);
window.addEventListener('popstate',e=>{
 if(e.state?.shineView)requestAnimationFrame(()=>restore(e.state.shineView));
 else if(menu.open)menu.close();
});
// The site announcement stays available if the news source is offline.
function addNews(){
 const announcement='Welcome to the newly renovated Shine Ministry website!';
 const feed='https://raw.githubusercontent.com/shineministry/beta-sm-web/ministry-headlines/headlines.json';
 const banner=document.createElement('aside');
 banner.className='ministry-news';
 banner.setAttribute('aria-label','Announcements and Catholic news');
 banner.innerHTML=`
  <div class="wrap news-row">
   <button type="button" class="news-open" aria-haspopup="dialog" aria-controls="newsDialog"><span>Catholic </span>News</button>
   <div class="news-window" aria-hidden="true"><div class="news-strip"></div></div>
   <button type="button" class="news-pause">Pause</button>
  </div>`;
 const dialog=document.createElement('dialog');
 dialog.id='newsDialog';
 dialog.setAttribute('aria-labelledby','newsTitle');
 dialog.innerHTML=`<div class="row"><h2 id="newsTitle">Catholic News</h2><button class="dismiss" type="button" aria-label="Close headlines">×</button></div>
 <p></p><ol></ol><small>Headlines from the past 30 days · Open a story to visit its publisher.</small>`;
 dialog.querySelector('p').textContent=announcement;
 const strip=banner.querySelector('.news-strip'),pause=banner.querySelector('.news-pause');
 const open=banner.querySelector('.news-open');
 open.setAttribute('aria-label','Catholic News · Read announcements and headlines');
 open.onclick=()=>{draw();dialog.showModal();refresh()};
 dialog.querySelector('button').onclick=()=>dialog.close();
 // Keep the component hidden if a cached or unavailable stylesheet lacks its layout.
 banner.style.display='none';
 one('header').before(banner);
 document.body.append(dialog);
 const publishers=new Map([["vaticannews.va","Vatican News"],["indiancatholicmatters.org","Indian Catholic Matters"],["catholicoutlook.org","Catholic Outlook"],["catholicreview.org","Catholic Review"],["irishcatholic.com","The Irish Catholic"],["scross.co.za","The Southern Cross"],["catholicweekly.com.au","The Catholic Weekly"],["cruxnow.com","Crux"],["catholicradionetwork.org","Catholic Radio Network"]]);
 const archiveAge=30*86400000,historyKey='shine.headlines.v2';
 let stories=[],busy=false,paused=false,active=false,memory=[];
 function historyItems(){
  let records=read(historyKey);
  if(!Array.isArray(records)){
   try{records=JSON.parse(sessionStorage.getItem(historyKey))}catch{}
  }
  return (Array.isArray(records)?records:memory).filter(x=>x&&x.until>Date.now());
 }
 function remember(records){
  memory=records.slice(-1000);
  if(!write(historyKey,memory)){
   try{sessionStorage.setItem(historyKey,JSON.stringify(memory))}catch{}
  }
 }
 function storyOf(x){
  if(typeof x?.title!=='string'||!x.title.trim()||x.title.length>220||typeof x.url!=='string')return;
  try{
   const url=new URL(x.url),time=Date.parse(x.date);
   const domain=url.hostname.replace(/^www\./,''),source=publishers.get(domain);
   if(!source||url.protocol!=='https:'||url.port||url.username||url.password||url.pathname==='/'||
     (source==='Vatican News'&&!url.pathname.startsWith('/en/'))||
     !Number.isFinite(time)||time<=Date.now()-archiveAge||time>Date.now()+600000)return;
   const title=x.title.trim(),key=title.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
   const path=domain+url.pathname.replace(/\/+$/,'');
   if(key)return {title,key,path,url:url.href,source,time};
  }catch{}
 }
 function available(){
  const titles=new Set(),paths=new Set();
  return stories.filter(s=>{
   if(s.time<=Date.now()-archiveAge||titles.has(s.key)||paths.has(s.path))return false;
   titles.add(s.key);paths.add(s.path);return true;
  });
 }
 function draw(){
  const list=dialog.querySelector('ol');
  list.replaceChildren();
  for(const story of available()){
   const link=document.createElement('a'),item=document.createElement('li'),date=document.createElement('small');
   date.textContent=new Date(story.time).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+' · '+story.source;
   link.textContent=story.title;link.href=story.url;link.target='_blank';link.rel='noopener noreferrer';
   item.append(date,link);list.append(item);
  }
 }
 function next(){
  if(active||paused||dialog.open||document.hidden)return;
  const seen=historyItems(),fresh=available();
  const unseen=fresh.filter(s=>!seen.some(x=>x.key===s.key||x.path===s.path));
  let story=unseen.find(s=>s.source!==seen[seen.length-1]?.source)||unseen[0];
  // After all available stories have appeared, move the oldest viewed
  // story to the back of the queue. New arrivals always take priority.
  if(!story&&fresh.length){
   const byKey=new Map(fresh.map(s=>[s.key,s]));
   const byPath=new Map(fresh.map(s=>[s.path,s]));
   for(const record of seen){
    story=byKey.get(record.key)||byPath.get(record.path);
    if(story)break;
   }
  }
  if(!story){
   remember(seen);
   strip.textContent=announcement;
   pause.hidden=true;
   return;
  }
  remember([...seen.filter(x=>x.key!==story.key&&x.path!==story.path),{key:story.key,path:story.path,source:story.source,until:story.time+archiveAge}]);
  active=true;
  pause.hidden=false;setPause(false);
  const item=document.createElement('span');
  const date=new Date(story.time).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  item.textContent=story.title+' · '+story.source+' · '+date;
  strip.replaceChildren(item);
  item.style.setProperty('--news-time',Math.max(7,item.offsetWidth/58)+'s');
 }
 strip.addEventListener('animationend',event=>{
  if(event.animationName!=='ministry-story'||event.target!==strip.firstChild)return;
  active=false;next();
 });
 function setPause(value){
  paused=value;
  banner.classList.toggle('paused',paused);
  pause.textContent=paused?'Play':'Pause';
  pause.setAttribute('aria-label',paused?'Play news ticker':'Pause news ticker');
 }
 setPause(false);
 pause.onclick=()=>{setPause(!paused);next()};
 async function refresh(){
  if(busy||document.hidden)return;
  busy=true;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
  try{
   const response=await fetch(feed+'?t='+Date.now(),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
   if(!response.ok)return;
   const data=await response.json();
   if(Array.isArray(data)){
    const found=data.map(storyOf).filter(Boolean);
    if(found.length)stories=found;
   }
  }catch{}finally{clearTimeout(timeout);busy=false;if(!dialog.open||!dialog.querySelector('a:focus'))draw();next()}
 }
 dialog.addEventListener('close',()=>{draw();next()});
 window.addEventListener('pageshow',e=>{
  if(e.persisted){active=false;setPause(false);next();refresh()}
 });
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){refresh();next()}
 });
 strip.textContent='Catholic news from around the world';
 refresh();
 window.addEventListener('online',refresh);
 setInterval(refresh,30*60*1000);
}
addNews();
// Keep anchor links and keyboard navigation below the actual height of the ticker and header.
const bars=one('.site-bars');
if(bars){
 const measure=()=>root.style.setProperty('--bars-height',bars.offsetHeight+'px');
 measure();
 if(window.ResizeObserver)new ResizeObserver(measure).observe(bars);
 else window.addEventListener('resize',measure);
}
restore(history.state?.shineView);
// Animate only newly encountered sections further down the page.
if('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches){
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   reveal.unobserve(entry.target);
   if(!root.classList.contains('use-still'))entry.target.classList.add('shine-reveal');
  }
 });
 for(const block of all('.today-grid,.contemplate,.picks,.companions,.daily,.pathways,.community,.directory section,.chapel-home')){
  if(block.getBoundingClientRect().top>=innerHeight)reveal.observe(block);
 }
}

for(const b of all('[data-open]')){b.hidden=false;b.onclick=()=>openPanel(b.dataset.open)}
for(const b of all('.dismiss'))b.onclick=()=>b.closest('dialog').close();
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!one('dialog[open]')){
  e.preventDefault();openPanel('finder');
 }
});
one('.preferences').hidden=false;
one('#copyPage').onclick=async()=>{
 const url=location.origin+location.pathname+(location.pathname==='/prayer-room'&&pages.some(([,path])=>path==='/prayer-room'+location.hash)?location.hash:'');
 try{await navigator.clipboard.writeText(url);tell('Page link copied.')}
 catch{window.prompt('Copy this link',url)}
};
for(const [id,src] of [['#encounter','/encounter.js'],['#readingDate','/readings.js?v=23']]){
 if(one(id)){const script=document.createElement('script');script.src=src;document.head.append(script)}
}
if(one('#mystery')){
 const days=[
 ['Glorious','SYCBptkrETM','The Resurrection','John 20, 1–9','Risen Lord, renew my hope and help me carry it to someone who feels alone.'],
 ['Joyful','uJM_t7FpI0s','The Annunciation','Luke 1, 26–38','Mary, teach me to listen before I speak and to say yes to God with courage.'],
 ['Sorrowful','6S4dWZvgJTM','The Agony in the Garden','Matthew 26, 36–46','Jesus, stay beside those who are afraid tonight. Help me make time for them.'],
 ['Glorious','SYCBptkrETM','The Descent of the Holy Spirit','Acts 2, 1–11','Holy Spirit, guide my words today. Give me patience when someone needs to be heard.'],
 ['Luminous','HJMo4WOd_Cw','The Wedding at Cana','John 2, 1–11','Lord, help me notice a need before I am asked and serve quietly, as Mary did at Cana.'],
 ['Sorrowful','6S4dWZvgJTM','The Crucifixion','Luke 23, 33–46','Jesus, give me the grace to forgive and the courage to ask for forgiveness.'],
 ['Joyful','uJM_t7FpI0s','The Visitation','Luke 1, 39–56','Mary, guide me to someone who would welcome a visit or a kind word today.']
 ];
 function today(){
  const now=new Date(),[name,id,scene,verse,prayer]=days[now.getDay()];
  one('#today').textContent=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long'}).format(now);
  one('#reflection').textContent=prayer+' Amen.';
  one('#passage').textContent=verse.replace(', ',':')+' · Open Bible ↗';one('#passage').href='https://bible.shine-ministry.com';
  one('#mystery').textContent=name+' Mysteries';
  one('#meditation').textContent='For reflection today · '+scene;
  one('#watch').textContent='Pray on YouTube ↗';one('#watch').href='https://youtu.be/'+id;
 }
 today();document.addEventListener('visibilitychange',today);setInterval(today,60000);
}
})();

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
const prefs=['contrast','space','plain','links','still'];
function applyReading(settings){
 const size=['100','112','125','150','200'].includes(settings?.scale)?settings.scale:'100';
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
function applyConsent(s){
 choice=valid(s)?s:null;notice.hidden=!!choice;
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
 applyConsent(next);
 if(fromBanner||notice.contains(document.activeElement))one('#main').focus({preventScroll:true});
 if(target&&next.media)target.parentNode.focus({preventScroll:true});
 tell(write(consentKey,next)?'Cookie choices saved. You can change them in the footer.':'Choice applied for this page only. Browser storage is unavailable.');
}
for(const btn of all('[data-consent]'))btn.onclick=()=>{
 const yes=btn.dataset.consent==='yes';saveConsent({media:yes,fonts:yes});
};
one('#saveConsent').onclick=()=>saveConsent({media:one('#allowMedia').checked,fonts:one('#allowFonts').checked});
const pages=[["Daily prayers","Overview.html","Prayer and devotion"],["Simple Prayers","Simple%20Prayers.html","Prayer and devotion"],["Holy Rosary","Holy%20Rosary.html","Prayer and devotion"],["Novenas","Novenas.html","Prayer and devotion"],["Confessions","Confessions.html","Prayer and devotion"],["Way of the Cross","Way%20Of%20The%20Cross.html","Prayer and devotion"],["Lent","Lent.html","Prayer and devotion"],["Light a Candle","Light%20A%20Candle.html","Prayer and devotion"],["Prayer Wall","Prayer%20Wall.html","Prayer and devotion"],["Bronze Serpent Prayer","1%20Bronze%20Serpent%20Prayer.html","Daily prayers"],["Morning Prayer · Long","A%20Long%20Version.html","Daily prayers"],["Morning Prayer · Short","B%20Short%20Version.html","Daily prayers"],["Evening Prayer · Long","A%20Long%20Version_1.html","Daily prayers"],["Evening Prayer · Short","B%20Short%20Version_1.html","Daily prayers"],["Prayers before and after meals","4%20Prayer%20Before%20%20After%20Meal.html","Daily prayers"],["Prayers before and after study","5%20Prayer%20Before%20%20After%20ClassStudy.html","Daily prayers"],["Prayer in time of sickness","6%20Prayer%20In%20Time%20Of%20Sickness.html","Daily prayers"],["Prayer to the Guardian Angel","7%20Prayer%20To%20The%20Guardian%20Angel.html","Daily prayers"],["Binding and Casting Out Prayer","8%20Binding%20%20Casting%20Out%20Prayer.html","Daily prayers"],["Divine Mercy Chaplet · Second form","9%20Divine%20Mercy%20Chaplet%202nd.html","Daily prayers"],["Holy Intercessory Rosary","10%20Holy%20Intercessory%20Rosary.html","Daily prayers"],["Eucharistic Prayer I","Eucharistic%20Prayer%20I.html","The Order of Mass"],["Eucharistic Prayer II","Eucharistic%20Prayer%20II.html","The Order of Mass"],["Eucharistic Prayer III","Eucharistic%20Prayer%20III.html","The Order of Mass"],["Eucharistic Prayer IV","Eucharistic%20Prayer%20IV.html","The Order of Mass"],["Liturgical Calendar","Liturgical%20Calendar.html","Faith and learning"],["Saint of the Day","Saint%20of%20the%20Day.html","Faith and learning"],["Bible Verses","Bible%20Verses.html","Faith and learning"],["E-Books","E-Books.html","Faith and learning"],["Kids Section","Kids%20Section.html","Faith and learning"],["Pope Leo XIV","Pope%20Leo%20XIV.html","Faith and learning"],["Wallpapers","Wallpapers.html","Faith and learning"],["Calendar","Calendar.html","Events and media"],["Videos","Videos.html","Events and media"],["Our Lady of Fatima Shrine, Karjat","Our%20Lady%20Of%20Fatima%20Shrine%20Karjat.html","Events and media"],["St. Joseph Church, Khandala","St%20Joseph%20Church%20Khandala.html","Events and media"],["ShineVoiceTV","ShineVoiceTV.html","Events and media"],["ShineMusic","ShineMusic.html","Events and media"],["Linktree","Linktree.html","Events and media"],["Shine Ministry","Shine%20Ministry.html","Ministry and community"],["History","History.html","Ministry and community"],["Share a testimony","Testimony.html","Ministry and community"],["Testimonials","Testimonials.html","Ministry and community"],["Subscribe","Subscribe.html","Ministry and community"],["Contact Us","Contact%20Us.html","Ministry and community"],["Feedback","Feedback.html","Ministry and community"],["Questions and answers","QAS.html","Ministry and community"],["Analytics","Analytics.html","Site information"],["Website Status","Website%20Status.html","Site information"],["Privacy Policy","Privacy%20Policy.html","Site information"],["Terms and Conditions","Terms%20%20Conditions.html","Site information"],["Holy Bible","https://bible.shine-ministry.com","More resources"],["Compendium of the Catechism","https://cccc.shine-ministry.com","More resources"],["Daily liturgical readings","https://liturgy.kesug.com","More resources"],["Logosian Prayers","https://logos.shine-ministry.com","More resources"],["Promise Words","https://drive.google.com/drive/folders/1886DSUd95zMMOsiqfIewCXD4NgokQv-X","More resources"],["ShineVoiceTV online","https://tv.shineministry.xyz/home","More resources"],["Share this ministry","https://gravatar.com/shinuspirituality2024","More resources"],["Ministry AI","https://t.me/controlstats953_bot","More resources"]];
const query=one('#query');
function search(){
 const words=query.value.trim().toLowerCase().split(/\s+/);
 const matches=pages.filter(([title,url,group])=>{
  const tags=title.includes('sickness')?' healing comfort':title.includes('Confessions')?' reconciliation':title.includes('Testimon')?' stories':'';
  return words.every(w=>(title+' '+group+tags).toLowerCase().includes(w));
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
 if(id==='privacy'){panelFromBanner=notice.contains(document.activeElement);one('#allowMedia').checked=!!choice?.media;one('#allowFonts').checked=!!choice?.fonts}
 if(id==='finder'){query.value='';search()}
 panel.showModal();panel.scrollTop=0;
 if(id==='finder')query.focus();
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
 const url=location.origin+location.pathname;
 try{await navigator.clipboard.writeText(url);tell('Page link copied.')}
 catch{window.prompt('Copy this link',url)}
};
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
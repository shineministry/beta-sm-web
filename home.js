(()=>{
 const id=name=>document.getElementById(name);
 const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const format=d=>d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const dayNumber=key=>Date.parse(key+'T00:00:00Z')/86400000;
 const prompts=[
  [/\b(Mary|treasured|pondered)\b/i,'Mary made room for God in the ordinary events of her life. What moment from today deserves a second look in prayer?','Keep a moment of gratitude','Write down one small blessing. Thank God for it before you sleep.'],
  [/\b(forgive|forgiven|mercy)\b/i,'Where do you most need the mercy of Christ? Bring that part of your life to him without trying to excuse it.','Choose mercy','Pray for someone you find difficult to love. Ask for the grace to speak kindly.'],
  [/\b(healed|sick|blind|leper)\b/i,'Notice the people who need care in this passage. Who might be waiting for you to notice them?','Reach out','Ask someone who is unwell what would help them today. Make time to listen.'],
  [/\b(bread|hungry|eat|food)\b/i,'Think of the hands that made your last meal possible. How might your table become a place of welcome?','Share a meal','Set aside food for a neighbour or contribute to a local food collection.'],
  [/\b(afraid|peace|fear)\b/i,'Name one worry you are carrying. What would it mean to bring it to Christ before deciding what to do next?','Offer peace','Send a short note of encouragement to someone facing uncertainty.'],
  [/\b(follow|disciple|disciples)\b/i,'Imagine standing among the disciples. Which part of following Jesus would stretch you most today?','Serve quietly','Do one useful task for someone else without looking for recognition.'],
  [/\b(love|friend|friends)\b/i,'Who has shown you the love of Christ through a small kindness? Recall what that kindness meant to you.','Give thanks','Tell that person exactly what you appreciated about their kindness.']
 ];
 const ordinary=[
  ['Read the Gospel aloud. Where do you want to pause? Stay with that phrase for a minute in silence.','Make space for silence','Put your phone aside and spend five quiet minutes with God.'],
  ['Which person in the passage do you understand best? Consider what someone else in the story might see differently.','Listen first','Let someone finish telling their story before offering advice.'],
  ['What question would you ask Jesus after hearing this passage? Speak to him honestly about it.','Remember someone','Pray by name for someone you have lost touch with.']
 ];
 let active='',calendar,month,monthKey,request=0;
 async function data(url){
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw Error();
  return response.json();
 }
 async function update(day){
  const token=++request;
  const key=day.slice(0,7);
  const remote='https://raw.githubusercontent.com/shineministry/beta-sm-web/ministry-readings/';
  const [cal,book]=await Promise.allSettled([
   calendar||data('/saints-calendar.json?v=18'),
   key===monthKey?month:data((day>'2027-12-31'?remote:'/scripture-data/')+key+'.json')
  ]);
  if(token!==request)return;
  calendar=cal.value;
  month=book.value;monthKey=month?key:null;
  const entry=month?.[day],info=calendar?.[day];
  id('observance').textContent=info?.[0]||entry?.[0]||'Daily Mass readings';
  id('season').textContent=info?[info[1],info[2]].join(' · '):entry?.[1]||'';
  const next=Object.keys(calendar||{}).sort().find(d=>d>day&&['Solemnity','Feast'].includes(calendar[d][1]));
  id('remaining').hidden=!next;
  id('feastName').textContent=next?calendar[next][0]:'Explore the Church year';
  id('feastDate').textContent=next?format(new Date(next+'T12:00:00'))+' →':'Liturgical calendar →';
  if(next){
   const days=dayNumber(next)-dayNumber(day);
   id('remaining').textContent=days===1?'Tomorrow':days+' days';
  }
  const gospel=entry?.[2]?.find(part=>part[0]==='gospel');
  const words=gospel?.[2]?.map(v=>v[1]).join(' ')||'';
  const matches=prompts.filter(row=>row[0].test(words));
  const n=dayNumber(day);
  const [reflection,title,action]=matches.length?matches[n%matches.length].slice(1):ordinary[n%ordinary.length];
  id('gospelRef').textContent=gospel?.[1]||'Listen to the Word';
  id('meditate').textContent=reflection;
  id('practice').textContent=title;
  id('act').textContent=action;
 }
 function tick(){
  const now=new Date(),day=dateKey(now),hour=now.getHours();
  const part=hour<12?'morning':hour<17?'afternoon':'evening';
  id('salutation').textContent='Good '+part+' · Shine Ministry';
  const prayer=id('featuredPrayer');
  const [label,url]=part==='morning'?['Morning Prayer','/morning-prayer']:part==='afternoon'?['Divine Mercy Chaplet','/divine-mercy-chaplet']:['Evening Prayer','/evening-prayer'];
  prayer.href=url;prayer.querySelector('strong').textContent=label;
  if(day!==active){
   if(active){
    id('observance').textContent='Daily Mass readings';
    id('season').textContent='';
    id('remaining').hidden=true;
    id('feastName').textContent='Explore the Church year';
    id('feastDate').textContent='Liturgical calendar →';
    id('gospelRef').textContent='Listen to the Word';
    const [reflection,title,action]=ordinary[dayNumber(day)%ordinary.length];
    id('meditate').textContent=reflection;
    id('practice').textContent=title;
    id('act').textContent=action;
   }
   active=day;
   id('localDate').textContent=format(now);
   update(day);
  }
 }
 function start(){
  tick();
  setInterval(tick,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
  window.addEventListener('online',()=>{if(!calendar||!month)update(active)});
  const button=id('bulletin');
  function connect(){
   const news=document.querySelector('.news-open');
   if(!news)return false;
   // The existing ticker is decorative. Add a stationary, keyboard-accessible
   // target so a truncated or moving headline can be read in full.
   const target=document.createElement('button');
   target.type='button';
   target.className='headline-target';
   target.setAttribute('aria-label','Open all headlines');
   target.setAttribute('aria-haspopup','dialog');
   target.setAttribute('aria-controls','newsDialog');
   target.onclick=()=>news.click();
   document.querySelector('.news-window').after(target);
   button.hidden=false;
   button.onclick=()=>{news.click();document.querySelector('#newsDialog')?.addEventListener('close',()=>button.focus({preventScroll:true}),{once:true})};
   return true;
  }
  if(!connect()){
   const watch=new MutationObserver(()=>{if(connect())watch.disconnect()});
   watch.observe(document.body,{childList:true});
  }
 }
 if(document.documentElement.classList.contains('waiting'))document.addEventListener('shine-open',start,{once:true});
 else start();
})();

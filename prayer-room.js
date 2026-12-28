(()=>{
 const room=document.querySelector('#prayerSpace');
 if(!room)return;
 function ready(){
 const $=id=>document.getElementById(id);
 const prayers=["I believe in God, the Father almighty, the creator of heaven and earth. I believe in Jesus Christ, his only son, our Lord. He was conceived by the power of the Holy Spirit, and born of the Virgin Mary. He suffered under Pontius Pilate, was crucified, died, and was buried. He descended to the dead. On the third day he rose again. He ascended into heaven, and is seated on the right hand of the Father. He will come again to judge the living and the dead. I believe in the Holy Spirit, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and the life everlasting. Amen.","Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread and forgive us our trespasses as we forgive those who trespass against us, and lead us not into temptation but deliver us from evil.","Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.","Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.","Hail Holy Queen, Mother of Mercy, our life, our sweetness and our hope! To thee do we cry, poor banished children of Eve; to thee do we send up our sighs, mourning and weeping in this vale of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary!","V. Pray for us, O Holy Mother of God.","R. That we may be made worthy of the promises of Christ.","Let us pray. O GOD, whose only begotten Son, by His life, death, and resurrection, has purchased for us the rewards of eternal life, grant, we beseech Thee, that meditating upon these mysteries of the Most Holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ Our Lord. Amen.","Remember, O most gracious Virgin Mary, that never was it known that anyone who fled to thy protection, implored thy help, or sought thine intercession was left unaided.","Inspired by this confidence, I fly unto thee, O Virgin of virgins, my mother; to thee do I come, before thee I stand, sinful and sorrowful. O Mother of the Word Incarnate, despise not my petitions, but in thy mercy hear and answer me."];
 const mysteries={
 Joyful:['The Annunciation','The Visitation','The Nativity','The Presentation','The Finding of Jesus in the Temple'],
 Luminous:['The Baptism of Jesus','The Wedding at Cana','The Proclamation of the Kingdom','The Transfiguration','The Institution of the Eucharist'],
 Sorrowful:['The Agony in the Garden','The Scourging at the Pillar','The Crowning with Thorns','The Carrying of the Cross','The Crucifixion'],
 Glorious:['The Resurrection','The Ascension','The Descent of the Holy Spirit','The Assumption','The Coronation of Mary']};
 const today=new Date(),dateIndex=Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000);
 $('cycle').value=['Glorious','Joyful','Sorrowful','Glorious','Luminous','Sorrowful','Joyful'][today.getDay()];
 const sign=['Sign of the Cross','In the name of the Father, and of the Son, and of the Holy Spirit. Amen.'];
 const father=['Our Father',prayers[1]+' Amen.'],hail=['Hail Mary',prayers[2]],glory=['Glory Be',prayers[3]],creed=['Apostles’ Creed',prayers[0]];
 const repeat=(pair,n)=>Array.from({length:n},(_,i)=>[pair[0]+' · '+(i+1)+' of '+n,pair[1],i+1,n]);
 function rosary(){
  const list=[sign,creed,father,...repeat(hail,3),glory];
  mysteries[$('cycle').value].forEach((name,i)=>{
   const label='Decade '+(i+1)+' · '+name;
   for(const p of [father,...repeat(hail,10),glory,['Fatima Prayer','O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to Heaven, especially those most in need of thy mercy.']])list.push([...p.slice(0,2),p[2],p[3],label]);
  });
  return [...list,['Hail, Holy Queen',prayers.slice(4,7).join(' ')],['Closing prayer',prayers[7]],sign];
 }
 function mercy(){
  const list=[sign,['Opening prayer','You expired, Jesus, but the source of life gushed forth for souls, and the ocean of mercy opened up for the whole world. O Fount of Life, unfathomable Divine Mercy, envelop the whole world and empty Yourself out upon us.'],...repeat(['Invocation','O Blood and Water, which gushed forth from the Heart of Jesus as a fountain of mercy for us, I trust in You!'],3),father,hail,creed];
  for(let i=1;i<=5;i++){
   const label='Decade '+i+' of 5';
   list.push(['Eternal Father','Eternal Father, I offer You the Body and Blood, Soul and Divinity of Your dearly beloved Son, our Lord Jesus Christ, in atonement for our sins and those of the whole world.',0,0,label]);
   for(const p of repeat(['For the sake of His sorrowful Passion','Have mercy on us and on the whole world.'],10))list.push([...p,label]);
  }
  return [...list,...repeat(['Holy God','Holy God, Holy Mighty One, Holy Immortal One, have mercy on us and on the whole world.'],3),sign];
 }
 const examen=[
 ['Become still','Place yourself in God’s presence. Ask the Holy Spirit to show you this day with kindness and honesty.'],
 ['Give thanks','Recall one moment of unexpected joy. Who was there? Thank God for that person or gift.'],
 ['Review the day','Walk through your day from waking until now. When did you feel close to God? When did you turn away?'],
 ['Ask forgiveness','Name one thing you wish you had done differently. Ask Jesus for mercy. Is there someone you can make peace with?'],
 ['Look towards tomorrow','Choose one small act of love for tomorrow. Ask for the grace to carry it out. Close with the Our Father.']];
 const readings=['Luke 10:25–37 · The good Samaritan','Mark 4:35–41 · Jesus calms the storm','Luke 15:11–32 · The lost son','John 15:1–11 · The true vine','Luke 1:39–56 · The Visitation','Matthew 5:1–12 · The Beatitudes','John 20:11–18 · Mary Magdalene at the tomb'];
 const passage=readings[dateIndex%readings.length];
 const lectio=[['Read',passage+'. Open the passage in your Bible. Read it slowly twice. Pause at a word or phrase that draws your attention.'],['Reflect','Return to the phrase you noticed. Which person or moment in your life comes to mind?'],['Pray','Speak to Jesus about what you heard. Offer a word of thanks, a question or a request for help.'],['Rest','Sit in silence in God’s presence. When you are ready, choose one way to live this passage today.']];
 const savedRoom=history.state?.shineRoom;
 if(savedRoom){
  $('cycle').value=savedRoom.cycle;
  $('novenaSelect').selectedIndex=savedRoom.novena;
  $('length').value=savedRoom.minutes;
 }
 const guides={rosary:rosary(),mercy:mercy(),examen,lectio};
 const positions={rosary:0,mercy:0,examen:0,lectio:0};
 if(savedRoom)Object.assign(positions,savedRoom.positions);
 let active;
 function draw(){
  const list=guides[active],pos=positions[active],step=list[pos],done=!step;
  $('guideContext').textContent=step?.[4]||(active==='lectio'?passage:done?'Prayer complete':'Step '+(pos+1)+' of '+list.length);
  $('guideTitle').textContent=done?'Go in peace':step[0];
  $('guideWords').textContent=done?'Take a moment to give thanks for this time with God.':step[1];
  $('guideProgress').max=list.length;$('guideProgress').value=pos;
  $('backStep').disabled=pos===0;
  $('forwardStep').textContent=done?'Pray again':pos===list.length-1?'Finish prayer':'Next →';
  $('beads').replaceChildren();
  if(step?.[3])for(let i=1;i<=step[3];i++){const bead=document.createElement('i');if(i<=step[2])bead.className='filled';$('beads').append(bead)}
 }
 function move(n){positions[active]=n;draw();if($('guideContext').getBoundingClientRect().top<80)$('guideContext').scrollIntoView({block:'start'})}
 $('forwardStep').onclick=()=>move(positions[active]===guides[active].length?0:positions[active]+1);
 $('backStep').onclick=()=>move(Math.max(0,positions[active]-1));
 $('cycle').onchange=()=>{guides.rosary=rosary();move(0)};
 const tracks=[["Divine Mercy","https://drive.google.com/file/d/12RbwPfBicR38EnIgvCOyD8stxJWh_32S/view"],["Infant Jesus","https://drive.google.com/file/d/1bZ97blNJgiCA-PUJlH-qQDOf4dmh5Zrx/view"],["Mother of Perpetual Succor","https://drive.google.com/file/d/12LHSMSCebwAHIatTqEk5p5mJqGWkD8qz/view"],["Mother of Perpetual Help","https://drive.google.com/file/d/121H6i_xhDiqwgnpEftabK5-2FYaCJGzT/view"],["Our Lady of Good Health","https://drive.google.com/file/d/1EZ1jZ9-TghbkKuEYLU7ekY0-Bh2RzmXN/view"],["Our Lady of Mount Carmel","https://drive.google.com/file/d/1EDQifV5ixauPzGMvDFyj813ql1uhOEeY/view"],["Our Lady of Sorrows","https://drive.google.com/file/d/1GHUJ98GcyajPzn-tZsr_uec9IDEB_SRO/view"],["St. Michael","https://drive.google.com/file/d/1JvwT4qSXydbCsGpLdjLYOCT0cN4GXYBX/view"],["St. Anthony","https://drive.google.com/file/d/12JPSb2LprFZHTt40rRBZlxRRyqSVwYjh/view"],["St. Jude","https://drive.google.com/file/d/1JvwT4qSXydbCsGpLdjLYOCT0cN4GXYBX/view"],["St. Ignatius of Loyola","https://drive.google.com/file/d/15ts8YgEwB8oyNNUC7sgXmqCOXz2iIBny/view"],["St. Teresa of Calcutta","https://drive.google.com/file/d/1EJP5mO9fccVdEKd8ASohmAFRLMAJlK-S/view"],["St. Lawrence","https://drive.google.com/file/d/15ts8YgEwB8oyNNUC7sgXmqCOXz2iIBny/view"],["St. Alphonsa","https://drive.google.com/file/d/13ZlDSL1bIXrA8jBgm89zwqtBOuzCXw_j/view"],["St. Padre Pio","https://drive.google.com/file/d/1IuP0cI4Vr_YMQ5Sy7aSq5ecEXR3gsrv6/view"]];
 const current=new Map();
 function track(){
  const i=$('novenaSelect').selectedIndex,key='shine.nine.v1.'+i;
  $('novenaLink').href=tracks[i][1];
  let value=current.get(key);
  if(value===undefined){try{value=Number(localStorage.getItem(key))&511}catch{value=0}}
  $('days').replaceChildren();
  let total=0;
  for(let d=0;d<9;d++){
   const button=document.createElement('button'),checked=Boolean(value&(1<<d));
   if(checked)total++;
   button.type='button';button.textContent='Day '+(d+1)+(checked?' ✓':'');
   button.setAttribute('aria-pressed',String(checked));
   button.onclick=()=>{
    const next=value^(1<<d);current.set(key,next);
    try{if(next)localStorage.setItem(key,String(next));else localStorage.removeItem(key)}catch{$('trackNote').textContent='Storage is off. Checks last only while this page is open.'}
    track();$('days').children[d].focus({preventScroll:true});
   };
   $('days').append(button);
  }
  $('dayCount').textContent=total===9?'All nine days complete. Thanks be to God!':total+' of 9 days complete';
 }
 $('novenaSelect').onchange=track;
 let remaining=60000,deadline=0,interval=0;
 function renderClock(){
  const seconds=Math.ceil(remaining/1000);
  $('clock').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  $('timerStart').textContent=deadline?'Pause':remaining===0?'Begin again':remaining<Number($('length').value)*60000?'Resume':'Start prayer';
  $('length').disabled=!!deadline;
 }
 function stop(){clearInterval(interval);deadline=0}
 function tick(){
  if(!deadline)return;
  remaining=Math.max(0,deadline-Date.now());
  if(!remaining){stop();$('quietMessage').textContent='Your prayer time is complete. Go in peace.'}
  renderClock();
 }
 function reset(){stop();remaining=Number($('length').value)*60000;$('quietMessage').textContent='';renderClock()}
 $('timerStart').onclick=()=>{
  if(deadline){tick();stop();renderClock();return}
  if(!remaining)reset();
  deadline=Date.now()+remaining;interval=setInterval(tick,250);tick();
 };
 $('timerReset').onclick=reset;$('length').onchange=reset;document.addEventListener('visibilitychange',tick);reset();
 const actions=['Call someone who has been spending time alone. Listen without rushing to offer advice.','Set aside a meal or groceries for a neighbour who could use them.','Take a moment to pray by name for someone who has hurt you.','Write a short note of thanks to someone whose work often goes unnoticed.','Offer to help someone with a task they find difficult.','Choose a warm item of clothing in good condition and give it to a local collection.','Pray for someone who has died and reach out to a person who misses them.','Invite someone who feels left out to join you at a meal.','Let a small irritation pass today without a harsh reply.','Spend a few minutes helping a younger person learn something new.','Ask someone caring for a loved one what practical help they need this week.','Offer a sincere apology for a moment when you spoke impatiently.'];
 if(savedRoom){
  remaining=savedRoom.remaining;deadline=savedRoom.deadline;
  if(deadline){interval=setInterval(tick,250);tick()}
  renderClock();
 }
 let action=(savedRoom?.action??dateIndex)%actions.length;
 function saveRoom(){
  const shineRoom={positions,action,cycle:$('cycle').value,novena:$('novenaSelect').selectedIndex,minutes:$('length').value,remaining,deadline};
  try{history.replaceState({...history.state,shineRoom},'')}catch{}
 }
 document.addEventListener('click',e=>{if(e.target.closest('a[href]'))saveRoom()});
 window.addEventListener('pagehide',saveRoom);
 $('kindText').textContent=actions[action];$('otherKind').onclick=()=>{$('kindText').textContent=actions[action=(action+1)%actions.length]};
 function choose(){
  const selection=location.hash.slice(1);
  const links=[...room.querySelectorAll('[data-room]')];
  active=links.some(a=>a.dataset.room===selection)?selection:'rosary';
  for(const a of links){
   if(a.dataset.room===active){a.setAttribute('aria-current','location');$('roomTitle').textContent=a.textContent.trim()}
   else a.removeAttribute('aria-current');
  }
  const guided=Object.hasOwn(guides,active);
  for(const p of room.querySelectorAll('[data-panel]'))p.hidden=p.dataset.panel!==(guided?'guide':active);
  for(const item of room.querySelectorAll('[data-only]'))item.hidden=item.dataset.only!==active;
  if(guided)draw();
  if(active==='novena')track();
  if(selection){$('roomTitle').focus({preventScroll:true});$('workspace').scrollIntoView({block:'start'})}
 }
 window.addEventListener('hashchange',choose);choose();
 }
 if(document.documentElement.classList.contains('waiting')){
  const observer=new MutationObserver(()=>{if(!document.documentElement.classList.contains('waiting')){observer.disconnect();ready()}});
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 }else ready();
})();
